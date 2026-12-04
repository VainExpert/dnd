import { mod, normalizePc, rollAbility, rollSkill, slugify } from "./lib.js";

export const sheetNoteLimit = 12_000;

export function sheetInteger(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !/^\d+$/.test(value.trim()))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function sheetProgress(raw, saved, fallbackHp = 1) {
  const pc = normalizePc(raw || {});
  const die = String(pc.hit_dice ?? "").match(/\b(\d+)\s*[dw](6|8|10|12)\b/i);
  return {
    level: saved?.level ?? sheetInteger(pc.level),
    maxHp: saved?.maxHp ?? Math.max(1, sheetInteger(pc.hp) ?? fallbackHp),
    hitDice: saved?.hitDice ?? (die ? Number(die[1]) : 0),
    die: die ? Number(die[2]) : null,
    con: mod(pc.abilities?.con ?? 10),
    advancement: saved?.advancement ?? null
  };
}

export function sheetFeatureCounters(raw) {
  const character = raw?.character ?? raw ?? {};
  const counters = {};
  function walk(value, path, parent, source) {
    if (!value || typeof value !== "object") return;
    if (Array.isArray(value)) {
      value.forEach((entry, index) => walk(entry, [...path, index], parent, source));
      return;
    }
    const name = value.name || (path.at(-1) === "resource" ? parent : null) || (path[0] === "skills" ? path.at(-1) : null);
    const count = value.uses ?? value.charges ?? (path.at(-1) === "resource" ? value.max ?? value.max_hp : null);
    const printed = count?.max ?? count;
    const cadence = typeof printed === "string" ? printed.trim().match(/^(\d+)\s*(?:\/\s*|(?:per|pro)\s+)(zug|runde|tag|turn|round|day|short rest|long rest|kurze rast|lange rast)$/i) : null;
    const maximum = sheetInteger(printed) ?? (cadence ? Number(cadence[1]) : null);
    if (typeof name === "string" && maximum > 0 && maximum <= 999) {
      const id = ["feature", ...path, slugify(value.resource_key || name)].join(".");
      counters[id] = { name: path.at(-1) === "resource" && parent && parent !== name ? `${parent} · ${name}` : name,
        maximum, remaining: maximum, recovery: value.recovery ?? count?.recovery ?? (cadence ? cadence[2] : {}),
        ...(cadence ? { cadence: cadence[2] } : {}), source };
    }
    for (const [key, child] of Object.entries(value)) {
      if (["uses", "charges", "recovery", "effects", "description", "text"].includes(key)) continue;
      walk(child, [...path, key], value.name ?? parent, value.source ?? source);
    }
  }
  walk(character.features, ["features"]);
  walk(character.skills, ["skills"]);
  walk(character.spellcasting?.special_sources, ["special-spells"]);
  return counters;
}

export function sheetStartingResources(raw) {
  const character = raw?.character ?? raw ?? {};
  const slots = {};
  const hitDice = {};
  for (const [name, value] of Object.entries(character.spellcasting?.spell_slots ?? {})) {
    const level = Number(name.match(/\d+/)?.[0]);
    const maximum = sheetInteger(value?.max ?? value);
    if (level >= 1 && level <= 9 && maximum >= 1 && maximum <= 100) slots[level] = { maximum, remaining: maximum };
  }
  const progress = sheetProgress(raw);
  if (progress.die && progress.hitDice > 0 && progress.hitDice <= 100) {
    hitDice[`d${progress.die}`] = { maximum: progress.hitDice, remaining: progress.hitDice };
  }
  return { slots, hitDice, features: sheetFeatureCounters(raw) };
}

export function isSheetConsumable(item) {
  return item?.consumable === true || ["potion", "scroll", "ammunition", "consumable"].includes(item?.item_category);
}

export function sheetStartingSupplies(raw, lookup) {
  const items = (raw?.character ?? raw)?.equipment?.items;
  const supplies = new Map();
  for (const row of Array.isArray(items) ? items : []) {
    const item = lookup(row?.item_ref ?? row?.ref ?? row?.name);
    if (!isSheetConsumable(item)) continue;
    const quantity = sheetInteger(row.quantity) ?? 1;
    if (quantity > 0) supplies.set(item.id, { id: item.id, name: item.name, quantity: Math.min(9999, quantity + (supplies.get(item.id)?.quantity ?? 0)) });
  }
  return [...supplies.values()];
}

export function sheetRecovery(counter, kind) {
  const recovery = counter.recovery;
  if (typeof recovery === "string") {
    if (/short rest|kurze rast/i.test(recovery) || (kind === "long" && /long rest|lange rast/i.test(recovery))) return counter.maximum;
    return 0;
  }
  const amount = kind === "short" ? recovery?.short_rest : recovery?.long_rest ?? recovery?.short_rest;
  return amount === true ? counter.maximum : sheetInteger(amount) ?? 0;
}

function resizeCounter(previous, maximum) {
  return { maximum, remaining: Math.max(0, maximum - (previous ? previous.maximum - previous.remaining : 0)) };
}

export function sheetAdvance(progress, resources, klass, roll) {
  const level = progress.level + 1;
  const gain = Math.max(1, roll + progress.con);
  const die = `d${progress.die}`;
  const hitDice = { ...resources.hitDice, [die]: resizeCounter(resources.hitDice[die], progress.hitDice + 1) };
  const slots = { ...resources.slots };
  const slotChanges = { ...progress.advancement?.slotChanges };
  const features = [];
  const classCounts = {};
  for (const part of klass?.entries ?? []) {
    if (part.type !== "table" || !Array.isArray(part.rows) || !/^(?:level|stufe|ebene)$/i.test(part.rows[0]?.[0])) continue;
    const row = part.rows.slice(1).find(cells => Number(cells?.[0]) === level);
    if (!row) continue;
    part.rows[0].forEach((heading, index) => {
      if (/\b(?:features?|merkmale)\b/i.test(heading) && row[index] && !/^[-–—]$/.test(row[index])) features.push(row[index]);
      const match = String(heading).trim().match(/^([1-9])(?:st|nd|rd|th)?$/i);
      const maximum = sheetInteger(row[index]) ?? 0;
      if (!match) {
        const key = slugify(heading);
        const resource = { zaubereipunkte: "sorcery-points", kampfrausche: "rages", "gottliche-macht": "channel-divinity" }[key] || key;
        if (maximum > 0) classCounts[resource] = maximum;
        return;
      }
      if (maximum > 0 && maximum <= 100) {
        slots[match[1]] = resizeCounter(slots[match[1]], maximum);
        slotChanges[match[1]] = maximum;
      }
    });
  }
  const refreshedFeatures = Object.fromEntries(Object.entries(resources.features).map(([id, count]) => {
    let maximum;
    if (id.startsWith("feature.features.class.")) {
      if (/magic points|sorcery points|zaubereipunkte/i.test(count.name)) maximum = classCounts["sorcery-points"];
      else if (/^(?:rage|wut|kampfrausch)$/i.test(count.name)) maximum = classCounts.rages;
      else if (/channel divinity|divine power|göttliche macht/i.test(count.name)) maximum = classCounts["channel-divinity"];
      else if (/^(?:lay on hands|hand\s?auflegen)\b/i.test(count.name) && count.maximum === progress.level * 5) maximum = level * 5;
    }
    return [id, maximum ? { ...count, ...resizeCounter(count, maximum) } : count];
  }));
  return {
    progress: { ...progress, level, maxHp: progress.maxHp + gain, hitDice: progress.hitDice + 1,
      advancement: { gain, roll, features, slotChanges } },
    resources: { ...resources, hitDice, slots, features: refreshedFeatures }
  };
}

export function applySheetProgress(raw, progress) {
  if (!raw || !progress?.advancement || !progress.level) return raw;
  if (!raw.character) return { ...raw, level: progress.level, hp: progress.maxHp, hit_dice: `${progress.hitDice}d${progress.die}` };
  const base = raw.character;
  const character = { ...base };
  const oldLevel = sheetInteger(base.identity?.class?.level) ?? 1;
  const proficiency = level => 2 + Math.floor((level - 1) / 4);
  const difference = proficiency(progress.level) - proficiency(oldLevel);
  const baseBonus = sheetInteger(base.proficiency_bonus) ?? proficiency(oldLevel);
  character.identity = { ...base.identity, class: { ...base.identity?.class, level: progress.level } };
  character.proficiency_bonus = baseBonus + difference;
  character.combat = { ...base.combat, hp: { ...base.combat?.hp, max: progress.maxHp, hit_dice: `${progress.hitDice}d${progress.die}` } };
  const casting = base.spellcasting;
  if (casting) {
    const slots = { ...casting.spell_slots };
    for (const [level, maximum] of Object.entries(progress.advancement.slotChanges ?? {})) slots[`level_${level}`] = { max: maximum };
    character.spellcasting = { ...casting, spell_slots: slots };
    for (const key of ["spell_attack_bonus", "spell_save_dc", "derived_spell_attack_bonus", "derived_spell_save_dc"]) {
      if (Number.isSafeInteger(casting[key])) character.spellcasting[key] += difference;
    }
  }
  if (difference) {
    const trained = new Set((Array.isArray(base.proficiencies?.saving_throws) ? base.proficiencies.saving_throws : []).map(rollAbility));
    character.ability_scores = Object.fromEntries(Object.entries(base.ability_scores ?? {}).map(([key, score]) => {
      const known = Number.isSafeInteger(score?.save) && (trained.has(rollAbility(key)) || score.save - mod(score.score) === baseBonus);
      return [key, known ? { ...score, save: score.save + difference } : score];
    }));
    const skillScores = {
      str: ["athletics"], dex: ["acrobatics", "sleight-of-hand", "stealth"],
      int: ["arcana", "history", "investigation", "nature", "religion"],
      wis: ["animal-handling", "insight", "medicine", "perception", "survival"],
      cha: ["deception", "intimidation", "performance", "persuasion"]
    };
    character.skills = Object.fromEntries(Object.entries(base.skills ?? {}).map(([key, skill]) => {
      const ability = Object.keys(skillScores).find(id => skillScores[id].includes(rollSkill(key)));
      const score = base.ability_scores?.[ability?.toUpperCase()]?.score ?? base.ability_scores?.[ability]?.score;
      const ranks = (skill - mod(score)) / baseBonus;
      return [key, Number.isSafeInteger(skill) && Number.isSafeInteger(score) && [1, 2].includes(ranks) ? skill + difference * ranks : skill];
    }));
  }
  return { ...raw, ...(raw.level != null ? { level: progress.level } : {}), character };
}

export function applySheetAction(sheet, body, rollDie, klass) {
  const { action } = body;
  const hp = { ...sheet.hp };
  let progress = sheet.progress;
  let resources = { ...sheet.resources };
  let message = "";
  const validHp = value => Number.isSafeInteger(value) && value >= 0 && value <= 9999;
  if (action === "hp") {
    if (!validHp(body.hp) || !validHp(body.temp_hp)) return { error: "Ungültige Trefferpunkte." };
    Object.assign(hp, { hp: body.hp, temp_hp: body.temp_hp });
  } else if (action === "restore-hp") {
    hp.hp = progress.maxHp;
  } else if (action === "heal" || action === "damage") {
    const amount = body.amount;
    if (!validHp(amount) || !amount) return { error: "Gib einen Betrag von mindestens 1 ein." };
    if (action === "heal") hp.hp = Math.max(hp.hp, Math.min(progress.maxHp, hp.hp + amount));
    else {
      hp.hp = Math.max(0, hp.hp - Math.max(0, amount - hp.temp_hp));
      hp.temp_hp = Math.max(0, hp.temp_hp - amount);
    }
  } else if (action === "rest") {
    if (body.kind !== "short" && body.kind !== "long") return { error: "Ungültige Rast." };
    const full = group => Object.fromEntries(Object.entries(group).map(([id, count]) => [id, { ...count, remaining: count.maximum }]));
    resources.features = Object.fromEntries(Object.entries(resources.features).map(([id, count]) => [
      id, { ...count, remaining: Math.min(count.maximum, count.remaining + sheetRecovery(count, body.kind)) }
    ]));
    if (body.kind === "long") {
      hp.hp = progress.maxHp;
      hp.temp_hp = 0;
      resources.slots = full(resources.slots);
      resources.hitDice = full(resources.hitDice);
    } else if (/^(?:warlock|hexenmeister)$/i.test(String(klass?.name ?? sheet.className))) {
      resources.slots = full(resources.slots);
    }
  } else if (action === "counter" || action === "hit-die") {
    const group = action === "hit-die" ? "hitDice" : body.group;
    if (!["features", "slots", "hitDice"].includes(group)) return { error: "Unbekannte Ressource." };
    const counters = resources[group];
    if (!Object.hasOwn(counters, body.id)) return { error: "Diese Ressource ist nicht verfügbar." };
    const count = counters[body.id];
    let remaining;
    if (action === "hit-die") {
      if (!count.remaining || !/^d(6|8|10|12)$/.test(body.id) || hp.hp >= progress.maxHp) return { error: "Kein Trefferwürfel einsetzbar." };
      const rolled = rollDie(Number(body.id.slice(1)));
      const healing = Math.min(progress.maxHp - hp.hp, Math.max(0, rolled + progress.con));
      hp.hp += healing;
      remaining = count.remaining - 1;
      message = `Trefferwürfel: ${rolled} gewürfelt, ${healing} TP geheilt.`;
    } else {
      if (![1, -1, "full"].includes(body.delta)) return { error: "Ungültige Änderung." };
      remaining = body.delta === "full" ? count.maximum : count.remaining + body.delta;
      if (remaining < 0 || remaining > count.maximum) return { error: "Der Zähler liegt außerhalb seines Bereichs." };
    }
    resources[group] = { ...counters, [body.id]: { ...count, remaining } };
  } else if (action === "add-feature") {
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const recovery = { manual: {}, short: { short_rest: true }, long: { long_rest: true } };
    if (!name || name.length > 100 || !Number.isInteger(body.maximum) || body.maximum < 1 || body.maximum > 999 ||
        !Object.hasOwn(recovery, body.recovery)) return { error: "Gib einen Namen, eine Anzahl und eine Erholung an." };
    const id = `custom.${slugify(name)}`;
    if (!slugify(name) || Object.hasOwn(resources.features, id) || Object.keys(resources.features).length >= 200) {
      return { error: "Wähle einen eindeutigen Namen für die Ressource." };
    }
    resources.features = { ...resources.features, [id]: { name, maximum: body.maximum, remaining: body.maximum, recovery: recovery[body.recovery] } };
  } else if (action === "level-up") {
    if (!Number.isSafeInteger(progress.level) || progress.level < 1 || progress.level >= 20 || !progress.die ||
        !["average", "roll"].includes(body.method)) return { error: "Für diesen Charakter ist kein Level-up verfügbar." };
    const roll = body.method === "roll" ? rollDie(progress.die) : Math.floor(progress.die / 2) + 1;
    const next = sheetAdvance(progress, resources, klass, roll);
    if (!validHp(next.progress.maxHp)) return { error: "Die neuen maximalen Trefferpunkte sind ungültig." };
    ({ progress, resources } = next);
    progress.advancement.method = body.method;
    hp.hp = Math.min(progress.maxHp, hp.hp + progress.advancement.gain);
    message = `Stufe ${progress.level} · +${progress.advancement.gain} maximale TP`;
  } else {
    return { error: "Unbekannte Änderung." };
  }
  return { sheet: { ...sheet, hp, progress, resources }, message };
}
