import { characterRollStats, extractRolls, fmtSigned, normalizePc, rollAbility, slugify } from "../lib.js";
import { isInteger, requireValue } from "./campaign-errors.mjs";
import { catalogReferences as references, optionalCatalog } from "./catalog.mjs";
import { applySheetProgress } from "../character-sheet.js";
import { readCharacter } from "./state.mjs";
import { safeId } from "./store.mjs";

const abilities = { str: "Stärke", dex: "Geschicklichkeit", con: "Konstitution", int: "Intelligenz", wis: "Weisheit", cha: "Charisma" };

function characterRules(db, campaignId, id, root) {
  const source = safeId.test(id) ? optionalCatalog(`pcs/${id}.json`, root) : null;
  const row = db.prepare("SELECT state FROM character_resources WHERE campaign_id = ? AND character_id = ?").get(campaignId, id);
  const raw = applySheetProgress(source, row ? JSON.parse(row.state).progress : null);
  const pc = normalizePc(raw || {});
  const itemRecord = references("items", root);
  const featRecord = references("feats", root);
  const inventory = db.prepare(`SELECT i.name, i.quantity, e.equipped, e.attuned FROM campaign_inventory i
    LEFT JOIN campaign_equipment e ON e.item_id = i.id WHERE i.campaign_id = ? AND i.character_id = ?`)
    .all(campaignId, id).map(row => ({ ...row, item: itemRecord(row.name) })).filter(row => row.item);
  const character = raw?.character ?? raw ?? {};
  const featReferences = [
    ...(Array.isArray(raw?.feat_ids) ? raw.feat_ids : []), ...(Array.isArray(raw?.feats) ? raw.feats : []),
    ...(Array.isArray(character.features?.feats) ? character.features.feats : []),
    ...(Array.isArray(character.features?.talents) ? character.features.talents : []),
    ...(Array.isArray(character.features?.talents_and_magic_items_text) ? character.features.talents_and_magic_items_text : [])
  ];
  const feats = [...new Map(featReferences.map(featRecord).filter(Boolean).map(feat => [feat.id, feat])).values()];
  return { pc, raw: raw ?? {}, character, inventory, feats, itemRecord };
}

export function initiativeForCharacter(db, campaignId, id, root) {
  const { raw, inventory, feats } = characterRules(db, campaignId, id, root);
  return characterRollStats(raw, inventory, feats).initiative;
}

export function characterCheckOptions(db, campaign, username, id, root) {
  requireValue(typeof id === "string", "Ungültige Charakter-ID.");
  const record = readCharacter(db, campaign, id, username);
  requireValue(record, "Charakter nicht gefunden.", 404);
  const { raw, pc, character, inventory, feats, itemRecord } = characterRules(db, campaign.id, id, root);
  const stats = characterRollStats(raw, inventory, feats);
  const checks = [];
  const addRoll = (id, label, bonus, kind = "roll") => {
    if (Number.isSafeInteger(bonus)) checks.push({ id, label, bonus, kind });
  };
  const addSave = (id, label, ability, dc) => {
    if (Number.isSafeInteger(dc) && dc > 0) checks.push({ id, label, kind: "dc", ability, dc });
  };
  for (const [ability, bonus] of Object.entries(stats.saves)) addRoll(`save-${ability}`, `${abilities[ability]}-Rettungswurf`, bonus, "save");
  for (const [skill, { label, bonus }] of Object.entries(stats.skills)) addRoll(`skill-${skill}`, label, bonus, "check");
  for (const [ability, bonus] of Object.entries(stats.abilityMods)) {
    if (bonus !== null) addRoll(`ability-${ability}`, `${abilities[ability]}-Probe`, bonus + stats.bonus("ability_checks") + stats.bonus(`ability_check_${ability}`), "check");
  }
  addRoll("initiative", "Initiative", stats.initiative);
  addRoll("spell-attack", "Zauberangriff", stats.spellAttack);
  const attacks = character.combat?.attacks_and_cantrips ?? [];
  const heldWeapons = inventory.filter(({ item, equipped }) => equipped && (item.weapon || item.item_category === "weapon"));
  for (const [index, attack] of (Array.isArray(attacks) ? attacks : []).entries()) {
    const item = itemRecord(attack.weapon_ref ?? attack.item_ref ?? attack.name);
    const properties = Array.isArray(item?.weapon?.properties) ? item.weapon.properties.map(slugify) : [];
    const rangedWeapon = /\branged\b|\bfernkampf\b|\bammunition\b/i.test([
      item?.weapon?.weapon_type, item?.weapon?.category, ...properties
    ].join(" "));
    const thrownAttack = properties.includes("thrown") && /\b(?:ranged|thrown|wurf)\b/i.test(attack.attack_type || attack.type || attack.mode || "");
    const singleMeleeWeapon = !rangedWeapon && !thrownAttack && item?.id && heldWeapons.length === 1 &&
      heldWeapons[0].item.id === item.id && heldWeapons[0].quantity === 1 && item.hands_required === 1 &&
      (!properties.includes("versatile") || attack.grip === "one-handed");
    const bowAttack = /\b(?:longbow|shortbow)\b/i.test(item?.name || "");
    const context = { itemId: item?.id, rangedWeapon, thrownAttack, singleMeleeWeapon, bowAttack,
      unarmedAttack: /unarmed strike|unbewaffnet/i.test(attack.name || "") };
    const abilityModifier = stats.abilityMods[rollAbility(attack.attack_ability ?? attack.ability)];
    const derivedBonus = typeof attack.proficient === "boolean" && Number.isSafeInteger(abilityModifier) &&
      (!attack.proficient || stats.proficiency !== null) ? abilityModifier + (attack.proficient ? stats.proficiency : 0) : null;
    const base = Number.isSafeInteger(attack.attack_bonus) ? attack.attack_bonus : derivedBonus;
    if (base !== null) {
      const extra = stats.bonus("weapon_attack", context);
      addRoll(`attack-${index}`, attack.name || "Angriff", base + extra);
    }
    const damage = typeof attack.damage === "string" && attack.damage.trim().match(/^(\d+\s*[dw]\s*\d+(?:\s*[+-]\s*\d+)?)\s*(?:[\p{L}\s-]+)?$/iu);
    if (damage) {
      const expression = damage[1].replace(/\s+/g, "");
      const extra = stats.bonus("weapon_damage", context);
      checks.push({ id: `damage-${index}`, kind: "damage", label: `${attack.name || "Angriff"} · Schaden`,
        expression: extra ? `${expression}${fmtSigned(extra)}` : expression });
    }
    for (const [position, save] of extractRolls(attack, "creature").filter(roll => roll.kind === "save").entries()) {
      addSave(`attack-${index}-${position}`, attack.name || "Rettungswurf", save.ability, save.dc);
    }
  }
  const spellRecord = references("spells", root);
  const spells = new Map();
  const spellcasting = character.spellcasting ?? {};
  const primarySpells = raw.character ? [
    ...(spellcasting.cantrips ?? []), ...(spellcasting.known_or_prepared ?? []), ...(spellcasting.spells ?? []),
    ...Object.entries(spellcasting).filter(([key, value]) => /^level_\d+_spells_listed$/.test(key) && Array.isArray(value)).flatMap(([, value]) => value),
    ...(spellcasting.always_prepared ?? []).flatMap(source => source.spells ?? [])
  ] : pc.spells ?? [];
  for (const reference of primarySpells) {
    const spell = spellRecord(reference);
    if (spell) spells.set(spell.id, { spell, title: spell.name, stats, allowUpcast: true });
  }
  for (const [index, source] of (spellcasting.special_sources ?? []).entries()) {
    const sourceStats = characterRollStats(raw, inventory, feats, source);
    for (const reference of source.spells ?? []) {
      const spell = spellRecord(reference);
      if (spell) spells.set(`${spell.id}-${index}`, { spell, title: `${spell.name} · ${source.source ?? "Besondere Quelle"}`,
        stats: sourceStats, fixedDc: Number.isSafeInteger(source.spell_save_dc) ? source.spell_save_dc : undefined });
    }
  }
  for (const [key, { spell, title, stats: caster, fixedDc, allowUpcast }] of spells) {
    for (const [index, roll] of extractRolls(spell, "spell").entries()) {
      if (roll.kind === "attack") addRoll(`spell-${key}-${index}`, title, roll.bonus ?? caster.spellAttack);
      if (roll.kind === "save") addSave(`spell-${key}-${index}`, title, roll.ability, roll.dc ?? (roll.dc_source === "caster" ? fixedDc ?? caster.spellSaveDc : null));
    }
    for (const kind of ["damage", "healing"]) {
      const entries = Array.isArray(spell[kind]) ? spell[kind] : [];
      for (const [index, entry] of entries.entries()) {
        if (!entry.dice || (entry.add_ability_modifier && caster.castingModifier === null)) continue;
        const scales = (Array.isArray(spell.scaling) ? spell.scaling : []).filter(scale =>
          !scale.verification_required && scale.target === kind && (scale.damage_type ? scale.damage_type === entry.type : entries.length === 1));
        const progression = scales.find(scale => scale.basis === "character-level")?.thresholds || [];
        const scaled = progression.filter(step => step.level <= caster.level).sort((a, b) => b.level - a.level)[0]?.dice;
        const slot = allowUpcast ? scales.find(scale => scale.basis === "slot-level" && scale.per_level && Number.isInteger(scale.base_level)) : undefined;
        const expression = `${scaled || entry.dice}${entry.add_ability_modifier ? fmtSigned(caster.castingModifier) : ""}`;
        const caption = kind === "healing" ? "Heilung" : [entry.type === "varies" ? "" : entry.type, "Schaden"].filter(Boolean).join(" ");
        checks.push({ id: `spell-${key}-${kind}-${index}`, kind, label: `${title} · ${caption}`, expression,
          ...(slot ? { slot: { base: slot.base_level, increment: slot.per_level.dice ?? slot.per_level.amount } } : {}) });
      }
    }
  }
  const items = new Map(inventory.filter(({ item, attuned }) => !(item.requires_attunement || item.attunement === true) || attuned)
    .map(({ item }) => [item.id, item]));
  for (const item of items.values()) {
    for (const [index, roll] of extractRolls(item, "item").entries()) {
      if (roll.kind === "check" && isInteger(roll.dc, 1, 99)) {
        checks.push({ id: `item-${item.id}-${index}`, label: [item.name, roll.label].filter(Boolean).join(" · "), kind: "dc",
          test: "check", ability: roll.ability, skill: roll.skill, dc: roll.dc });
      }
      if (roll.kind !== "save") continue;
      const granted = roll.spell_name && spellRecord(roll.spell_name);
      const spellLabel = roll.spell_name ? `${item.name} · ${roll.spell_name}` : item.name;
      const knownAbilities = granted ? [...new Set(extractRolls(granted, "spell").filter(option => option.kind === "save" && option.ability).map(option => option.ability))] : [];
      if (knownAbilities.length) {
        for (const ability of knownAbilities) addSave(`item-${item.id}-${index}-${ability}`, spellLabel, ability, roll.dc);
      } else addSave(`item-${item.id}-${index}`, spellLabel, roll.ability, roll.dc);
    }
  }
  for (const feat of feats) {
    for (const [index, roll] of extractRolls(feat, "feature").entries()) {
      if (roll.kind === "save") addSave(`feat-${feat.id}-${index}`, feat.name, roll.ability, roll.dc);
    }
  }
  return { character: record.name, armor: stats.armor, spellSaveDc: stats.spellSaveDc, checks };
}

export function resolveCharacterCheck(db, campaign, username, check, root) {
  const { characterId, optionId } = check;
  const options = characterCheckOptions(db, campaign, username, characterId, root);
  const option = options.checks.find(entry => entry.id === optionId);
  requireValue(option, "Dieser Wurf ist für den Charakter nicht verfügbar.", 404);
  const die = check.mode === "advantage" ? "2d20kh1" : check.mode === "disadvantage" ? "2d20kl1" : "1d20";
  if (option.kind === "dc") {
    const target = characterCheckOptions(db, campaign, username, check.targetId, root);
    const ability = rollAbility(option.ability ?? check.ability);
    const id = option.test === "check" ? option.skill ? `skill-${option.skill}` : `ability-${ability}` : `save-${ability}`;
    const targetRoll = target.checks.find(entry => entry.id === id);
    requireValue(targetRoll, "Für diesen Wurf ist kein Bonus hinterlegt.", 422);
    return { label: `${target.character} · ${targetRoll.label} · ${option.label}`.slice(0, 240), expression: `${die}${fmtSigned(targetRoll.bonus)}`, dc: option.dc };
  }
  const dc = check.dc ?? null;
  requireValue(dc === null || (["save", "check"].includes(option.kind) && isInteger(dc, 1, 99)), "Ungültiger Schwierigkeitsgrad.");
  let expression = option.expression ?? `${die}${fmtSigned(option.bonus)}`;
  if (check.slotLevel != null) {
    requireValue(option.slot && isInteger(check.slotLevel, option.slot.base, 9), "Ungültiger Zauberplatzgrad.");
    for (let level = option.slot.base; level < check.slotLevel; level++) expression += `+${option.slot.increment}`;
  }
  return { label: `${options.character} · ${option.label}`.slice(0, 240), expression, dc };
}
