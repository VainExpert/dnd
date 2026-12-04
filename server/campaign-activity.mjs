import { requireDm, requireValue } from "./campaign-errors.mjs";
import { transaction } from "./store.mjs";

const queries = {
  hp: "SELECT hp, temp_hp, revision FROM characters WHERE campaign_id = ? AND id = ?",
  resources: "SELECT state, revision FROM character_resources WHERE campaign_id = ? AND character_id = ?",
  item: `SELECT i.character_id, i.name, i.quantity, i.revision, e.equipped, e.attuned
    FROM campaign_inventory i LEFT JOIN campaign_equipment e ON e.item_id = i.id WHERE i.campaign_id = ? AND i.id = ?`,
  claim: "SELECT item_id, character_id, status FROM loot_claims WHERE campaign_id = ? AND id = ?",
  encounter: "SELECT state, revision FROM encounters WHERE campaign_id = ?",
  turn: "SELECT revision FROM encounter_turn_uses WHERE campaign_id = ?",
  map: "SELECT revision FROM maps WHERE campaign_id = ? AND id = ?"
};
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

function snapshot(db, campaignId, kind, id) {
  return db.prepare(queries[kind]).get(...(id == null ? [campaignId] : [campaignId, id])) ?? null;
}

export function watchActivity(db, campaignId, targets) {
  return targets.map(([kind, id = null, guard = false]) => ({
    kind, id, guard, before: snapshot(db, campaignId, kind, id)
  }));
}

export function recordActivity(db, campaignId, username, label, watched = []) {
  const changes = watched.map(row => ({ ...row, after: snapshot(db, campaignId, row.kind, row.id) }))
    .filter(row => row.guard || !same(row.before, row.after));
  if (watched.length && !changes.some(row => !row.guard)) return;
  db.prepare("INSERT INTO campaign_activity (campaign_id, username, label, changes, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(campaignId, username, label, changes.length ? JSON.stringify(changes) : null, new Date().toISOString());
}

// Combat-turn permissions also govern writes outside the encounter row.
export function markTurnUse(db, campaignId, characterId, mapId) {
  const row = db.prepare("SELECT state FROM encounters WHERE campaign_id = ?").get(campaignId);
  if (!row) return;
  const state = JSON.parse(row.state);
  if (!state.active || (mapId != null && state.mapId && state.mapId !== mapId)) return;
  if (characterId != null && !state.combatants.some(actor => actor.id === state.turnId && actor.characterId === characterId)) return;
  db.prepare(`INSERT INTO encounter_turn_uses VALUES (?, 1)
    ON CONFLICT(campaign_id) DO UPDATE SET revision = revision + 1`).run(campaignId);
}

function restore(db, campaignId, { kind, id, before, after }) {
  const revision = (after?.revision ?? 0) + 1;
  switch (kind) {
    case "hp":
      db.prepare("UPDATE characters SET hp = ?, temp_hp = ?, revision = ? WHERE campaign_id = ? AND id = ?")
        .run(before.hp, before.temp_hp, revision, campaignId, id);
      break;
    case "resources":
      db.prepare("UPDATE character_resources SET state = ?, revision = ? WHERE campaign_id = ? AND character_id = ?")
        .run(before?.state ?? "{}", revision, campaignId, id);
      break;
    case "encounter":
      db.prepare("UPDATE encounters SET state = ?, revision = ? WHERE campaign_id = ?").run(before.state, revision, campaignId);
      break;
    case "item":
      if (!before) {
        db.prepare("DELETE FROM campaign_inventory WHERE campaign_id = ? AND id = ?").run(campaignId, id);
        break;
      }
      db.prepare("UPDATE campaign_inventory SET character_id = ?, name = ?, quantity = ?, revision = ? WHERE campaign_id = ? AND id = ?")
        .run(before.character_id, before.name, before.quantity, revision, campaignId, id);
      if (before.equipped === null) db.prepare("DELETE FROM campaign_equipment WHERE item_id = ?").run(id);
      else db.prepare(`INSERT INTO campaign_equipment VALUES (?, ?, ?)
        ON CONFLICT(item_id) DO UPDATE SET equipped = excluded.equipped, attuned = excluded.attuned`)
        .run(id, before.equipped, before.attuned);
      break;
    case "claim":
      db.prepare("UPDATE loot_claims SET status = ? WHERE campaign_id = ? AND id = ?").run(before.status, campaignId, id);
      break;
  }
}

function conflict(db, campaignId, changes) {
  return changes.some(({kind, id, after}) => !same(snapshot(db, campaignId, kind, id), after) ||
    (kind === "claim" && db.prepare(`SELECT 1 FROM loot_claims WHERE campaign_id = ? AND item_id = ?
      AND character_id = ? AND status = 'pending' AND id != ?`).get(campaignId, after.item_id, after.character_id, id)));
}

export function campaignActivity(db, campaign, username, body) {
  requireDm(campaign);
  const campaignId = campaign.id;
  if (body) transaction(db, () => {
    requireValue(body.action === "undo" && Number.isSafeInteger(body.id), "Ungültige Verlaufsaktion.");
    const row = db.prepare("SELECT * FROM campaign_activity WHERE campaign_id = ? AND id = ?").get(campaignId, body.id);
    requireValue(row, "Aktion nicht gefunden.", 404);
    if (row.undone) return;
    requireValue(row.changes, "Diese Aktion kann nicht rückgängig gemacht werden.", 422);
    const changes = JSON.parse(row.changes);
    requireValue(!conflict(db, campaignId, changes), "Ein betroffener Wert oder der Zug wurde seitdem verwendet oder geändert.", 409);
    for (const change of changes) if (!change.guard) restore(db, campaignId, change);
    db.prepare("UPDATE campaign_activity SET undone = 1 WHERE id = ?").run(row.id);
    recordActivity(db, campaignId, username, `Rückgängig: ${row.label}`);
  });
  return db.prepare("SELECT id, username, label, changes, undone, created_at AS date FROM campaign_activity WHERE campaign_id = ? ORDER BY id DESC LIMIT 50")
    .all(campaignId).map(({changes, undone, ...row}) => {
      const blocked = Boolean(changes && !undone && conflict(db, campaignId, JSON.parse(changes)));
      return { ...row, undone: Boolean(undone), canUndo: Boolean(changes) && !undone && !blocked, blocked };
    });
}
