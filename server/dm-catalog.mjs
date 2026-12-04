import { slugify } from "../lib.js";
import { privateKey, privateRecord, privateText, readJson } from "../scripts/publication-policy.mjs";
import { requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { optionalCatalog } from "./catalog.mjs";
import { isRevision } from "./state.mjs";
import { safeId, transaction } from "./store.mjs";

const groups = new Map([["monsters", "monsters"], ["npcs", "monsters/npc"], ["items", "items"]]);
const reserved = new Set(["__proto__", "constructor", "prototype"]);

function referenceFields(value) {
  if (typeof value === "string") return privateText(value) ? undefined : value;
  if (Array.isArray(value)) return value.map(referenceFields).filter(entry => entry !== undefined);
  if (!value || typeof value !== "object") return value;
  if (privateRecord(value)) return undefined;
  return Object.fromEntries(Object.entries(value).flatMap(([key, child]) => {
    if (privateKey(key) || reserved.has(key)) return [];
    const projected = referenceFields(child);
    return projected === undefined ? [] : [[key, projected]];
  }));
}

function baseEntry(root, sourceRoot, group, entry, id) {
  const file = `${group}/${entry.file}`;
  let source;
  if (sourceRoot) {
    try { source = referenceFields(readJson(sourceRoot, `data/${file}`)); }
    catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  const record = source ?? optionalCatalog(file, root);
  requireValue(record, "Katalogdatensatz nicht gefunden.", 404);
  return { id, revision: 0, record: { ...record, id, name: record.name || entry.name } };
}

function recordName(record, id) {
  requireValue(record !== null && typeof record === "object" && !Array.isArray(record), "Die JSON-Datei muss ein Objekt enthalten.");
  requireValue(record.id === undefined || (typeof record.id === "string" && slugify(record.id) === id),
    "Die JSON-ID muss mit der ausgewählten Katalog-ID übereinstimmen.");
  const name = textValue(record.name, "Name", 160);
  const stack = [[record, 0]];
  let count = 0;
  while (stack.length) {
    const [value, depth] = stack.pop();
    requireValue(depth <= 32 && ++count <= 40_000, "Der JSON-Datensatz ist zu komplex.");
    if (!value || typeof value !== "object") {
      requireValue(typeof value !== "number" || Number.isFinite(value), "Ungültige Zahl im JSON-Datensatz.");
      continue;
    }
    for (const [key, child] of Object.entries(value)) {
      requireValue(!reserved.has(key), "Der JSON-Datensatz enthält einen reservierten Feldnamen.");
      stack.push([child, depth + 1]);
    }
  }
  return name;
}

export function campaignCatalog(db, campaign, root, sourceRoot, kind, id, body) {
  requireDm(campaign);
  const group = groups.get(kind);
  requireValue(group, "Katalogsammlung nicht gefunden.", 404);
  const bases = new Map();
  for (const entry of optionalCatalog(`${group}/index.json`, root)?.entries ?? []) {
    const key = slugify(entry.id);
    if (safeId.test(key)) bases.set(key, entry);
  }
  if (id === undefined) {
    requireValue(!body, "Eine Katalog-ID ist erforderlich.");
    const summaries = new Map([...bases].map(([key, entry]) => [key, { id: key, name: entry.name, revision: 0 }]));
    for (const row of db.prepare("SELECT id, name, revision FROM campaign_catalog WHERE campaign_id = ? AND kind = ?").all(campaign.id, kind)) {
      summaries.set(row.id, row);
    }
    return [...summaries.values()].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  }
  requireValue(safeId.test(id) && slugify(id) === id, "Ungültige Katalog-ID.");
  const base = bases.get(id);
  const existing = () => db.prepare("SELECT revision, record FROM campaign_catalog WHERE campaign_id = ? AND kind = ? AND id = ?")
    .get(campaign.id, kind, id);
  if (!body) {
    const row = existing();
    if (row) return { id, revision: row.revision, record: JSON.parse(row.record) };
    requireValue(base, "Katalogdatensatz nicht gefunden.", 404);
    return baseEntry(root, sourceRoot, group, base, id);
  }
  requireValue(isRevision(body.revision) && typeof body.create === "boolean", "Ungültiger Speicherstand.");
  const name = recordName(body.record, id);
  const record = { ...body.record, id, name };
  return transaction(db, () => {
    const row = existing();
    if (body.create) requireValue(!base && !row, "Diese ID ist bereits vergeben. Öffne den vorhandenen Eintrag.", 409);
    else requireValue(base || row, "Katalogdatensatz nicht gefunden.", 404);
    requireValue((row?.revision ?? 0) === body.revision, "Dieser Datensatz wurde inzwischen bearbeitet. Lade ihn neu.", 409);
    const revision = body.revision + 1;
    db.prepare(`INSERT INTO campaign_catalog (campaign_id, kind, id, name, record, revision) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(campaign_id, kind, id) DO UPDATE SET name = excluded.name, record = excluded.record, revision = excluded.revision`)
      .run(campaign.id, kind, id, name, JSON.stringify(record), revision);
    return { id, revision, record };
  });
}
