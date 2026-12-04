import { activeFog, coveredByFog, visibleMapObject } from "../campaign-map.js";
import { isNumber, requireDm, requireValue } from "./campaign-errors.mjs";
import { encounterState } from "./encounter.mjs";
import { isRevision, readMap, updateMap, validateMapObjects } from "./state.mjs";
import { transaction } from "./store.mjs";
import { markTurnUse } from "./campaign-activity.mjs";

function movements(db, campaignId, mapId) {
  return db.prepare("SELECT * FROM map_moves WHERE campaign_id = ? AND map_id = ? ORDER BY id DESC").all(campaignId, mapId);
}

function undoableMove(db, campaignId, map) {
  const objects = new Map(map.objects.map(object => [object.id, object]));
  return movements(db, campaignId, map.id).find(move => {
    const object = objects.get(move.object_id);
    return object?.x === move.to_x && object.y === move.to_y;
  });
}

function controlledCharacters(db, campaignId, mapId, username) {
  const owned = new Set(db.prepare("SELECT id FROM characters WHERE campaign_id = ? AND owner = ?")
    .all(campaignId, username).map(character => character.id));
  const encounter = encounterState(db, campaignId);
  if (!encounter.active || (encounter.mapId && encounter.mapId !== mapId)) return owned;
  const activeCharacter = encounter.combatants.find(actor => actor.id === encounter.turnId)?.characterId;
  return owned.has(activeCharacter) ? new Set([activeCharacter]) : new Set();
}

export function projectMap(db, campaign, id, username) {
  const map = readMap(db, campaign.id, id);
  requireValue(map, "Karte nicht gefunden.", 404);
  if (campaign.role === "dm") return { ...map, canUndo: Boolean(undoableMove(db, campaign.id, map)) };
  const fog = activeFog(map.objects);
  const owned = controlledCharacters(db, campaign.id, id, username);
  return {
    id: map.id, name: map.name,
    ...(map.assetLabels ? { assetLabels: map.assetLabels } : {}),
    objects: map.objects.filter(object => visibleMapObject(object, fog)).map(({ notes, characterId, ...object }) => {
      if (object.type === "fog") {
        const { id, type, x, y, fogWidth, fogHeight } = object;
        return { id, type, x, y, fogWidth, fogHeight, visibleToPlayers: true, layer: "player" };
      }
      return { ...object, canMove: !object.locked && owned.has(characterId) };
    })
  };
}

function recordMove(db, campaignId, mapId, before, after) {
  db.prepare("INSERT INTO map_moves (campaign_id, map_id, object_id, from_x, from_y, to_x, to_y) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(campaignId, mapId, before.id, before.x, before.y, after.x, after.y);
}

function saveMap(db, campaignId, map, objects, record = true) {
  const result = updateMap(db, campaignId, map.id, map.revision, objects);
  requireValue(result, "Die Karte wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
  if (record) {
    const previous = new Map(map.objects.map(object => [object.id, object]));
    for (const object of objects) {
      const before = previous.get(object.id);
      if (before && (before.x !== object.x || before.y !== object.y)) recordMove(db, campaignId, map.id, before, object);
    }
    db.prepare(`DELETE FROM map_moves WHERE campaign_id = ? AND map_id = ? AND id < (
      SELECT id FROM map_moves WHERE campaign_id = ? AND map_id = ? ORDER BY id DESC LIMIT 1 OFFSET 99)`)
      .run(campaignId, map.id, campaignId, map.id);
  }
  return result;
}

export function changeMap(db, campaign, id, username, method, body, icons) {
  return transaction(db, () => {
    const map = readMap(db, campaign.id, id);
    requireValue(map, "Karte nicht gefunden.", 404);
    if (method === "PUT" || body.action === "undo") {
      requireDm(campaign);
      requireValue(isRevision(body.revision) && body.revision === map.revision, "Die Karte wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
      if (method === "PUT") {
        const characters = new Set(db.prepare("SELECT id FROM characters WHERE campaign_id = ?").all(campaign.id).map(row => row.id));
        const objects = validateMapObjects(body.objects, id, icons, characters);
        requireValue(objects, "Ungültige Kartenobjekte.");
        if (JSON.stringify(objects) !== JSON.stringify(map.objects)) markTurnUse(db, campaign.id, undefined, id);
        return saveMap(db, campaign.id, map, objects);
      }
      const move = undoableMove(db, campaign.id, map);
      requireValue(move, "Es gibt keine Bewegung zum Rückgängigmachen.", 422);
      const objects = map.objects.map(object => object.id === move.object_id
        ? { ...object, x: move.from_x, y: move.from_y, updatedAt: new Date().toISOString() } : object);
      const result = saveMap(db, campaign.id, map, objects, false);
      markTurnUse(db, campaign.id, undefined, id);
      db.prepare("DELETE FROM map_moves WHERE id = ?").run(move.id);
      return { ...result, objects, canUndo: Boolean(undoableMove(db, campaign.id, { ...map, objects })) };
    }
    const { x, y, fromX, fromY } = body;
    requireValue(body.action === "move" && [x, y, fromX, fromY].every(value => isNumber(value, 0, 1)), "Ungültige Bewegung.");
    const object = map.objects.find(candidate => candidate.id === body.id);
    const fog = activeFog(map.objects);
    const owned = controlledCharacters(db, campaign.id, id, username);
    const playerAllowed = object && visibleMapObject(object, fog) && owned.has(object.characterId) && !coveredByFog(x, y, fog);
    requireValue(object && !object.locked && (campaign.role === "dm" || playerAllowed), "Du kannst die Figur gerade nicht dorthin bewegen.", 403);
    requireValue(object.x === fromX && object.y === fromY, "Die Figur wurde inzwischen bewegt. Versuche es erneut.", 409);
    if (object.x !== x || object.y !== y) {
      const objects = map.objects.map(candidate => candidate === object ? { ...object, x, y, updatedAt: new Date().toISOString() } : candidate);
      saveMap(db, campaign.id, map, objects);
      markTurnUse(db, campaign.id, object.characterId, id);
    }
    return { ok: true };
  });
}
