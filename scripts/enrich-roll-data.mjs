import fs from "node:fs";
import { creatureActionGroups, extractRollModifiers, extractRolls } from "../lib.js";
import { privatePath, privateRecord, privateText, projectRoot, readJson, sourceFile } from "./publication-policy.mjs";
import { creatureDamage, itemFields, spellFields } from "./catalog-fields.mjs";

const write = process.argv.includes("--write");
const marker = "inferred_from_text";
const creatureEntries = new Set([...creatureActionGroups.flatMap(key => [key, key.replaceAll("_", "-")]), "spellcasting"]);

function safeText(node) {
  if (typeof node === "string") return !privateText(node);
  if (Array.isArray(node)) return node.every(safeText);
  if (node && typeof node === "object") return !privateRecord(node) && Object.values(node).every(safeText);
  return true;
}

function annotate(record, source) {
  if (!record || typeof record !== "object" || Array.isArray(record) || privateRecord(record)) return;
  const textFields = [record.text, record.html, record.description, record.entries, ...(source === "creature" ? [record.value] : [])];
  const eligible = textFields.every(safeText);
  const priorRolls = Array.isArray(record.rolls) ? record.rolls : [];
  const manualRolls = priorRolls.filter(roll => !roll?.[marker]);
  const extracted = eligible && !manualRolls.length ? extractRolls({ ...record, rolls: undefined }, source) : [];
  const rolls = [...manualRolls, ...extracted.map(roll => ({ ...roll, [marker]: true }))];
  if (rolls.length) record.rolls = rolls;
  else if (priorRolls.some(roll => roll?.[marker])) delete record.rolls;
  if (source === "creature" && (eligible || Array.isArray(record.damage))) {
    const damage = eligible ? creatureDamage(record) : [];
    if (damage.length || Array.isArray(record.damage)) {
      replaceGenerated(record, "damage", damage);
      if (!record.damage.length) delete record.damage;
    }
  }
  if (!["item", "feature"].includes(source) || (record.modifiers != null && !Array.isArray(record.modifiers))) return;
  const manual = (record.modifiers ?? []).filter(modifier => !modifier?.[marker]);
  const inferred = eligible ? extractRollModifiers({ ...record, modifiers: manual }, source).slice(manual.length) : [];
  if (inferred.length || Object.hasOwn(record, "modifiers")) {
    record.modifiers = [...manual, ...inferred.map(modifier => ({ ...modifier, [marker]: true }))];
  }
}

function replaceGenerated(record, field, entries) {
  const manual = (Array.isArray(record[field]) ? record[field] : []).filter(entry => !entry?.[marker]);
  record[field] = manual.length ? manual : entries;
}

function annotateCreature(record) {
  if (privateRecord(record)) return;
  annotate(record, "creature");
  for (const key of creatureEntries) {
    if (Array.isArray(record[key])) for (const entry of record[key]) annotate(entry, "creature");
  }
}

function setTags(record, tags) {
  const inferred = new Set(record.inferred_tags || []);
  const manual = (Array.isArray(record.tags) ? record.tags : []).filter(tag => !inferred.has(tag));
  record.tags = [...new Set([...tags, ...manual])];
  record.inferred_tags = tags.filter(tag => !manual.includes(tag));
}

function fixCatalogText(record) {
  if (typeof record.text !== "string") return;
  record.text = record.text.replace(/\bDC 15 WIS retugnswaurf\b\.?\s+(?:or take )?2d4 Psychological damage\.?/g,
    "DC 15 Wisdom saving throw or take 2d4 Psychic damage.")
    .replace(/\bretugnswaurf\b/g, "saving throw").replace(/\bSpell Rescue SG\b/g, "spell save DC")
    .replace(/\b(?:has to|must) pass or take a DC 15 (?:WIS|Wisdom) saving throw\b/g, "must make a DC 15 Wisdom saving throw");
  if (record.id === "buch") {
    record.text = record.text.replace("A correct book on a topic gives a +5 bonus to Arcane customer, history, natural history or religion for throws on the relevant topic and skill.",
      "Using a book on a relevant topic grants a +5 bonus to the applicable Arcana, History, Nature, or Religion check.");
  }
}

for (const [directory, category] of Object.entries({
  "data/spells": "spell", "data/items": "item", "data/feats": "feature", "data/monsters": "creature", "data/monsters/npc": "creature"
})) {
  const index = readJson(projectRoot, `${directory}/index.json`);
  let changed = 0;
  let annotated = 0;
  for (const file of index.files) {
    if (typeof file !== "string" || privatePath(file)) continue;
    const target = sourceFile(projectRoot, `${directory}/${file}`);
    const original = fs.readFileSync(target, "utf8");
    const record = JSON.parse(original);
    // Translated catalog records carry their verified mechanics from the source record.
    if (record.rules_language === "de") continue;
    const before = JSON.stringify(record);
    if (category === "item" && !privateRecord(record) && safeText(record.text)) fixCatalogText(record);
    if (category === "creature") annotateCreature(record);
    else annotate(record, category);
    if (category === "item" && !privateRecord(record) && safeText(record.text)) {
      const { category: itemCategory, slot, hands, consumed, tags } = itemFields(record);
      record.item_category = itemCategory;
      record.equippable = Boolean(slot);
      record.equip_slot = slot;
      record.hands_required = hands;
      if (consumed) record.consumable = true;
      record.inferred_equipment = true;
      setTags(record, tags);
    }
    if (category === "spell" && !privateRecord(record) && [record.text, record.description].every(safeText)) {
      const { tags, ...structured } = spellFields(record);
      for (const [field, entries] of Object.entries(structured)) replaceGenerated(record, field, entries);
      setTags(record, tags);
    }
    if (category === "creature" && !privateRecord(record)) {
      for (const template of Object.values(record.basisschablonen ?? {})) annotateCreature(template);
      for (const module of Object.values(record.gottmodule ?? {})) {
        if (privateRecord(module)) continue;
        if (Array.isArray(module.zusaetzliche_merkmale)) {
          for (const trait of module.zusaetzliche_merkmale) annotate(trait, category);
        }
        annotate(module.signaturaktion, category);
      }
    }
    const after = JSON.stringify(record);
    if (before !== after) {
      changed++;
      if (write) {
        if (fs.readFileSync(target, "utf8") !== original) throw new Error(`Concurrent edit in ${directory}/${file}`);
        const newline = original.includes("\r\n") ? "\r\n" : "\n";
        const suffix = /\r?\n$/.test(original) ? newline : "";
        fs.writeFileSync(target, JSON.stringify(record, null, 2).replaceAll("\n", newline) + suffix);
      }
    }
    if (after.includes(`"${marker}":true`)) annotated++;
  }
  console.log(`${directory}: ${annotated} records with extracted mechanics, ${changed} ${write ? "updated" : "would update"}.`);
}
