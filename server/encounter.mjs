import { randomInt, randomUUID } from "node:crypto";
import { isInteger, requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { initiativeForCharacter } from "./character-checks.mjs";
import { isHp, updateCharacter } from "./state.mjs";
import { transaction } from "./store.mjs";
import { markTurnUse, recordActivity, watchActivity } from "./campaign-activity.mjs";

export function encounterState(db, campaignId) {
  const row = db.prepare("SELECT state, revision FROM encounters WHERE campaign_id = ?").get(campaignId);
  return row ? { ...JSON.parse(row.state), revision: row.revision }
    : { name: "", mapId: "", active: false, round: 0, turnId: null, combatants: [], revision: 0 };
}

function sortedCombatants(combatants) {
  return combatants.slice().sort((a, b) => b.initiative - a.initiative);
}

export function writeEncounter(db, campaignId, { revision, ...state }) {
  db.prepare(`INSERT INTO encounters VALUES (?, ?, ?)
    ON CONFLICT(campaign_id) DO UPDATE SET state = excluded.state, revision = excluded.revision`)
    .run(campaignId, JSON.stringify(state), revision + 1);
}

export function startEncounter(state) {
  requireValue(!state.active && state.name && state.combatants.length, "Gib der Begegnung einen Namen und füge einen Kampfteilnehmer hinzu.", 422);
  state.active = true;
  state.round = 1;
  state.turnId = sortedCombatants(state.combatants)[0].id;
}

export function readEncounter(db, campaign, username) {
  const state = encounterState(db, campaign.id);
  const dm = campaign.role === "dm";
  const characters = new Map(db.prepare("SELECT id, name, owner, hp, temp_hp, revision FROM characters WHERE campaign_id = ?")
    .all(campaign.id).map(character => [character.id, character]));
  const combatants = sortedCombatants(state.combatants).filter(actor => dm || actor.visible).map(actor => {
    const character = characters.get(actor.characterId);
    if (dm || character?.owner === username) {
      return {
        ...actor,
        name: character?.name ?? actor.name,
        hp: character?.hp ?? actor.hp,
        temp_hp: character?.temp_hp ?? actor.temp_hp,
        hpRevision: character?.revision ?? null
      };
    }
    const { hp, temp_hp, characterId, ...visible } = actor;
    return { ...visible, name: character?.name ?? actor.name };
  });
  const turnId = combatants.some(actor => actor.id === state.turnId) ? state.turnId : null;
  const { revision, ...shared } = state;
  return { ...shared, ...(dm ? { revision } : {}), turnId, combatants };
}

function advanceTurn(state) {
  const order = sortedCombatants(state.combatants);
  const current = order.findIndex(actor => actor.id === state.turnId);
  const next = (current + 1) % order.length;
  for (const actor of state.combatants) {
    actor.effects = actor.effects.filter(effect => {
      if ((effect.unit === "turn" && actor.id === state.turnId) || (effect.unit === "round" && next === 0)) {
        effect.remaining--;
        return effect.remaining > 0;
      }
      return true;
    });
  }
  if (next === 0) state.round++;
  state.turnId = order[next].id;
}

function addCombatant(db, campaignId, state, body) {
  requireValue(state.combatants.length < 60 && isInteger(body.initiative, -100, 100), "Die Initiative ist ungültig oder die Teilnehmerliste ist voll.");
  let name;
  let characterId = null;
  let hp = 0;
  if (body.characterId) {
    requireValue(typeof body.characterId === "string", "Ungültiger Charakter.");
    const character = db.prepare("SELECT id, name FROM characters WHERE campaign_id = ? AND id = ?").get(campaignId, body.characterId);
    requireValue(character && !state.combatants.some(actor => actor.characterId === character.id), "Der Charakter ist nicht verfügbar oder nimmt bereits am Kampf teil.");
    characterId = character.id;
    name = character.name;
  } else {
    name = textValue(body.name, "Der Name des Kampfteilnehmers", 100);
    requireValue(isHp(body.hp), "Ungültige Trefferpunkte.");
    hp = body.hp;
  }
  state.combatants.push({
    id: randomUUID(), characterId, name, initiative: body.initiative, hp, temp_hp: 0,
    visible: Boolean(characterId) || body.visible === true, effects: []
  });
}

function changeCombatant(db, campaignId, state, body, root) {
  const actor = state.combatants.find(row => row.id === body.id);
  requireValue(actor, "Kampfteilnehmer nicht gefunden.", 404);
  switch (body.action) {
    case "remove":
      requireValue(!state.active || state.turnId !== actor.id, "Wechsle zum nächsten Zug oder beende den Kampf, bevor du den Teilnehmer entfernst.", 422);
      state.combatants = state.combatants.filter(row => row !== actor);
      return;
    case "initiative":
      requireValue(isInteger(body.initiative, -100, 100), "Ungültige Initiative.");
      actor.initiative = body.initiative;
      return;
    case "roll-initiative": {
      const bonus = body.bonus ?? (actor.characterId ? initiativeForCharacter(db, campaignId, actor.characterId, root) : null);
      requireValue(isInteger(bonus, -50, 50), "Für diesen Teilnehmer ist kein Initiativebonus hinterlegt. Gib ihn von Hand ein.", 422);
      actor.initiative = randomInt(1, 21) + bonus;
      return;
    }
    case "visibility":
      requireValue(typeof body.visible === "boolean", "Ungültige Sichtbarkeit des Kampfteilnehmers.");
      actor.visible = body.visible;
      return;
    case "damage":
    case "hp": {
      let hp = body.hp;
      let temp_hp = body.temp_hp;
      if (body.action === "damage") {
        requireValue(isInteger(body.amount, 1, 9999), "Ungültiger Schadenswert.");
        const current = actor.characterId ? db.prepare("SELECT hp, temp_hp FROM characters WHERE campaign_id = ? AND id = ?")
          .get(campaignId, actor.characterId) : actor;
        hp = Math.max(0, current.hp - Math.max(0, body.amount - current.temp_hp));
        temp_hp = Math.max(0, current.temp_hp - body.amount);
      }
      requireValue(isHp(hp) && isHp(temp_hp), "Ungültige Trefferpunkte.");
      if (actor.characterId) {
        requireValue(Number.isSafeInteger(body.hpRevision) && body.hpRevision >= 0, "Ungültiger Versionsstand des Charakters.");
        const updated = updateCharacter(db, campaignId, actor.characterId, { hp, temp_hp, revision: body.hpRevision });
        requireValue(updated, "Die Trefferpunkte des Charakters wurden geändert. Lade die Seite vor dem Speichern neu.", 409);
      } else {
        actor.hp = hp;
        actor.temp_hp = temp_hp;
      }
      return;
    }
    case "effect": {
      const { unit, remaining, concentration } = body;
      requireValue(["manual", "turn", "round"].includes(unit) && actor.effects.length < 32, "Der Effekt ist ungültig oder die Höchstzahl der Effekte ist erreicht.");
      requireValue(unit === "manual" || isInteger(remaining, 1, 100), "Ungültige Effektdauer.");
      const label = textValue(body.label, "Die Effektbezeichnung", 100);
      if (concentration === true) actor.effects = actor.effects.filter(effect => !effect.concentration);
      actor.effects.push({ id: randomUUID(), label, unit, remaining: unit === "manual" ? null : remaining, concentration: concentration === true });
      return;
    }
    case "remove-effect":
      actor.effects = actor.effects.filter(effect => effect.id !== body.effectId);
      return;
    default:
      requireValue(false, "Unbekannte Begegnungsaktion.");
  }
}

export function changeEncounter(db, campaign, username, body, root) {
  requireDm(campaign);
  return transaction(db, () => {
    const { revision, ...state } = encounterState(db, campaign.id);
    requireValue(body.revision === revision, "Die Begegnung wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
    const hp = ["damage", "hp"].includes(body.action);
    const characterId = hp ? state.combatants.find(actor => actor.id === body.id)?.characterId : null;
    const watched = watchActivity(db, campaign.id, body.action === "next"
      ? [["encounter"], ["turn", null, true], ...(state.mapId ? [["map", state.mapId, true]] : [])]
      : hp ? [characterId ? ["hp", characterId] : ["encounter"]] : []);
    switch (body.action) {
      case "setup":
        state.name = textValue(body.name, "Der Name der Begegnung", 120);
        requireValue(typeof body.mapId === "string" && (!body.mapId || db.prepare("SELECT 1 FROM maps WHERE campaign_id = ? AND id = ?")
          .get(campaign.id, body.mapId)), "Ungültige Kampagnenkarte.");
        state.mapId = body.mapId;
        break;
      case "start":
        startEncounter(state);
        break;
      case "next":
        requireValue(state.active, "Starte zuerst den Kampf.", 422);
        advanceTurn(state);
        break;
      case "finish":
        state.active = false;
        state.turnId = null;
        break;
      case "reset":
        requireValue(!state.active, "Beende den Kampf, bevor du die Teilnehmerliste leerst.", 422);
        Object.assign(state, { combatants: [], round: 0, turnId: null, name: "", mapId: "" });
        break;
      case "add":
        addCombatant(db, campaign.id, state, body);
        break;
      default:
        changeCombatant(db, campaign.id, state, body, root);
    }
    if (characterId) markTurnUse(db, campaign.id, characterId);
    else writeEncounter(db, campaign.id, { ...state, revision });
    if (watched.length) recordActivity(db, campaign.id, username, hp ? "Trefferpunkte im Kampf geändert" : "Nächster Kampfzug", watched);
    return readEncounter(db, campaign, username);
  });
}
