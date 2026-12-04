import { creatureRuleText, slugify } from "../lib.js";

const marker = "inferred_from_text";
const damageTypes = "acid|bludgeoning|cold|fire|force|lightning|necrotic|piercing|poison|psychic|radiant|slashing|thunder";
const conditions = "blinded|charmed|deafened|exhaustion|frightened|grappled|incapacitated|invisible|paralyzed|petrified|poisoned|prone|restrained|stunned|unconscious";
const diceAmount = "\\d+\\s*[dDwW]\\s*\\d+(?:\\s*[+-]\\s*\\d+(?:\\s*[dDwW]\\s*\\d+)?)*";
const quantity = `(${diceAmount}|\\d+)`;
const namedQuantity = new Map(Object.entries({ a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5 }));

const itemOverrides = new Map([
  ["abenteurerpaket", { category: "adventuring-gear", slot: null }],
  ["arkane-batterie", { category: "wondrous-item", slot: null }],
  ["adamantium-modifikation-ruestung", { category: "equipment-modification", slot: null }],
  ["adamantium-modifikation-waffen", { category: "equipment-modification", slot: null }],
  ["buch", { category: "adventuring-gear", slot: null }],
  ["emblem", { category: "holy-symbol", slot: "chest" }],
  ["eibenholz-zauberstab", { category: "spellcasting-focus", slot: "hand" }],
  ["mechanisches-mobilitaets-wunder", { category: "wondrous-item", slot: "back" }],
  ["sylvanische-klaue", { category: "wondrous-item", slot: "worn" }],
  ["unbewegliches-zepter", { category: "rod", slot: null }],
  ["wanderkleidung", { category: "clothing", slot: "body" }]
]);

const clothing = [
  ["head", /\b(?:helmet|helm|hat|cap|hood|circlet|crown|diadem|tiara|headband|mask|turban)\b/],
  ["eyes", /\b(?:goggles|spectacles|eyeglasses|eyepatch|eye patch|eyes)\b/],
  ["neck", /\b(?:amulet|periapt|necklace|pendant|choker|talisman|scarf|locket|medallion)\b/],
  ["chest", /\b(?:brooch|lapel pin|badge)\b/],
  ["cloak", /\b(?:cloak|cape|mantle)\b/],
  ["wrists", /\b(?:bracers?|bracelet|wristbands?|wrist guards?)\b/],
  ["hands", /\b(?:gloves?|gauntlets?|mittens?|wraps)\b/],
  ["feet", /\b(?:boots?|shoes|slippers|sandals|socks)\b/],
  ["waist", /\b(?:belt|girdle|sash)\b/],
  ["back", /\b(?:backpack|rucksack|quiver|haversack)\b/],
  ["body", /\b(?:robes?|clothes|clothing|vestments?|vest|outfit|costume|coat|shirt|tunic|trousers|dress)\b/]
];

export function itemFields(item) {
  if (item.rules_language === "de" && Object.hasOwn(item, "equip_slot")) {
    return { category: item.item_category, slot: item.equip_slot, hands: item.hands_required ?? 0,
      consumed: item.consumable === true, tags: item.tags ?? [] };
  }
  const override = itemOverrides.get(item.id);
  const name = String(item.name || "").toLowerCase().replace(/^\+\d+\s+/, "");
  const form = name.split(/\s+of\s+|\s*\(/)[0];
  const legacyCategory = slugify(item.item_category || "adventuring-gear");
  const words = `${name} ${slugify(item.id).replaceAll("-", " ")}`;
  const consumed = /\b(?:potion|philter|elixir|spell scroll|antitoxin)\b/.test(form) || ["potion", "scroll"].includes(legacyCategory);
  let slot = null;
  let category = ["item", ""].includes(legacyCategory) ? "adventuring-gear" : legacyCategory;

  if (override) ({ category, slot } = override);
  else if (/\b(?:modification|upgrade|attachment)\b/.test(form)) category = "equipment-modification";
  else if (consumed) category = /scroll/.test(form) || legacyCategory === "scroll" ? "scroll" : "potion";
  else if (/\bfeather token\b/.test(form)) category = "wondrous-item";
  else if (/\b(?:case|box|bundle)\b/.test(form) && /\b(?:bolt|bolts|arrow|arrows|needle|needles)\b/.test(form)) category = "container";
  else if (/\b(?:arrow|arrows|bolts|needles|sling bullets|ammunition)\b/.test(form) && !item.weapon?.damage_dice) category = "ammunition";
  else if (/\b(?:saddle|barding)\b/.test(form)) category = "mount-gear";
  else if (/\bshield\b/.test(form) || item.armor?.type === "shield") { category = "armor"; slot = "shield"; }
  else if (/^(?:light|medium|heavy)$/.test(item.armor?.type || "") || /\b(?:armor|chain mail|scale mail|plate mail|breastplate|half plate)\b/.test(form)) {
    category = "armor"; slot = "armor";
  } else if (legacyCategory === "ring" || /\bring\b/.test(form)) { category = "ring"; slot = "ring"; }
  else {
    slot = clothing.find(([, pattern]) => pattern.test(form))?.[0] ?? null;
    if (slot) {
      if (slot === "back") category = "container";
      else if (["armor", "ammunition", "weapon", "wand", "staff"].includes(category)) category = "wondrous-item";
      else if (category === "clothing" || ["body", "feet"].includes(slot) && item.rarity === "mundane") category = "clothing";
    } else if (/\b(?:wand|staff|rod)\b/.test(form) && !/fishing/.test(form)) {
      category = form.match(/\b(wand|staff|rod)\b/)[1]; slot = "hand";
    } else if (/\b(?:lute|lyre|harp|mandolin|bandore|cittern|dulcimer|pipes|flute|drum|shawm|instrument)\b/.test(form)) {
      category = "instrument"; slot = "hand";
    } else if (item.weapon?.damage_dice || /\b(?:dagger|sword|longbow|shortbow|crossbow|battleaxe|greataxe|greatsword|mace|rapier|javelin|spear|trident|scimitar|whip|halberd|glaive|club|warhammer|weapon)\b/.test(form)) {
      category = "weapon"; slot = "hand";
    } else if (/\b(?:arcane focus|druidic focus|spellcasting focus)\b/.test(form)) {
      category = "spellcasting-focus";
      slot = "hand";
    } else if (/\b(?:hold|grasp) (?:this|the) (?:orb|crystal|rod|staff|wand)\b/i.test(item.text || "")) {
      slot = "hand";
    } else if (typeof item.equip_slot === "string" && item.equip_slot && !item.inferred_equipment) {
      slot = item.equip_slot;
    } else if (["weapon", "armor", "wand"].includes(category)) {
      category = /\b(?:bag|pouch|case|chest|box|bottle|sack)\b/.test(form) ? "container" : "adventuring-gear";
    }
  }

  const properties = Array.isArray(item.weapon?.properties) ? item.weapon.properties.map(slugify) : [];
  const hands = slot === "shield" ? 1 : slot === "hand" ?
    (properties.includes("two-handed") || /\b(?:longbow|shortbow|heavy crossbow|light crossbow)\b/.test(form) || /\b(?:harp|lute|lyre|mandolin|bandore|cittern)\b/.test(form) ? 2 : 1) : 0;
  const tags = [category, ...(slot ? ["equippable", `slot-${slot}`] : []), ...(item.requires_attunement ? ["attunement"] : []),
    ...(consumed || item.consumable === true ? ["consumable"] : []), ...properties,
    ...(typeof item.weapon?.damage_type === "string" ? [`damage-${slugify(item.weapon.damage_type)}`] : []),
    ...(category === "armor" && item.armor?.type ? [`armor-${slugify(item.armor.type)}`] : []),
    ...(Array.isArray(item.rolls) ? item.rolls.filter(roll => roll.kind === "save" && roll.ability).map(roll => `save-${roll.ability}`) : [])];
  const resistance = String(item.text || "").match(new RegExp(`\\b(?:you |the wearer )?(?:have|gain|has|gains) resistance to (${damageTypes}) damage`, "i"));
  if (resistance) tags.push(`resistance-${resistance[1].toLowerCase()}`);
  return { category, slot, hands, consumed, tags: [...new Set(tags.filter(Boolean))] };
}

function amountOf(value) {
  const compact = value.toLowerCase().replace(/\s/g, "").replaceAll("w", "d");
  if (/^\d+$/.test(compact)) return { amount: Number(compact) };
  return { dice: compact };
}

function textTiming(text) {
  if (/on a hit/i.test(text)) return "on-hit";
  if (/failed save|saving throw or (?:take|suffer)|saving throw,? taking/i.test(text)) return "failed-save";
  if (/at the start of/i.test(text)) return "start-of-turn";
  if (/at the end of/i.test(text)) return "end-of-turn";
  return undefined;
}

export function creatureDamage(record) {
  const text = creatureRuleText(record);
  const type = `(?:${damageTypes})`;
  const types = `${type}(?:(?:,\\s*(?:(?:or|and)\\s+)?|\\s+(?:or|and)\\s+)${type})*`;
  const abilities = "strength|dexterity|constitution|intelligence|wisdom|charisma";
  const expression = new RegExp(`\\b(?:(\\d+)\\s*\\(\\s*(${diceAmount})\\s*\\)|${quantity})\\s+(?:(?:extra|additional)\\s+)?(?:(${types}|elemental|weapon type|${abilities})\\s+)?damage\\b`, "gi");
  const typeNames = new RegExp(`\\b${type}\\b`, "g");
  const abilityNames = new RegExp(`^(?:${abilities})$`);
  const outcomeTiming = { hit: "on-hit", hits: "on-hit", miss: "on-miss", failure: "failed-save", "failed save": "failed-save",
    success: "successful-save", "successful save": "successful-save" };
  const entries = [];
  let previousEnd = 0;
  for (const match of text.matchAll(expression)) {
    const [matched, average, dice, amount, statedType] = match;
    const choices = statedType?.toLowerCase().match(typeNames) ?? [];
    const ability = statedType?.toLowerCase().match(abilityNames)?.[0];
    const preceding = text.slice(0, match.index).split(/(?<=[.!?])\s+/).at(-1);
    const outcome = [...preceding.matchAll(/\b(hit or miss|hits?|miss|failure or success|failure|success)\s*:|\bon (?:an?|the) (failed save|failure|successful save|success|hit|miss)\b/gi)].at(-1);
    const end = match.index + matched.length;
    const after = text.slice(end).split(/\b(?:Saving Throw\s*:|(?:DC|SG)\s+\d+|Hit\s*:|Failure\s*:)/i, 1)[0];
    const followingOutcome = after.split(/[.!?]/, 1)[0].match(/\bon (?:an?|the) (failed save|failure|successful save|success)\b/i);
    const namedOutcome = outcome?.[1] ?? outcome?.[2] ?? followingOutcome?.[1];
    const timing = namedOutcome ? outcomeTiming[namedOutcome.toLowerCase()] : textTiming(preceding);
    const half = timing === "failed-save" &&
      /\b(?:Success:\s*Half damage|(?:on a successful save[^.!?]{0,80}|if successful,?[^.!?]{0,36})\bhalf\b|half (?:as much|damage)[^.!?]{0,60}\bon a successful (?:save|one))\b/i.test(after);
    const alternative = entries.length && /\bor\s+(?:(?:takes?|deals?)\s+)?$/i.test(text.slice(previousEnd, match.index));
    entries.push({ type: ability ? "ability-score" : choices.length === 1 ? choices[0] : "varies",
      ...(ability ? { ability } : {}), ...(choices.length > 1 ? { type_choices: choices } : {}), ...amountOf(dice ?? amount),
      ...(average ? { average: Number(average) } : {}),
      ...(timing ? { timing } : {}), ...(half ? { on_success: "half" } : {}), ...(alternative ? { alternative: true } : {}), [marker]: true });
    previousEnd = end;
  }
  return entries;
}

function scalingBasis(paragraph) {
  const entry = paragraph.trim();
  if (/^(?:Using a Higher-Level Spell Slot|At Higher Levels)\b/i.test(entry) || /^the (?:damage|healing) increases\b[^.\n]{0,80}\bslot level\b/i.test(entry)) return "slot-level";
  if (/^Cantrip Upgrade\b/i.test(entry) || /^(?:(?:this|the) spell's |the )(?:damage|healing) increases\b[^.\n]{0,100}\blevels?\b/i.test(entry)) {
    return "character-level";
  }
  return null;
}

// These imported descriptions repeat the base dice in the slot increase.
// Keep their amounts visible until the corresponding rules can be checked.
const unverifiedSlotIncrements = new Map([
  ["arme-von-hadar", "2d6"],
  ["dolchwolke", "4d4"],
  ["donnerndes-niederstrecken", "2d6"],
  ["fliegende-karten", "2d10"],
  ["gravitation-verstaerken", "2d8"],
  ["hexenpfeil", "2d12"],
  ["tashas-aetzendes-gebraeu", "2d4"]
]);

function amountEntries(text) {
  const damage = [];
  const healing = [];
  const add = (existing, value) => {
    const entry = { ...value, [marker]: true };
    if (!existing.some(prior => JSON.stringify(prior) === JSON.stringify(entry))) existing.push(entry);
  };
  for (const paragraph of text.split(/\n\s*\n/).filter(part => !scalingBasis(part))) {
    for (const sentence of paragraph.split(/(?<=[.!?])\s+/)) {
      const byDamage = new RegExp(`\\b(?:takes?|taking|deal(?:s|t|ing)?|suffer(?:s|ing)?|inflict(?:s|ing)?|extra|additional|equal to)\\s+(?:an?\\s+)?(?:extra\\s+|additional\\s+)?${quantity}(\\s+plus your spellcasting (?:ability )?modifier)?\\s*(?:(${damageTypes})\\s+)?damage\\b`, "gi");
      for (const found of sentence.matchAll(byDamage)) {
        const [, count, ability, type] = found;
        const typeChoice = !type && sentence.slice(found.index + found[0].length).match(/^\s+of (?:a|the) type you choose:\s*([^.!?]+)/i);
        const choices = typeChoice ? [...new Set((typeChoice[1].match(new RegExp(`\\b(?:${damageTypes})\\b`, "gi")) ?? []).map(name => name.toLowerCase()))] : undefined;
        const context = sentence.slice(0, found.index + found[0].length);
        const after = sentence.slice(found.index + found[0].length);
        const half = /\bhalf (?:as much )?damage on a successful (?:save|one)\b/i.test(after);
        add(damage, { type: type?.toLowerCase() || "varies", ...amountOf(count), ...(ability ? { add_ability_modifier: true } : {}),
          ...(choices?.length ? { type_choices: choices } : {}), timing: textTiming(context), ...(half ? { on_success: "half" } : {}), text: sentence.trim() });
      }
      const byDamageType = new RegExp(`\\b(?:takes?|taking|deal(?:s|t|ing)?|suffer(?:s|ing)?|inflict(?:s|ing)?)\\s+(${damageTypes}) damage equal to ${quantity}(\\s+plus your spellcasting (?:ability )?modifier)?`, "gi");
      for (const [, type, count, ability] of sentence.matchAll(byDamageType)) {
        add(damage, { type: type.toLowerCase(), ...amountOf(count), ...(ability ? { add_ability_modifier: true } : {}),
          timing: textTiming(sentence), text: sentence.trim() });
      }
      const byHealing = new RegExp(`\\b(?:regain(?:s)?|restore(?:s)?|heal(?:s)?)\\s+(?:(?:a number of )?hit points equal to\\s+)?${quantity}(\\s+plus your spellcasting (?:ability )?modifier)?\\s*(?:hit points\\b|hp\\b|(?=[.,)]|$))`, "gi");
      for (const [, count, ability] of sentence.matchAll(byHealing)) {
        add(healing, { ...amountOf(count), ...(ability ? { add_ability_modifier: true } : {}), text: sentence.trim() });
      }
    }
  }
  return { damage, healing };
}

function scalingEntries(text) {
  return text.split(/\n\s*\n/).map(entry => entry.trim()).filter(scalingBasis).map(entry => {
    const basis = scalingBasis(entry);
    const thresholds = [...entry.matchAll(/\b(\d{1,2})(?:th|st|nd|rd)?(?:\s+level)?\s*\((\d+\s*[dDwW]\s*\d+(?:\s*[+-]\s*\d+)?)\)/gi)]
      .map(([, level, value]) => ({ level: Number(level), ...amountOf(value) }));
    const dice = entry.match(new RegExp(`\\b(?:the )?(?:(${damageTypes})\\s+)?(damage|healing)\\s+increases by\\s+${quantity}\\s+for each (?:spell )?slot level above (\\d+)`, "i"));
    const targets = entry.match(/\b(?:target|affect) (one|two|three|four|five|\d+) additional (?:creatures?|targets?) for each (?:spell )?slot level above (\d+)/i);
    const duration = entry.match(/\b(?:duration increases by|duration is extended by) (\d+) (rounds?|minutes?|hours?|days?) for each (?:spell )?slot level above (\d+)/i);
    const scale = dice ? { target: dice[2].toLowerCase(), damage_type: dice[1]?.toLowerCase(), per_level: amountOf(dice[3]), base_level: Number(dice[4]) }
      : targets ? { target: "targets", per_level: { amount: namedQuantity.get(targets[1].toLowerCase()) ?? Number(targets[1]) }, base_level: Number(targets[2]) }
      : duration ? { target: "duration", per_level: { amount: Number(duration[1]), unit: duration[2].toLowerCase().replace(/s$/, "") }, base_level: Number(duration[3]) }
      : {};
    return { basis, ...(basis === "character-level" && thresholds.length ? { thresholds, target: /healing/i.test(entry) ? "healing" : "damage" } : {}),
      ...scale, text: entry, [marker]: true };
  });
}

function effectEntries(text) {
  const effects = [];
  for (const paragraph of text.split(/\n\s*\n/).filter(part => !scalingBasis(part))) {
    for (const sentence of paragraph.split(/(?<=[.!?])\s+/)) {
      const rules = sentence.trim();
      const add = value => effects.push({ ...value, text: rules, [marker]: true });
      const status = new RegExp(`\\b(has|have|gains?|becomes?|is|are|(?:immunity|immune) to|ends?(?: the)?|removes?(?: the)?) (?:the )?(${conditions})(?: condition)?\\b`, "gi");
      for (const [, verb, condition] of rules.matchAll(status)) {
        if (/^(?:is|are)$/i.test(verb) && /\b(?:if|already|while|unless)\b/i.test(rules)) continue;
        add({ kind: "condition", condition: condition.toLowerCase(), operation: /immune|immunity/i.test(verb) ? "immunity" : /^ends?|^removes?/i.test(verb) ? "remove" : "apply" });
      }
      const die = rules.match(/\b(?:the target|it|a target) (adds?|subtracts?) (\d+[dDwW]\d+) (?:to|from) the attack roll or save\b/i);
      if (die) add({ kind: "roll-modifier", dice: amountOf(die[2]).dice, operation: /^add/i.test(die[1]) ? "add" : "subtract", targets: ["attack-roll", "saving-throw"] });
      const reducedDamage = rules.match(/\bsubtracts? (\d+[dDwW]\d+) from (?:all (?:its|the target's) damage|(?:any|all) damage rolls)\b/i);
      if (reducedDamage) add({ kind: "roll-modifier", dice: amountOf(reducedDamage[1]).dice, operation: "subtract", targets: ["damage-roll"] });
      const flat = rules.match(/\bgains? a \+(\d+) bonus to (?:AC|Armor Class) and saving throws\b/i);
      if (flat) add({ kind: "roll-modifier", amount: Number(flat[1]), operation: "add", targets: ["armor-class", "saving-throw"] });
      const resistance = rules.match(new RegExp(`\\b(?:gain(?:s)?|has|have) (resistance|immunity) to (${damageTypes}|all) damage`, "i"));
      if (resistance) add({ kind: "damage-defense", operation: resistance[1].toLowerCase(), damage_type: resistance[2].toLowerCase() });
      if (/\b(?:you|the targets?|each creature|it) (?:can )?teleports?\b/i.test(rules)) add({ kind: "teleport" });
      if (/\b(?:you summon|you call forth|you conjure (?:a|an) (?:spirit|creature)|a spirit appears)\b/i.test(rules)) add({ kind: "summon" });
      if (/\b(?:gains?|grants?) (?:the ability to )?(?:a |an )?(?:fly|flight|flying speed|fly speed|swim speed|climb speed)\b/i.test(rules)) add({ kind: "movement" });
      if (/\b(?:sheds?|emits?) (?:bright|dim) light\b/i.test(rules)) add({ kind: "light" });
      if (/\b(?:you sense the presence of|you detect|you know if there is)\b/i.test(rules)) add({ kind: "detection" });
      if (/\bregains? (?:all|(?:an amount|a number) of) hit points\b/i.test(rules) || /\b(?:return(?:s)?|restore(?:s)?) (?:the target|a creature|it) to life\b/i.test(rules)) add({ kind: "healing" });
    }
  }
  return [...new Map(effects.map(effect => [JSON.stringify(effect), effect])).values()];
}

export function spellFields(spell) {
  if (spell.rules_language === "de") {
    const { damage = [], healing = [], effects = [], scaling = [], tags = [] } = spell;
    return { damage, healing, effects, scaling, tags };
  }
  const text = String(spell.text || (typeof spell.description === "string" ? spell.description : spell.description?.text) || "").replace(/\r\n?/g, "\n");
  const { damage, healing } = amountEntries(text);
  const effects = effectEntries(text);
  const unverifiedIncrement = unverifiedSlotIncrements.get(spell.id);
  const scaling = scalingEntries(text).map(entry => unverifiedIncrement && entry.basis === "slot-level" && entry.per_level?.dice === unverifiedIncrement
    ? { ...entry, verification_required: true }
    : entry);
  const rolls = Array.isArray(spell.rolls) ? spell.rolls : [];
  const tags = [spell.level === 0 ? "cantrip" : "leveled-spell", spell.school ? `school-${slugify(spell.school)}` : "",
    spell.concentration && "concentration", spell.ritual && "ritual",
    ...rolls.flatMap(roll => roll.kind === "attack" ? ["attack-roll", roll.range ? `${roll.range}-attack` : ""] : roll.kind === "save" ? ["saving-throw", roll.ability ? `save-${roll.ability}` : ""] : []),
    ...(damage.length ? ["damage", ...damage.flatMap(entry => entry.type_choices?.map(type => `damage-${type}`) ?? [`damage-${entry.type}`])] : []),
    ...(healing.length ? ["healing"] : []), ...effects.flatMap(entry => [entry.kind, entry.condition ? `condition-${entry.condition}` : ""]),
    ...(scaling.length ? ["scaling"] : [])];
  const area = text.match(/\b\d+(?:-foot|-mile| feet| miles)(?:-radius|-long|-wide)?\s+(sphere|cube|cone|line|emanation|cylinder)\b/i);
  if (area) tags.push("area", `area-${area[1].toLowerCase()}`);
  if (!damage.length && !healing.length && !rolls.some(roll => roll.kind === "attack" || roll.kind === "save") && !effects.length) tags.push("utility");
  return { damage, healing, effects, scaling, tags: [...new Set(tags.filter(Boolean))] };
}
