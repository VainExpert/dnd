import { randomInt, randomUUID } from "node:crypto";
import { rollDiceExpression } from "../lib.js";
import { sheetStartingResources } from "../character-sheet.js";
import { isInteger, isText, requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { optionalCatalog } from "./catalog.mjs";
import { readCharacter } from "./state.mjs";
import { safeId, transaction } from "./store.mjs";
import { resolveCharacterCheck } from "./character-checks.mjs";
import { markTurnUse, recordActivity, watchActivity } from "./campaign-activity.mjs";

const hitDieTypes = new Set(["d6", "d8", "d10", "d12"]);
const journalKinds = ["quest", "event", "note", "handout"];

export function readSheetDefinition(id, root) {
  return safeId.test(id) ? optionalCatalog(`pcs/${id}.json`, root) : null;
}

export function readResourceState(db, campaignId, id, raw) {
  const row = db.prepare("SELECT state, revision FROM character_resources WHERE campaign_id = ? AND character_id = ?").get(campaignId, id);
  const defaults = sheetStartingResources(raw);
  const saved = row ? JSON.parse(row.state) : {};
  return { ...defaults, ...saved, features: { ...defaults.features, ...saved.features }, revision: row?.revision ?? 0 };
}

export function writeResourceState(db, campaignId, id, { revision, ...state }) {
  db.prepare(`INSERT INTO character_resources VALUES (?, ?, ?, ?)
    ON CONFLICT(campaign_id, character_id) DO UPDATE SET state = excluded.state, revision = excluded.revision`)
    .run(campaignId, id, JSON.stringify(state), revision + 1);
  return revision + 1;
}

function limitCounters(input, validKey) {
  requireValue(input && typeof input === "object" && !Array.isArray(input), "Ungültige Ressourcenzähler.");
  const result = {};
  for (const [key, count] of Object.entries(input)) {
    requireValue(validKey(key) && count && isInteger(count.maximum, 0, 100) && isInteger(count.remaining, 0, count.maximum),
      "Verbleibende Ressourcen müssen zwischen null und dem Höchstwert liegen.");
    if (count.maximum > 0) result[key] = { maximum: count.maximum, remaining: count.remaining };
  }
  return result;
}

export function characterResources(db, campaign, username, id, root, body) {
  requireValue(readCharacter(db, campaign, id, username), "Charakter nicht gefunden.", 404);
  const raw = readSheetDefinition(id, root);
  if (!body) {
    const { slots, hitDice, revision } = readResourceState(db, campaign.id, id, raw);
    return { slots, hitDice, revision };
  }
  const slots = limitCounters(body.slots, key => /^[1-9]$/.test(key));
  const hitDice = limitCounters(body.hitDice, key => hitDieTypes.has(key));
  return transaction(db, () => {
    const current = readResourceState(db, campaign.id, id, raw);
    requireValue(body.revision === current.revision, "Die Charakterressourcen wurden geändert. Lade die Seite vor dem Speichern neu.", 409);
    return { slots, hitDice, revision: writeResourceState(db, campaign.id, id, { ...current, slots, hitDice }) };
  });
}

export function readInventory(db, campaign, username) {
  return db.prepare(`SELECT i.id, i.character_id AS characterId, i.name, i.quantity, i.revision,
    COALESCE(e.equipped, 0) AS equipped, COALESCE(e.attuned, 0) AS attuned
    FROM campaign_inventory i LEFT JOIN characters c ON c.campaign_id = i.campaign_id AND c.id = i.character_id
    LEFT JOIN campaign_equipment e ON e.item_id = i.id
    WHERE i.campaign_id = ? AND (i.character_id IS NULL OR ? = 'dm' OR c.owner = ?)
    ORDER BY i.name COLLATE NOCASE, i.id`).all(campaign.id, campaign.role, username)
    .map(item => ({ ...item, equipped: Boolean(item.equipped), attuned: Boolean(item.attuned) }));
}

function inventoryAccess(db, campaign, username, id) {
  if (id === null) return requireDm(campaign);
  requireValue(typeof id === "string" && readCharacter(db, campaign, id, username), "Charakter nicht gefunden.", 404);
}

export function transferInventory(db, campaign, username, item, characterId, quantity, claimId) {
  requireDm(campaign);
  inventoryAccess(db, campaign, username, characterId);
  requireValue(item.character_id !== characterId && isInteger(quantity, 1, item.quantity), "Wähle ein anderes Inventar und eine verfügbare Menge.");
  const destination = quantity === item.quantity ? item.id : randomUUID();
  const watched = watchActivity(db, campaign.id, [...new Set([item.id, destination])].map(id => ["item", id]));
  if (claimId) watched.push(...watchActivity(db, campaign.id, [["claim", claimId]]));
  if (destination === item.id) {
    db.prepare("UPDATE campaign_inventory SET character_id = ?, revision = revision + 1 WHERE id = ?").run(characterId, item.id);
    db.prepare("DELETE FROM campaign_equipment WHERE item_id = ?").run(item.id);
  } else {
    db.prepare("UPDATE campaign_inventory SET quantity = quantity - ?, revision = revision + 1 WHERE id = ?").run(quantity, item.id);
    db.prepare("INSERT INTO campaign_inventory (id, campaign_id, character_id, name, quantity) VALUES (?, ?, ?, ?, ?)")
      .run(destination, campaign.id, characterId, item.name, quantity);
  }
  if (claimId) db.prepare("UPDATE loot_claims SET status = 'approved' WHERE campaign_id = ? AND id = ?").run(campaign.id, claimId);
  recordActivity(db, campaign.id, username, `Beute übertragen: ${quantity} × ${item.name}`, watched);
}

export function changeInventory(db, campaign, username, body) {
  const { action, quantity } = body;
  const addItem = (character, name, amount) => db.prepare("INSERT INTO campaign_inventory (id, campaign_id, character_id, name, quantity) VALUES (?, ?, ?, ?, ?)")
    .run(randomUUID(), campaign.id, character, name, amount);
  transaction(db, () => {
    if (action === "add") {
      inventoryAccess(db, campaign, username, body.characterId);
      requireValue(isInteger(quantity, 1, 9999), "Ungültige Gegenstandsmenge.");
      addItem(body.characterId, textValue(body.name, "Der Gegenstandsname", 120), quantity);
      return;
    }
    requireValue(typeof body.id === "string", "Ungültige Gegenstands-ID.");
    const item = db.prepare("SELECT * FROM campaign_inventory WHERE campaign_id = ? AND id = ?").get(campaign.id, body.id);
    requireValue(item, "Gegenstand nicht gefunden.", 404);
    inventoryAccess(db, campaign, username, item.character_id);
    requireValue(item.revision === body.revision, "Das Inventar wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
    if (action === "remove") {
      db.prepare("DELETE FROM campaign_inventory WHERE id = ?").run(item.id);
      return;
    }
    requireValue(isInteger(quantity, 1, 9999), "Ungültige Gegenstandsmenge.");
    if (action === "update") {
      const { equipped = false, attuned = false } = body;
      requireValue(typeof equipped === "boolean" && typeof attuned === "boolean", "Ungültiger Ausrüstungsstatus.");
      db.prepare("UPDATE campaign_inventory SET name = ?, quantity = ?, revision = revision + 1 WHERE id = ?")
        .run(textValue(body.name, "Der Gegenstandsname", 120), quantity, item.id);
      if (item.character_id) {
        db.prepare(`INSERT INTO campaign_equipment VALUES (?, ?, ?)
          ON CONFLICT(item_id) DO UPDATE SET equipped = excluded.equipped, attuned = excluded.attuned`)
          .run(item.id, Number(equipped), Number(attuned));
      }
      return;
    }
    requireValue(action === "transfer", "Unbekannte Inventaraktion.");
    transferInventory(db, campaign, username, item, body.characterId, quantity);
  });
  return readInventory(db, campaign, username);
}

export function readJournal(db, campaign) {
  return db.prepare(`SELECT id, kind, title, body, date, status, published, revision FROM campaign_journal
    WHERE campaign_id = ? AND (published = 1 OR ? = 'dm') ORDER BY date DESC, rowid DESC`)
    .all(campaign.id, campaign.role).map(entry => ({ ...entry, published: Boolean(entry.published) }));
}

export function validDate(date) {
  if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const value = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(value.getTime()) && value.toISOString().slice(0, 10) === date;
}

export function changeJournal(db, campaign, body) {
  requireDm(campaign);
  const { action, id, kind, published } = body;
  transaction(db, () => {
    if (action !== "add") {
      requireValue(typeof id === "string", "Ungültige Eintrags-ID.");
      const current = db.prepare("SELECT revision FROM campaign_journal WHERE id = ? AND campaign_id = ?").get(id, campaign.id);
      requireValue(current, "Eintrag nicht gefunden.", 404);
      requireValue(current.revision === body.revision, "Das Tagebuch wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
    }
    if (action === "remove") {
      db.prepare("DELETE FROM campaign_journal WHERE id = ?").run(id);
      return;
    }
    requireValue(["add", "update"].includes(action) && journalKinds.includes(kind) && typeof published === "boolean", "Ungültige Aktion oder ungültiger Tagebucheintrag.");
    const date = body.date ?? "";
    requireValue((kind !== "event" && date === "") || validDate(date), "Kalendereinträge brauchen ein gültiges Datum.");
    const status = kind === "quest" ? body.status : "";
    requireValue(kind !== "quest" || ["open", "active", "done"].includes(status), "Ungültiger Auftragsstatus.");
    const fields = [kind, textValue(body.title, "Der Titel", 160), textValue(body.body, "Der Eintrag", 20000), date, status, Number(published)];
    if (action === "add") {
      db.prepare(`INSERT INTO campaign_journal (id, campaign_id, kind, title, body, date, status, published) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
        .run(randomUUID(), campaign.id, ...fields);
    } else {
      db.prepare(`UPDATE campaign_journal SET kind = ?, title = ?, body = ?, date = ?, status = ?, published = ?, revision = revision + 1 WHERE id = ?`)
        .run(...fields, id);
    }
  });
  return readJournal(db, campaign);
}

export function readRolls(db, campaign) {
  return db.prepare(`SELECT id, username, label, expression, total, breakdown, private, created_at AS createdAt FROM campaign_rolls
    WHERE campaign_id = ? AND (private = 0 OR ? = 'dm') ORDER BY id DESC LIMIT 100`).all(campaign.id, campaign.role)
    .map(roll => ({ ...roll, private: Boolean(roll.private), breakdown: JSON.parse(roll.breakdown) }));
}

export function addRoll(db, campaign, username, body, root) {
  requireValue(typeof body.private === "boolean", "Ungültiger Eintrag im Würfelprotokoll.");
  if (body.private) requireDm(campaign);
  const check = body.check ? resolveCharacterCheck(db, campaign, username, body.check, root) : null;
  const expression = check?.expression ?? textValue(body.expression, "Der Würfelausdruck", 120);
  const label = check?.label ?? body.label;
  requireValue(isText(label, check ? 240 : 120), "Ungültige Bezeichnung im Würfelprotokoll.");
  let roll;
  try {
    roll = rollDiceExpression(expression, { random: () => randomInt(0x100000000) / 0x100000000 });
  } catch {
    requireValue(false, "Ungültiger Würfelausdruck.");
  }
  requireValue(roll.breakdown.length && Number.isSafeInteger(roll.total), "Gib einen Würfelausdruck wie 1W20+5 ein.");
  if (check?.dc !== null && check?.dc !== undefined) {
    roll.breakdown.push(`SG ${check.dc} · ${roll.total >= check.dc ? "Erfolg" : "Fehlschlag"}`);
  }
  transaction(db, () => {
    saveRoll(db, campaign.id, username, label, expression, roll, body.private);
    markTurnUse(db, campaign.id, body.check?.characterId);
  });
  return readRolls(db, campaign);
}

export function saveRoll(db, campaignId, username, label, expression, roll, privateRoll, date = new Date().toISOString()) {
  const hidden = Number(privateRoll);
  db.prepare(`INSERT INTO campaign_rolls (campaign_id, username, label, expression, total, breakdown, private, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`).run(campaignId, username, label.trim(), expression, roll.total,
    JSON.stringify(roll.breakdown), hidden, date);
  db.prepare(`DELETE FROM campaign_rolls WHERE campaign_id = ? AND private = ? AND id < (
    SELECT id FROM campaign_rolls WHERE campaign_id = ? AND private = ? ORDER BY id DESC LIMIT 1 OFFSET 499)`)
    .run(campaignId, hidden, campaignId, hidden);
}
