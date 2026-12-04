import { randomUUID } from "node:crypto";
import { recordActivity } from "./campaign-activity.mjs";
import { requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { encounterState, startEncounter, writeEncounter } from "./encounter.mjs";
import { readMap, updateMap, validateMapObjects } from "./state.mjs";
import { transaction } from "./store.mjs";

export function saveEncounter(db, campaignId, kind, name, state, map) {
  const { revision, ...rest } = state;
  const id = randomUUID();
  db.prepare("INSERT INTO saved_encounters VALUES (?, ?, ?, ?, ?, ?, ?)")
    .run(campaignId, id, kind, name, JSON.stringify(rest), map ? JSON.stringify(map.objects) : null, map?.revision ?? null);
  return id;
}

function listSaved(db, campaignId) {
  return db.prepare(`SELECT id, kind, name, state, map_revision AS savedMapRevision FROM saved_encounters WHERE campaign_id = ? ORDER BY rowid DESC`)
    .all(campaignId).map(({state, ...row}) => ({...row, mapId: JSON.parse(state).mapId ?? ""}));
}

export function savedEncounters(db, campaign, username, icons, body) {
  requireDm(campaign);
  if (body) transaction(db, () => {
    const current = encounterState(db, campaign.id);
    if (body.action === "delete") {
      requireValue(typeof body.id === "string", "Ungültige Begegnung.");
      db.prepare("DELETE FROM saved_encounters WHERE campaign_id = ? AND id = ?").run(campaign.id, body.id);
      return;
    }
    requireValue(current.revision === body.revision, "Die Begegnung hat sich geändert. Aktualisiere die Ansicht.", 409);
    if (["save", "pause"].includes(body.action)) {
      const pausing = body.action === "pause";
      requireValue(current.active === pausing && current.name && current.combatants.length,
        pausing ? "Es läuft gerade kein Kampf." : "Bereite zuerst eine Begegnung mit Teilnehmern vor.", 422);
      const map = current.mapId ? readMap(db, campaign.id, current.mapId) : null;
      const name = body.name ? textValue(body.name, "Der Name der Vorlage", 120) : current.name;
      saveEncounter(db, campaign.id, pausing ? "paused" : "preset", name, current, map);
      if (pausing) {
        writeEncounter(db, campaign.id, { ...current, active: false, turnId: null });
        recordActivity(db, campaign.id, username, `Begegnung pausiert: ${current.name}`);
      }
      return;
    }
    requireValue(body.action === "launch" && typeof body.id === "string", "Ungültige Begegnungsaktion.");
    requireValue(!current.active, "Pausiere oder beende den laufenden Kampf zuerst.", 422);
    const row = db.prepare("SELECT * FROM saved_encounters WHERE campaign_id = ? AND id = ?").get(campaign.id, body.id);
    requireValue(row, "Gespeicherte Begegnung nicht gefunden.", 404);
    const state = JSON.parse(row.state);
    const characters = new Set(db.prepare("SELECT id FROM characters WHERE campaign_id = ?").all(campaign.id).map(row => row.id));
    requireValue(state.combatants?.every(actor => !actor.characterId || characters.has(actor.characterId)) ?? row.kind === "layout",
      "Ein Charakter dieser Begegnung ist nicht mehr verfügbar.", 409);
    if (row.objects) {
      const map = readMap(db, campaign.id, state.mapId);
      requireValue(map, "Kampagnenkarte nicht gefunden.", 404);
      const needsConfirmation = row.kind === "paused" && row.map_revision !== map.revision;
      requireValue(body.mapRevision === map.revision && (!needsConfirmation || body.replaceChangedMap === true),
        "Die Karte wurde seit der Vorschau oder Pause geändert.", 409);
      const objects = validateMapObjects(JSON.parse(row.objects), map.id, icons, characters);
      requireValue(objects, "Die Vorlage enthält ungültige Kartenobjekte oder ein nicht verfügbares Symbol.", 422);
      if (JSON.stringify(objects) !== JSON.stringify(map.objects)) {
        requireValue(updateMap(db, campaign.id, map.id, map.revision, objects), "Die Kampagnenkarte wurde geändert.", 409);
        db.prepare("DELETE FROM map_moves WHERE campaign_id = ? AND map_id = ?").run(campaign.id, map.id);
      }
    }
    if (row.kind !== "layout") {
      if (row.kind === "preset") startEncounter(state);
      writeEncounter(db, campaign.id, { ...state, revision: current.revision });
      if (row.kind === "paused") db.prepare("DELETE FROM saved_encounters WHERE campaign_id = ? AND id = ?").run(campaign.id, row.id);
    }
    recordActivity(db, campaign.id, username, row.kind === "layout" ? `Kartenaufbau geladen: ${row.name}` : `Begegnung geladen: ${row.name}`);
  });
  const current = encounterState(db, campaign.id);
  const maps = db.prepare("SELECT id, revision FROM maps WHERE campaign_id = ?").all(campaign.id);
  return { entries: listSaved(db, campaign.id), maps, current: { name: current.name, active: current.active, revision: current.revision } };
}
