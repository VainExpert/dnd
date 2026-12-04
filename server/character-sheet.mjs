import { randomInt, randomUUID } from "node:crypto";
import { applySheetAction, isSheetConsumable, sheetNoteLimit, sheetProgress, sheetStartingSupplies } from "../character-sheet.js";
import { normalizePc } from "../lib.js";
import { catalogReferences } from "./catalog.mjs";
import { readInventory, readResourceState, readSheetDefinition, writeResourceState } from "./campaign-data.mjs";
import { isInteger, isText, requireValue, textValue } from "./campaign-errors.mjs";
import { isRevision, readCharacter, updateCharacter } from "./state.mjs";
import { transaction } from "./store.mjs";
import { markTurnUse, recordActivity, watchActivity } from "./campaign-activity.mjs";

function snapshot(db, campaign, username, id, raw, lookup) {
  const hp = readCharacter(db, campaign, id, username);
  requireValue(hp, "Charakter nicht gefunden.", 404);
  const state = readResourceState(db, campaign.id, id, raw);
  const progress = sheetProgress(raw, state.progress, hp.hp);
  const owned = readInventory(db, campaign, username).filter(item => item.characterId === id);
  const consumables = [...owned.filter(item => isSheetConsumable(lookup(item.name))), ...(state.depleted ?? [])];
  const { slots, hitDice, features, revision } = state;
  const notes = db.prepare("SELECT text, revision FROM character_notes WHERE campaign_id = ? AND character_id = ?")
    .get(campaign.id, id) ?? { text: "", revision: 0 };
  const sheet = { hp, progress, resources: { slots, hitDice, features, revision }, className: normalizePc(raw ?? {}).class || "",
    consumables, notes, starting: state.suppliesImported ? [] : sheetStartingSupplies(raw, lookup) };
  return { sheet, state, owned };
}

function saveNotes(db, campaignId, id, body, previous) {
  requireValue(isRevision(body.notesRevision) && isText(body.text, sheetNoteLimit), "Ungültige Notizen.");
  requireValue(body.notesRevision === previous.revision, "Die Notizen wurden inzwischen geändert. Lade sie vor dem Speichern neu.", 409);
  const notes = { text: body.text.replace(/\r\n?/g, "\n"), revision: previous.revision + 1 };
  db.prepare(`INSERT INTO character_notes (campaign_id, character_id, text, revision) VALUES (?, ?, ?, ?)
    ON CONFLICT(campaign_id, character_id) DO UPDATE SET text = excluded.text, revision = excluded.revision`)
    .run(campaignId, id, notes.text, notes.revision);
  return notes;
}

function changeSupplies(db, campaignId, id, body, sheet, state, owned, lookup) {
  const add = (name, quantity, itemId = randomUUID(), revision = 0) => {
    db.prepare(`INSERT INTO campaign_inventory (id, campaign_id, character_id, name, quantity, revision)
      VALUES (?, ?, ?, ?, ?, ?)`).run(itemId, campaignId, id, name, quantity, revision);
  };
  if (body.action === "import-supplies") {
    requireValue(!state.suppliesImported && sheet.starting.length, "Keine Startvorräte zum Übernehmen.", 409);
    const alreadyOwned = new Set(owned.map(item => lookup(item.name)?.id));
    for (const entry of sheet.starting) if (!alreadyOwned.has(entry.id)) add(entry.name, entry.quantity);
    return { ...state, suppliesImported: true };
  }
  if (body.action === "add-supply") {
    const item = lookup(textValue(body.name, "Name", 120));
    requireValue(isSheetConsumable(item), "Wähle einen Verbrauchsgegenstand aus dem Katalog.");
    requireValue(isInteger(body.quantity, 1, 9999), "Ungültige Menge.");
    const existing = sheet.consumables.find(entry => lookup(entry.name)?.id === item.id);
    if (!existing) add(item.name, body.quantity);
    else if (!existing.quantity) add(existing.name, body.quantity, existing.id, existing.revision + 1);
    else {
      requireValue(existing.quantity + body.quantity <= 9999, "Die Menge ist zu groß.");
      db.prepare("UPDATE campaign_inventory SET quantity = quantity + ?, revision = revision + 1 WHERE id = ?").run(body.quantity, existing.id);
    }
    return { ...state, depleted: (state.depleted ?? []).filter(entry => entry.id !== existing?.id) };
  }
  const item = sheet.consumables.find(entry => entry.id === body.id);
  requireValue(item && item.revision === body.itemRevision, "Dieser Vorrat hat sich geändert. Lade den Charakterbogen neu.", 409);
  requireValue(body.delta === 1 || body.delta === -1, "Ungültige Menge.");
  const quantity = item.quantity + body.delta;
  requireValue(isInteger(quantity, 0, 9999), "Der Vorrat liegt außerhalb seines Bereichs.");
  let depleted = state.depleted ?? [];
  if (quantity === 0) {
    db.prepare("DELETE FROM campaign_inventory WHERE id = ?").run(item.id);
    depleted = [...depleted, { id: item.id, name: item.name, quantity: 0, revision: item.revision + 1 }];
  } else if (item.quantity === 0) {
    add(item.name, quantity, item.id, item.revision + 1);
    depleted = depleted.filter(entry => entry.id !== item.id);
  } else {
    db.prepare("UPDATE campaign_inventory SET quantity = ?, revision = revision + 1 WHERE id = ?").run(quantity, item.id);
  }
  return { ...state, depleted };
}

export function campaignCharacterSheet(db, campaign, username, id, root, body, { inTransaction = false } = {}) {
  const raw = readSheetDefinition(id, root);
  const lookup = catalogReferences("items", root);
  const current = () => snapshot(db, campaign, username, id, raw, lookup);
  if (!body) return current().sheet;
  function apply() {
    const { sheet, state, owned } = current();
    if (body.action === "notes") {
      const notes = saveNotes(db, campaign.id, id, body, sheet.notes);
      return { ...sheet, notes };
    }
    requireValue(body.hpRevision === sheet.hp.revision && body.resourceRevision === state.revision,
      "Der Charakterbogen hat sich geändert. Lade ihn vor dem Speichern neu.", 409);
    const hpChange = ["hp", "heal", "damage", "restore-hp", "hit-die"].includes(body.action);
    const watched = hpChange ? watchActivity(db, campaign.id, [
      ["hp", id], ...(body.action === "hit-die" ? [["resources", id]] : [])
    ]) : [];
    let message = "";
    if (["import-supplies", "add-supply", "supply"].includes(body.action)) {
      writeResourceState(db, campaign.id, id, { ...changeSupplies(db, campaign.id, id, body, sheet, state, owned, lookup), progress: sheet.progress });
    } else {
      const klass = body.action === "level-up" ? catalogReferences("classes", root)(sheet.className) : null;
      const result = applySheetAction(sheet, body, die => randomInt(1, die + 1), klass);
      requireValue(result.sheet, result.error);
      const { hp, progress, resources } = result.sheet;
      if (hp.hp !== sheet.hp.hp || hp.temp_hp !== sheet.hp.temp_hp) {
        requireValue(updateCharacter(db, campaign.id, id, hp), "Die Trefferpunkte haben sich geändert.", 409);
      }
      if (!state.progress || JSON.stringify(resources) !== JSON.stringify(sheet.resources) || progress !== sheet.progress) {
        writeResourceState(db, campaign.id, id, { ...state, ...resources, progress });
      }
      message = result.message;
    }
    if (watched.length) recordActivity(db, campaign.id, username, `Trefferpunkte geändert: ${sheet.hp.name}`, watched);
    markTurnUse(db, campaign.id, id);
    return { ...current().sheet, message };
  }
  return inTransaction ? apply() : transaction(db, apply);
}
