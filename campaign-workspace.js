import { campaignEndpoint, campaignError, campaignRequest } from "./campaign-client.js";
import { escapeHtml, renderRichText } from "./lib.js";
import { renderActivity, renderLegacyImport, renderPartyTools, renderRequests, renderSavedEncounters, renderSessions, submitCampaignTool } from "./campaign-tools.js";

const query = new URLSearchParams(location.search);
const campaignId = query.get("campaign");
const panel = document.getElementById("campaignPanel");
const nav = document.getElementById("campaignNav");
const status = document.getElementById("campaignStatus");
const output = document.getElementById("inviteOutput");
const routes = { combat: "encounter", supplies: "inventory", journal: "journal", dice: "rolls", manage: "manage",
  encounters: "saved-encounters", activity: "activity", sessions: "sessions" };
const dmTabs = new Set(["manage", "encounters", "activity"]);
const toolState = {};
const journalTypes = { quest: "Quest", event: "Kalendertermin", note: "Sitzungsnotiz", handout: "Handout" };
const questStates = { open: "Offen", active: "Aktiv", done: "Abgeschlossen" };
const hitDice = ["d6", "d8", "d10", "d12"];

let details;
let tab = Object.hasOwn(routes, query.get("tab")) ? query.get("tab") : "combat";
let selectedCharacter = query.get("character");
let selectedCheck = "";
let journalFilter = "";
let editedEntry = null;
let data;
let signature;
let generation = 0;
let busy = false;
let reads = 0;
let currentUserAllowed = true;

const isDm = () => details?.role === "dm";
const label = escapeHtml;
const api = (resource, id, options) => campaignRequest(campaignEndpoint(campaignId, resource, id), options);
const clickButton = (action, text) => `<button class="select" type="button" data-click="${action}">${text}</button>`;
const submitButton = text => `<button class="select" type="submit">${text}</button>`;
const itemOptions = (items, selected) => items.map(item =>
  `<option value="${label(item.id)}"${item.id === selected ? " selected" : ""}>${label(item.name)}</option>`).join("");
const options = (values, selected) => itemOptions(Object.entries(values).map(([id, name]) => ({ id, name })), selected);
const link = (path, values, text) => `<a href="${path}?${label(new URLSearchParams(values).toString())}">${label(text)}</a>`;
const bodyFrom = form => Object.fromEntries(new FormData(form));

function syncUrl() {
  query.set("tab", tab);
  if (selectedCharacter) query.set("character", selectedCharacter);
  else query.delete("character");
  history.replaceState(null, "", `?${query}`);
}

function mapLink(maps, mapId) {
  const map = maps.find(entry => entry.id === mapId);
  return map ? link("../werkzeuge/vtt-map.html", { campaign: campaignId, map: map.id }, map.name) : "";
}

function section(title, content) {
  return `<section class="mini-box"><h2>${title}</h2>${content}</section>`;
}

function boundedNumber(name, value, min, max, caption) {
  return `<label>${caption}<input class="select" name="${name}" type="number" value="${value}" min="${min}" max="${max}" required></label>`;
}

function renderEffects(actor) {
  return actor.effects.map(effect => {
    const duration = effect.unit === "manual" ? "" : ` · ${effect.remaining} ${effect.unit === "turn" ? "Zug/Züge" : "Runde(n)"}`;
    const summary = `${label(effect.label)}${effect.concentration ? " · Konzentration" : ""}${duration}`;
    return `<li>${summary}${isDm() ? ` <button type="button" class="select" data-click="remove-effect" data-effect="${label(effect.id)}">Effekt beenden</button>` : ""}</li>`;
  }).join("");
}

function actorEditor(actor) {
  return `<details><summary>${label(actor.name)} bearbeiten</summary>
    <div class="campaign-actions">${clickButton("visibility", actor.visible ? "Verbergen" : "Zeigen")}${clickButton("remove", "Aus Kampf entfernen")}</div>
    <form class="campaign-form" data-action="initiative">${boundedNumber("initiative", actor.initiative, -100, 100, "Initiative")}${submitButton("Initiative speichern")}</form>
    <form class="campaign-form" data-action="roll-initiative">${actor.characterId
      ? '<label>Initiativebonus<input class="select" name="bonus" type="number" min="-50" max="50" placeholder="Auto"></label>'
      : boundedNumber("bonus", 0, -50, 50, "Initiativebonus")}${submitButton("Initiative würfeln")}</form>
    <form class="campaign-form" data-action="hp">${boundedNumber("hp", actor.hp, 0, 9999, "Aktuelle TP")}${boundedNumber("temp_hp", actor.temp_hp, 0, 9999, "Temporäre TP")}${submitButton("TP speichern")}</form>
    <form class="campaign-form" data-action="damage">${boundedNumber("amount", 1, 1, 9999, "Schaden")}${submitButton("Schaden anwenden")}</form>
    <form class="campaign-form" data-action="effect">
      <label>Zustand oder Effekt<input class="select" name="label" maxlength="100" required></label>
      <label>Endet<select class="select" name="unit"><option value="manual">Manuell</option><option value="turn">Nach eigenen Zügen</option><option value="round">Am Rundenende</option></select></label>
      ${boundedNumber("remaining", 1, 1, 100, "Anzahl Züge oder Runden")}
      <label class="campaign-check"><input name="concentration" type="checkbox">Konzentration</label>${submitButton("Effekt hinzufügen")}
    </form></details>`;
}

function renderCombat(state) {
  const title = state.name ? label(state.name) : "Kampfbegegnung";
  const active = state.combatants.find(actor => actor.id === state.turnId);
  const turn = state.active ? `<p>Runde ${state.round} · ${active ? `${label(active.name)} ist am Zug` : "Verborgener Zug"}</p>` : "<p>Kampf ist nicht aktiv.</p>";
  const rows = state.combatants.map(actor => `<li data-actor="${label(actor.id)}" class="campaign-row${actor.id === state.turnId ? " campaign-turn" : ""}">
    <div><strong>${label(actor.name)}</strong>${!actor.visible ? ' <span class="muted">Verborgen</span>' : ""}
    ${actor.effects.length ? `<ul>${renderEffects(actor)}</ul>` : ""}</div>
    <span>Initiative ${actor.initiative}${actor.hp === undefined ? "" : ` · ${actor.hp} TP${actor.temp_hp ? ` + ${actor.temp_hp} temporär` : ""}`}</span>
    ${isDm() ? actorEditor(actor) : ""}</li>`).join("");
  const commands = !isDm() ? "" : `<div class="campaign-actions">${state.active
    ? clickButton("next", "Nächster Zug") + clickButton("finish", "Kampf beenden")
    : clickButton("start", "Kampf starten") + clickButton("reset", "Begegnung zurücksetzen")}</div>`;
  const setup = !isDm() ? "" : section("Begegnung vorbereiten", `
    <form class="campaign-form" data-action="setup">
      <label>Name<input class="select" name="name" value="${label(state.name)}" maxlength="120" required></label>
      <label>Kampfkarte<select class="select" name="mapId"><option value="">Keine Karte</option>${itemOptions(details.maps, state.mapId)}</select></label>${submitButton("Begegnung speichern")}
    </form>
    ${details.characters.some(character => !state.combatants.some(actor => actor.characterId === character.id)) ? `
      <form class="campaign-form" data-action="add-character"><label>Charakter<select class="select" name="characterId">
        ${itemOptions(details.characters.filter(character => !state.combatants.some(actor => actor.characterId === character.id)))}</select></label>
        ${boundedNumber("initiative", 0, -100, 100, "Initiative")}${submitButton("Charakter hinzufügen")}</form>` : ""}
    <form class="campaign-form" data-action="add-other">
      <label>NSC oder Gegner<input class="select" name="name" maxlength="100" required></label>
      ${boundedNumber("initiative", 0, -100, 100, "Initiative")}${boundedNumber("hp", 1, 0, 9999, "Trefferpunkte")}
      <label class="campaign-check"><input type="checkbox" name="visible">Für Spieler sichtbar</label>${submitButton("Kämpfer hinzufügen")}
    </form>`);
  return section(title, `${turn}<p>${mapLink(details.maps, state.mapId)}</p>${commands}${rows ? `<ol class="campaign-list">${rows}</ol>` : "<p>Keine sichtbaren Kämpfer.</p>"}`) + setup;
}

function combatMutation(action, values, target) {
  const actor = data.combatants.find(entry => entry.id === target.closest("[data-actor]")?.dataset.actor);
  const body = { action, revision: data.revision };
  if (actor) body.id = actor.id;
  switch (action) {
    case "setup": return { ...body, name: values.name, mapId: values.mapId };
    case "add-character": return { ...body, action: "add", characterId: values.characterId, initiative: Number(values.initiative) };
    case "add-other": return { ...body, action: "add", name: values.name, initiative: Number(values.initiative), hp: Number(values.hp), visible: values.visible === "on" };
    case "initiative": return { ...body, initiative: Number(values.initiative) };
    case "roll-initiative": return { ...body, bonus: values.bonus === "" ? null : Number(values.bonus) };
    case "hp": return { ...body, hp: Number(values.hp), temp_hp: Number(values.temp_hp), hpRevision: actor.hpRevision };
    case "damage": return { ...body, amount: Number(values.amount), hpRevision: actor.hpRevision };
    case "visibility": return { ...body, visible: !actor.visible };
    case "effect": return { ...body, label: values.label, unit: values.unit, remaining: Number(values.remaining), concentration: values.concentration === "on" };
    case "remove-effect": return { ...body, effectId: target.dataset.effect };
    default: return body;
  }
}

function renderCounters(resources) {
  if (!resources) return "";
  function group(title, prefix, keys, values, format) {
    return `<h3>${title}</h3><div class="campaign-counters">${keys.map(key => {
      const { maximum = 0, remaining = 0 } = values[key] || {};
      return `<div><strong>${format(key)}</strong><br>
        ${boundedNumber(`${prefix}-${key}-remaining`, remaining, 0, 100, "Verfügbar")}
        ${boundedNumber(`${prefix}-${key}-maximum`, maximum, 0, 100, "Gesamt")}</div>`;
    }).join("")}</div>`;
  }
  return section("Ressourcen", `<form class="campaign-form" data-action="resources">
    ${group("Zauberplätze", "slots", [1, 2, 3, 4, 5, 6, 7, 8, 9], resources.slots, key => `Grad ${key}`)}
    ${group("Trefferwürfel", "hitDice", hitDice, resources.hitDice, key => `W${key.slice(1)}`)}
    ${submitButton("Ressourcen speichern")}</form>`);
}

function inventorySection(title, items, owner) {
  const canEdit = Boolean(owner) || isDm();
  const rows = items.map(item => {
    const destinations = [...(owner ? [{ id: "", name: "Gruppenvorrat" }] : []), ...details.characters.filter(character => character.id !== owner)];
    const editor = !canEdit ? "" : `<details><summary>${label(item.name)} bearbeiten</summary>
      <form class="campaign-form" data-action="update">
        <label>Gegenstand<input class="select" name="name" value="${label(item.name)}" maxlength="120" required></label>
        ${owner ? `<label class="campaign-check"><input type="checkbox" name="equipped"${item.equipped ? " checked" : ""}>Ausgerüstet</label>
        <label class="campaign-check"><input type="checkbox" name="attuned"${item.attuned ? " checked" : ""}>Gebunden</label>` : ""}
        ${boundedNumber("quantity", item.quantity, 1, 9999, "Anzahl")}${submitButton("Speichern")}${clickButton("remove", "Entfernen")}
      </form>
      ${isDm() && destinations.length ? `<form class="campaign-form" data-action="transfer">
        <label>Ziel<select class="select" name="characterId">${itemOptions(destinations)}</select></label>
        ${boundedNumber("quantity", item.quantity, 1, item.quantity, "Übertragen")}${submitButton("Gegenstände übertragen")}
      </form>` : ""}</details>`;
    return `<li class="campaign-row" data-item="${label(item.id)}"><strong>${label(item.name)}</strong><span>× ${item.quantity}${item.equipped ? " · Ausgerüstet" : ""}${item.attuned ? " · Gebunden" : ""}</span>${editor}</li>`;
  }).join("");
  return section(title, `
    ${canEdit ? `<form class="campaign-form" data-action="add" data-owner="${label(owner || "")}">
      <label>Gegenstand<input class="select" name="name" maxlength="120" required></label>
      ${boundedNumber("quantity", 1, 1, 9999, "Anzahl")}${submitButton("Gegenstand hinzufügen")}
    </form>` : ""}
    ${rows ? `<ul class="campaign-list">${rows}</ul>` : "<p>Keine Gegenstände eingetragen.</p>"}`);
}

function renderSupplies({ items, resources }) {
  const character = details.characters.find(row => row.id === selectedCharacter);
  const picker = details.characters.length ? `<label>Charakter <select class="select" id="supplyCharacter">
    ${itemOptions(details.characters, selectedCharacter)}</select></label>` : "";
  return `${picker}${renderCounters(resources)}
    ${character ? inventorySection(`Inventar von ${label(character.name)}`, items.filter(item => item.characterId === character.id), character.id) : ""}
    ${inventorySection("Gruppenvorrat", items.filter(item => item.characterId === null), null)}`;
}

function inventoryMutation(action, values, target) {
  const item = data.items.find(entry => entry.id === target.closest("[data-item]")?.dataset.item);
  if (action === "add") return { action, characterId: target.dataset.owner || null, name: values.name, quantity: Number(values.quantity) };
  const base = { action, id: item.id, revision: item.revision };
  if (action === "update") return { ...base, name: values.name, quantity: Number(values.quantity),
    equipped: values.equipped === "on", attuned: values.attuned === "on" };
  if (action === "transfer") return { ...base, characterId: values.characterId || null, quantity: Number(values.quantity) };
  return base;
}

function resourceMutation(values) {
  const counters = (prefix, keys) => Object.fromEntries(keys.map(key => [key, {
    maximum: Number(values[`${prefix}-${key}-maximum`]), remaining: Number(values[`${prefix}-${key}-remaining`])
  }]));
  return { revision: data.resources.revision, slots: counters("slots", [1, 2, 3, 4, 5, 6, 7, 8, 9]), hitDice: counters("hitDice", hitDice) };
}

function journalEditor(entry) {
  return `<form class="campaign-form" data-action="${entry ? "update" : "add"}">
    <label>Eintragstyp<select class="select" name="kind">${options(journalTypes, entry?.kind)}</select></label>
    <label>Titel<input name="title" class="select" maxlength="160" value="${label(entry?.title || "")}" required></label>
    <label>Datum<input name="date" class="select" type="date" value="${label(entry?.date || "")}"></label>
    <label data-journal-quest>Queststatus<select class="select" name="status">${options(questStates, entry?.status)}</select></label>
    <label class="campaign-wide">Text (Markdown)<textarea name="body" class="select" maxlength="20000" required>${label(entry?.body || "")}</textarea></label>
    <label class="campaign-check"><input name="published" type="checkbox"${entry?.published ? " checked" : ""}>Für Spieler veröffentlichen</label>
    ${submitButton(entry ? "Änderungen speichern" : "Eintrag anlegen")}${entry ? clickButton("cancel-edit", "Bearbeiten abbrechen") : ""}
  </form>`;
}

function renderJournal(entries) {
  const filtered = journalFilter ? entries.filter(entry => entry.kind === journalFilter) : entries;
  const sorted = journalFilter === "event" ? filtered.slice().sort((a, b) => a.date.localeCompare(b.date)) : filtered;
  const cards = sorted.map(entry => `<article class="mini-box" data-entry="${label(entry.id)}">
    <h3>${label(entry.title)}</h3><p class="muted">${journalTypes[entry.kind]}${entry.date ? ` · ${label(entry.date)}` : ""}
    ${entry.kind === "quest" ? ` · ${questStates[entry.status]}` : ""}${entry.published ? "" : " · Entwurf"}</p>
    <div>${renderRichText(entry.body)}</div>
    ${isDm() ? `<div class="campaign-actions">${clickButton("edit", "Bearbeiten")}${clickButton(entry.published ? "hide" : "publish", entry.published ? "Veröffentlichung zurücknehmen" : "Veröffentlichen")}${clickButton("remove", "Entfernen")}</div>` : ""}
    </article>`).join("");
  const editing = entries.find(entry => entry.id === editedEntry);
  return `<label>Einträge anzeigen <select class="select" id="journalFilter">${options({ "": "Alle Einträge", ...journalTypes }, journalFilter)}</select></label>
    ${isDm() ? section(editing ? "Eintrag bearbeiten" : "Neuer Eintrag", journalEditor(editing)) : ""}
    ${cards || "<p>Keine Einträge.</p>"}`;
}

function journalMutation(action, values, target) {
  const entry = data.find(row => row.id === (target.closest("[data-entry]")?.dataset.entry || editedEntry));
  if (action === "remove") return { action, id: entry.id, revision: entry.revision };
  if (action === "publish" || action === "hide") return { ...entry, action: "update", published: action === "publish" };
  return { ...values, action, id: entry?.id, revision: entry?.revision, published: values.published === "on" };
}

function renderCheckFields() {
  const option = data.rules?.checks.find(check => check.id === selectedCheck);
  if (!option) return "";
  const modes = `<label>Wurf<select class="select" name="mode"><option value="normal">Normal</option><option value="advantage">Vorteil</option><option value="disadvantage">Nachteil</option></select></label>`;
  const hide = isDm() ? '<label class="campaign-check"><input type="checkbox" name="private">Nur für die Spielleitung</label>' : "";
  if (option.kind === "dc") {
    const abilities = { str: "Stärke", dex: "Geschicklichkeit", con: "Konstitution", int: "Intelligenz", wis: "Weisheit", cha: "Charisma" };
    const ability = abilities[option.ability];
    const caption = option.test === "check" ? option.skill?.replaceAll("-", " ") || "Attributsprobe" : "Rettungswurf";
    return `<span>${ability ? `${label(ability)} · ` : ""}${label(caption)} · SG ${option.dc}</span>
      ${ability || option.skill ? "" : `<label>Attribut<select class="select" name="ability" required><option value="">Attribut wählen</option>${options(abilities)}</select></label>`}
      <label>Zielcharakter<select class="select" name="targetId" required><option value="">Ziel wählen</option>${itemOptions(details.characters)}</select></label>
      ${modes}${hide}${submitButton(option.test === "check" ? "Probe gegen SG würfeln" : "Rettungswurf gegen SG würfeln")}`;
  }
  const summary = "expression" in option ? label(option.expression.toUpperCase().replaceAll("D", "W")) : `W20 ${option.bonus < 0 ? "−" : "+"}${Math.abs(option.bonus)}`;
  return `<span>${summary}</span>${"expression" in option ? "" : modes}
    ${["save", "check"].includes(option.kind) ? '<label>SG (optional)<input class="select" name="dc" type="number" min="1" max="99"></label>' : ""}
    ${option.slot ? boundedNumber("slotLevel", option.slot.base, option.slot.base, 9, "Zauberplatzgrad") : ""}
    ${hide}${submitButton("Charakterwurf ausführen")}`;
}

function renderRuleChecks(rules) {
  if (!details.characters.length) return "";
  if (!rules?.checks.some(check => check.id === selectedCheck)) selectedCheck = rules?.checks[0]?.id || "";
  const summaries = [rules?.armor == null ? "" : `RK ${rules.armor}`, rules?.spellSaveDc == null ? "" : `Zauber-SG ${rules.spellSaveDc}`].filter(Boolean);
  return section("Charakterwürfe", `<label>Charakter <select class="select" id="diceCharacter">${itemOptions(details.characters, selectedCharacter)}</select></label>
    ${summaries.length ? `<p>${summaries.join(" · ")}</p>` : ""}
    ${rules?.checks.length ? `<form data-action="character-roll" class="campaign-form"><label>Wurf oder Effekt
      <select class="select" id="characterCheck">${itemOptions(rules.checks.map(check => ({ id: check.id, name: check.label + (check.kind === "dc" ? ` (SG ${check.dc})` : "") })), selectedCheck)}</select>
      </label><div class="campaign-form" id="characterCheckFields">${renderCheckFields()}</div></form>` : "<p>Für diesen Charakter sind keine Würfe hinterlegt.</p>"}`);
}

function renderDice({ rolls, rules }) {
  const items = rolls.map(roll => `<li class="campaign-row"><div><strong>${label(roll.label || roll.expression)}</strong>
    <p class="muted">${label(roll.username)} · ${label(new Date(roll.createdAt).toLocaleString("de-DE"))}${roll.private ? " · Privat (SL)" : ""}</p>
    <p>${label(roll.expression)}${roll.breakdown.length ? ` · ${label(roll.breakdown.join(" · "))}` : ""}</p></div><strong>${roll.total}</strong></li>`).join("");
  return renderRuleChecks(rules) + section("Gemeinsam würfeln", `<form class="campaign-form" data-action="roll">
    <label>Würfelausdruck<input class="select" name="expression" placeholder="1W20+5" maxlength="120" required></label>
    <label>Bezeichnung<input class="select" name="label" placeholder="Angriff, Rettungswurf, Schaden" maxlength="120"></label>
    ${isDm() ? '<label class="campaign-check"><input type="checkbox" name="private">Nur für die Spielleitung</label>' : ""}
    ${submitButton("Würfeln")}</form>${items ? `<ol class="campaign-list">${items}</ol>` : "<p>Es wurden noch keine Würfe geteilt.</p>"}`);
}

function renderManagement(management) {
  const members = management.members.map(member => ({ id: member.username, name: member.username }));
  return section("Monster, NSC und Gegenstände", link("catalog.html", { campaign: campaignId }, "JSON-Katalog bearbeiten")) +
    section("Spieler einladen", `
    <form class="campaign-form" data-action="invite">
      <label>Benutzername<input class="select" name="username" maxlength="64" pattern="[a-z0-9][a-z0-9_\\-]{0,63}" required></label>
      ${submitButton("Einladungslink erstellen")}
    </form>
    <ul class="campaign-list">${management.invites.map(invite => `<li class="campaign-row" data-id="${label(invite.id)}">
      <span>${label(invite.username)} · bis ${label(new Date(invite.expires * 1000).toLocaleString("de-DE"))}</span>${clickButton("cancel-invite", "Einladung zurückziehen")}</li>`).join("")}</ul>`) +
    section("Kampagnenmitglieder", `<ul class="campaign-list">${management.members.map(member => `<li class="campaign-row" data-username="${label(member.username)}">
      <span>${label(member.username)} · ${member.role === "dm" ? "Spielleitung" : "Spieler"}</span>
      ${member.role === "player" ? clickButton("remove-player", "Zugang entziehen") : ""}</li>`).join("")}</ul>`) +
    section("Charaktere zuweisen", `
      ${management.availableCharacters.length ? `<form class="campaign-form" data-action="register-character">
        <label>Veröffentlichter Charakter<select class="select" name="id">${itemOptions(management.availableCharacters)}</select></label>
        <label>Zuweisen an<select class="select" name="owner">${itemOptions(members)}</select></label>
        ${boundedNumber("hp", 1, 0, 9999, "Anfangs-TP")}${submitButton("Charakter hinzufügen")}</form>` : ""}
      <ul class="campaign-list">${management.characters.map(character => `<li class="campaign-row"><strong>${label(character.name)}</strong>
        <form class="campaign-form" data-action="assign" data-id="${label(character.id)}" data-owner="${label(character.owner)}">
          <label>Zugewiesen an<select class="select" name="owner">${itemOptions(members, character.owner)}</select></label>${submitButton("Zuweisung speichern")}</form></li>`).join("")}</ul>`) +
    section("Kampfkarten", `${management.availableMaps.length ? `<form class="campaign-form" data-action="register-map">
      <label>Veröffentlichte Karte<select class="select" name="id">${itemOptions(management.availableMaps)}</select></label>${submitButton("Karte hinzufügen")}</form>` : ""}
      ${management.maps.length ? `<ul>${management.maps.map(map => `<li>${mapLink(management.maps, map.id)}</li>`).join("")}</ul>` : "<p>Keine Karten zugewiesen.</p>"}`);
}

function render() {
  if (tab === "combat") {
    const open = new Set([...panel.querySelectorAll("[data-actor] details[open]")].map(element => element.closest("[data-actor]").dataset.actor));
    panel.innerHTML = renderCombat(data);
    for (const element of panel.querySelectorAll("[data-actor] details")) element.open = open.has(element.closest("[data-actor]").dataset.actor);
  }
  if (tab === "supplies") panel.innerHTML = renderSupplies(data) +
    renderPartyTools(data.party, data.items, details, selectedCharacter, toolState.party);
  if (tab === "journal") {
    panel.innerHTML = renderJournal(data);
    updateJournalFields(panel.querySelector("form"));
  }
  if (tab === "dice") panel.innerHTML = renderRequests(data.requests, data.rules, details) + renderDice(data);
  if (tab === "manage") panel.innerHTML = renderManagement(data) + renderLegacyImport(toolState.legacy, details.maps);
  if (tab === "encounters") panel.innerHTML = renderSavedEncounters(data, details);
  if (tab === "activity") panel.innerHTML = renderActivity(data);
  if (tab === "sessions") panel.innerHTML = renderSessions(data, details);
}

function updateJournalFields(form) {
  if (!form) return;
  form.elements.date.required = form.elements.kind.value === "event";
  form.querySelector("[data-journal-quest]").hidden = form.elements.kind.value !== "quest";
}

async function loadTab({ background = false } = {}) {
  const request = ++generation;
  const view = tab;
  const character = selectedCharacter;
  const current = () => request === generation && tab === view;
  reads++;
  try {
    const result = await (view === "supplies" ? Promise.all([
      api("inventory"), character ? api("resources", character) : null, api("party")
    ]).then(([items, resources, party]) => ({ items, resources, party })) : view === "dice" ? Promise.all([
      api("rolls"), character ? api("checks", character) : null, api("roll-requests")
    ]).then(([rolls, rules, requests]) => ({ rolls, rules, requests })) : api(routes[view]));
    if (!current()) return false;
    if (background && panel.contains(document.activeElement)) return false;
    const snapshot = JSON.stringify(result);
    if (!background || snapshot !== signature) {
      data = result;
      signature = snapshot;
      render();
    }
    return true;
  } catch (error) {
    if (!current()) return false;
    status.textContent = campaignError(error);
    if (error.status === 401 || error.status === 404) {
      currentUserAllowed = false;
      panel.replaceChildren();
      nav.hidden = true;
      output.hidden = true;
    }
    return false;
  } finally {
    reads--;
  }
}

async function selectTab(next) {
  if (busy) return;
  tab = next;
  data = null;
  signature = null;
  editedEntry = null;
  output.hidden = true;
  panel.replaceChildren();
  syncUrl();
  for (const button of nav.querySelectorAll("[data-tab]")) button.setAttribute("aria-pressed", String(button.dataset.tab === tab));
  status.textContent = "Kampagnendaten werden geladen …";
  if (await loadTab()) status.textContent = "";
}

function selectCharacter() {
  if (!details.characters.some(character => character.id === selectedCharacter)) selectedCharacter = details.characters[0]?.id || null;
}

async function mutate(action, target, values = {}) {
  if (busy || !data) return;
  busy = true;
  ++generation;
  panel.inert = true;
  status.textContent = "Änderung wird gespeichert …";
  try {
    let result;
    const post = (resource, body) => api(resource, undefined, { method: "POST", body });
    if (action.startsWith("tool:")) {
      const notice = await submitCampaignTool(action.slice(5), target, post, toolState);
      if (notice === null) status.textContent = "";
      else if (await loadTab()) status.textContent = notice;
      return;
    }
    if (tab === "combat") await post("encounter", combatMutation(action, values, target));
    if (tab === "supplies") {
      if (action === "resources") await api("resources", selectedCharacter, { method: "PUT", body: resourceMutation(values) });
      else await post("inventory", inventoryMutation(action, values, target));
    }
    if (tab === "journal") {
      await post("journal", journalMutation(action, values, target));
      if (["add", "update", "remove"].includes(action)) editedEntry = null;
    }
    if (tab === "dice") {
      const request = action === "character-roll" ? { check: { characterId: selectedCharacter, optionId: selectedCheck,
        mode: values.mode, targetId: values.targetId, ability: values.ability,
        dc: values.dc ? Number(values.dc) : undefined, slotLevel: values.slotLevel ? Number(values.slotLevel) : undefined } } : values;
      await post("rolls", { ...request, private: values.private === "on" });
    }
    if (tab === "manage") {
      result = await post("manage", { action, ...values,
        id: values.id || target.closest("[data-id]")?.dataset.id,
        username: values.username || target.closest("[data-username]")?.dataset.username,
        previousOwner: target.dataset.owner,
        hp: action === "register-character" ? Number(values.hp) : undefined
      });
      if (["register-character", "register-map", "assign", "remove-player"].includes(action)) {
        details = await api();
        selectCharacter();
      }
    }
    if (await loadTab()) status.textContent = "Gespeichert.";
    if (result?.code) {
      const invitation = new URL("campaign.html", location.href);
      invitation.hash = `invite=${result.code}`;
      const field = output.querySelector("input");
      field.value = invitation.href;
      output.hidden = false;
      field.focus();
      field.select();
    }
  } catch (error) {
    status.textContent = action.startsWith("tool:") && error.status === 409 ? error.message : campaignError(error);
    if (action.startsWith("tool:") && error.status === 409) await loadTab();
  } finally {
    busy = false;
    panel.inert = false;
  }
}

nav.addEventListener("click", async event => {
  if (busy) return;
  const button = event.target.closest("button");
  if (button?.dataset.tab) await selectTab(button.dataset.tab);
  if (button?.id === "refreshCampaign" && await loadTab()) status.textContent = "Aktualisiert.";
});

panel.addEventListener("submit", event => {
  const form = event.target;
  if (!form.dataset.action) return;
  event.preventDefault();
  void mutate(form.dataset.action, form, bodyFrom(form));
});

panel.addEventListener("change", async event => {
  if (event.target.id === "supplyCharacter") {
    selectedCharacter = event.target.value;
    await selectTab("supplies");
  } else if (event.target.id === "diceCharacter") {
    selectedCharacter = event.target.value;
    selectedCheck = "";
    await selectTab("dice");
  } else if (event.target.id === "characterCheck") {
    selectedCheck = event.target.value;
    document.getElementById("characterCheckFields").innerHTML = renderCheckFields();
  } else if (event.target.id === "journalFilter") {
    journalFilter = event.target.value;
    const entries = document.createElement("div");
    entries.innerHTML = renderJournal(data);
    panel.querySelectorAll(":scope > [data-entry], :scope > p").forEach(element => element.remove());
    panel.append(...entries.querySelectorAll(":scope > [data-entry], :scope > p"));
  } else if (tab === "journal" && event.target.name === "kind") {
    updateJournalFields(event.target.form);
  }
});

panel.addEventListener("click", event => {
  const button = event.target.closest("[data-click]");
  if (!button || busy || !data) return;
  const action = button.dataset.click;
  if (action === "edit" || action === "cancel-edit") {
    editedEntry = action === "edit" ? button.closest("[data-entry]").dataset.entry : null;
    render();
    panel.querySelector("[name=title]")?.focus();
    return;
  }
  if (action === "reset" && !confirm("Die aktuelle Begegnung und alle Kämpfer zurücksetzen?")) return;
  if (action === "remove-player" && !confirm("Den Kampagnenzugang entziehen und die Charaktere dir zuweisen?")) return;
  if (action === "remove" && ["journal", "supplies"].includes(tab) && !confirm("Diesen Eintrag entfernen?")) return;
  void mutate(action, button);
});

try {
  if (!campaignId) throw new Error("Missing campaign.");
  details = await api();
  document.getElementById("campaignTitle").textContent = details.name;
  document.title = details.name;
  selectCharacter();
  if (isDm()) {
    for (const key of dmTabs) nav.querySelector(`[data-tab="${key}"]`).hidden = false;
  } else if (dmTabs.has(tab)) tab = "combat";
  nav.hidden = false;
  await selectTab(tab);
  setInterval(() => {
    if (currentUserAllowed && !busy && !reads && data && !document.hidden && tab !== "manage" && !editedEntry &&
        !panel.contains(document.activeElement)) void loadTab({ background: true });
  }, 2500);
} catch (error) {
  status.textContent = campaignId ? campaignError(error) : "Wähle zuerst eine Kampagne aus.";
}
