import { escapeHtml as html, renderRichText } from "./lib.js";

const coins = { cp: "Kupfer", sp: "Silber", ep: "Elektrum", gp: "Gold", pp: "Platin" };
const attendance = { yes: "Dabei", maybe: "Vielleicht", no: "Abgesagt" };
const modes = { normal: "Normal", advantage: "Vorteil", disadvantage: "Nachteil" };
const savedKinds = { layout: "Kartenaufbau", paused: "Pausierter Kampf", preset: "Vorlage" };
const claimStates = { pending: "Offen", approved: "Genehmigt", declined: "Abgelehnt" };
const section = (title, body) => `<section class="mini-box"><h2>${title}</h2>${body}</section>`;
const hidden = (name, value) => `<input type="hidden" name="${name}" value="${html(value ?? "")}">`;
const button = text => `<button class="select" type="submit">${text}</button>`;
const form = (action, body, text) => `<form class="campaign-form" data-action="tool:${action}">${body}${button(text)}</form>`;
const list = (rows, empty) => rows.length ? `<ul class="campaign-list">${rows.join("")}</ul>` : `<p>${empty}</p>`;
const row = body => `<li class="campaign-row">${body}</li>`;
const option = (id, name, selected) => `<option value="${html(id)}"${id === selected ? " selected" : ""}>${html(name)}</option>`;
const select = (name, label, options) => `<label>${label}<select class="select" name="${html(name)}" required>${options}</select></label>`;
const characters = (entries, selected) => entries.map(({id, name}) => option(id, name, selected)).join("");
const choices = (values, selected) => Object.entries(values).map(([id, name]) => option(id, name, selected)).join("");
const number = (name, label, min, max, value) => `<label>${label}<input class="select" type="number" name="${name}" min="${min}" max="${max}" value="${value ?? ""}"${value === undefined ? "" : " required"}></label>`;
const text = (name, label, length, required = true) => `<label>${label}<input class="select" name="${name}" maxlength="${length}"${required ? " required" : ""}></label>`;
const roster = entries => `<fieldset class="campaign-targets"><legend>Charaktere</legend>${entries.map(entry =>
  `<label class="campaign-check"><input type="checkbox" name="characterIds" value="${html(entry.id)}" checked>${html(entry.name)}</label>`).join("")}</fieldset>`;
const date = value => html(value && new Date(`${value}T12:00:00`).toLocaleDateString("de-DE"));
const dm = details => details.role === "dm";

export function renderRequests(requests, rules, details) {
  const checks = rules?.checks.filter(check => ["save", "check"].includes(check.kind)) ?? [];
  const create = dm(details) && checks.length ? form("roll-requests/create", [
    text("label", "Anlass", 120), select("optionId", "Probe", checks.map(check => option(check.id, check.label)).join("")),
    select("mode", "Wurf", choices(modes)), number("dc", "Geheimer SG (optional)", 1, 99), roster(details.characters)
  ].join(""), "Würfe anfragen") : "";
  const entries = requests.map(request => row(`
    <div><strong>${html(request.label)}</strong> · ${modes[request.mode]}${request.dc == null ? "" : ` · SG ${request.dc}`}${request.closed ? " · Geschlossen" : ""}</div>
    ${list(request.targets.map(target => row(`<span>${html(target.name)} · ${target.result
      ? `${target.result.total}${target.result.passed === null ? "" : target.result.passed ? " · Erfolg" : " · Fehlschlag"}`
      : "Ausstehend"}</span>${target.canRoll ? form("roll-requests/respond",
        hidden("id", request.id) + hidden("characterId", target.id), "Würfeln") : ""}`)), "Keine Charaktere.")}
    ${dm(details) && !request.closed ? form("roll-requests/close", hidden("id", request.id), "Anfrage schließen") : ""}`));
  return section("Würfelanfragen", create + list(entries, "Keine Würfelanfragen."));
}

function renderPartyPreview(preview) {
  if (!preview) return "";
  const rest = preview.kind === "rest";
  const rows = rest ? preview.rows.map(entry => row(`<strong>${html(entry.name)}</strong>
    <span>TP ${entry.hp} → ${entry.afterHp} · temporäre TP ${entry.tempHp} → ${entry.afterTempHp}</span>
    <span>${entry.recovered.map(resource => `+${resource.gain} ${html(resource.name)}`).join(", ")}</span>`)) :
    preview.rows.map(entry => row(`<span>${coins[entry.denomination]}</span><span>${entry.share} pro Charakter · ${entry.remainder} verbleiben</span>`));
  return section("Vorschau", `${rest ? "" : `<p>${preview.targets.map(entry => html(entry.name)).join(", ")}</p>`}
    ${list(rows, "Keine Änderungen.")}
    <div class="campaign-actions">${form(rest ? "party/apply-rest" : "party/apply-coins", hidden("id", preview.id), "Bestätigen")}
    ${form("cancel", "", "Abbrechen")}</div>`);
}

export function renderPartyTools(party, items, details, selectedCharacter, preview) {
  const stock = items.filter(item => item.characterId === null);
  const claim = stock.length && details.characters.length ? form("party/claim",
    select("itemId", "Gegenstand", stock.map(item => option(item.id, `${item.name} (${item.quantity})`)).join("")) +
    select("characterId", "Charakter", characters(details.characters, selectedCharacter)) +
    number("quantity", "Menge", 1, 9999, 1), "Beute anfragen") : "";
  const claims = list(party.claims.map(entry => row(`<span>${entry.quantity} × ${html(entry.name)} · ${html(entry.character)} · ${claimStates[entry.status]}</span>
    ${dm(details) && entry.status === "pending" ? `<div class="campaign-actions">${form("party/approve", hidden("id", entry.id), "Genehmigen")}
    ${form("party/decline", hidden("id", entry.id), "Ablehnen")}</div>` : ""}`)), "Keine Beuteanfragen.");
  const wallets = [{ id: "", name: "Gruppenkasse" }, ...details.characters.filter(entry => entry.id === selectedCharacter)];
  const balances = wallets.map(wallet => `<h3>${html(wallet.name)}</h3>${list(Object.entries(coins).map(([id, name]) => {
    const balance = party.coins.find(entry => entry.wallet === wallet.id && entry.denomination === id);
    return row(dm(details) ? form("party/set-coins",
      hidden("wallet", wallet.id) + hidden("denomination", id) + hidden("revision", balance?.revision ?? 0) +
      number("amount", name, 0, 1000000000, balance?.amount ?? 0), "Speichern") :
      `<span>${name}</span><strong>${balance?.amount ?? 0}</strong>`);
  }), "")}`).join("");
  const group = dm(details) && details.characters.length ? section("Gruppenaktionen",
    form("party/preview-rest", select("kind", "Rast", choices({short: "Kurze Rast", long: "Lange Rast"})) +
      roster(details.characters), "Rast prüfen") +
    form("party/preview-coins", roster(details.characters), "Münzverteilung prüfen")) : "";
  return renderPartyPreview(preview) + group + section("Beuteanfragen", claim + claims) + section("Münzen", balances);
}

export function renderSavedEncounters(saved, details) {
  const revision = hidden("revision", saved.current.revision);
  const save = form(saved.current.active ? "saved-encounters/pause" : "saved-encounters/save",
    revision + text("name", "Name (optional)", 120, false), saved.current.active ? "Kampf pausieren" : "Als Vorlage speichern");
  return section("Gespeicherte Begegnungen", (saved.current.name ? `<p>${html(saved.current.name)}</p>${save}` :
    "<p>Bereite im Kampftab eine Begegnung vor, um sie zu speichern.</p>") +
    list(saved.entries.map(entry => {
      const map = details.maps.find(map => map.id === entry.mapId);
      const version = saved.maps.find(row => row.id === entry.mapId)?.revision;
      const mapRevision = hidden("mapRevision", version);
      const changed = entry.kind === "paused" && entry.mapId && version !== entry.savedMapRevision;
      const confirmation = changed ? '<label class="campaign-check"><input name="replaceChangedMap" type="checkbox" required>Geänderte Karte durch gespeicherten Stand ersetzen</label>' : "";
      const mapLink = map ? ` · <a href="../werkzeuge/vtt-map.html?${html(new URLSearchParams({campaign: details.id, map: map.id}))}">${html(map.name)}</a>` : "";
      return row(`<span><strong>${html(entry.name)}</strong> · ${savedKinds[entry.kind]}${mapLink}</span>
        <div class="campaign-actions">${saved.current.active ? "" : form("saved-encounters/launch", revision + mapRevision + hidden("id", entry.id) + confirmation,
          entry.kind === "layout" ? "Kartenaufbau laden" : entry.kind === "paused" ? "Fortsetzen" : "Starten")}
        ${form("saved-encounters/delete", hidden("id", entry.id), "Entfernen")}</div>`);
    }), "Keine gespeicherten Begegnungen."));
}

export function renderActivity(entries) {
  return section("Aktionsverlauf", list(entries.map(entry => row(`<div><strong>${html(entry.label)}</strong>
    <p class="muted">${html(entry.username)} · ${html(new Date(entry.date).toLocaleString("de-DE"))}
    ${entry.undone ? " · Rückgängig gemacht" : entry.blocked ? " · Betroffene Werte wurden geändert" : ""}</p></div>
    ${entry.canUndo ? form("activity/undo", hidden("id", entry.id), "Rückgängig machen") : ""}`)), "Noch keine Aktionen."));
}

export function renderSessions(entries, details) {
  const schedule = dm(details) ? form("sessions/schedule", text("title", "Titel", 160) +
    '<label>Datum<input class="select" type="date" name="date" required></label><label class="campaign-wide">Beschreibung<textarea class="select" name="body" maxlength="20000" required></textarea></label>',
    "Sitzung veröffentlichen") : "";
  const events = entries.map(event => row(`<div><strong>${html(event.title)}</strong> · ${date(event.date)}${event.published ? "" : " · Entwurf"}
    ${renderRichText(event.body)}</div>
    ${event.published ? form("sessions/rsvp", hidden("id", event.id) +
      select("response", "Meine Teilnahme", option("", "Auswählen", event.response ?? "") + choices(attendance, event.response)), "Teilnahme speichern") : ""}
    <ul>${event.attendance.map(entry => `<li>${html(entry.username)} · ${attendance[entry.response]}</li>`).join("")}</ul>
    ${dm(details) ? form("sessions/recap", hidden("id", event.id) +
      '<label class="campaign-wide">Zusammenfassung (optional)<textarea class="select" name="body" maxlength="10000"></textarea></label>',
      "Rückblick im Journal entwerfen") : ""}`));
  return section("Sitzungen", schedule + list(events, "Keine geplanten Sitzungen."));
}

export function renderLegacyImport(preview, maps) {
  const file = form("legacy-import/preview",
    '<label>Exportdatei (.json)<input class="select" name="file" type="file" accept=".json,application/json" required></label>' +
    '<label class="campaign-check"><input type="checkbox" name="preserveVisibility">Sichtbarkeit der Kartenobjekte aus der Datei übernehmen</label>',
    "Datei prüfen");
  if (!preview) return section("Ältere Exporte importieren", file);
  const targets = preview.rows.filter(entry => entry.unresolved);
  const review = list(preview.rows.map(entry => row(`<strong>${html(entry.title ?? entry.sourceId)}</strong>
    ${entry.duplicate ? "<span>Bereits importiert</span>" : entry.unresolved ? `<span>${html(entry.reason)}</span>` :
      entry.kind === "map" ? `<span>${entry.count} Objekte · ${entry.missingIcons} fehlende Symbole ·
        ${entry.preserveVisibility ? "Sichtbarkeit wie in der Datei" : "Objekte nur für die Spielleitung"} ·
        ${entry.currentObjects} Objekte auf der Zielkarte</span>` :
        `<div>Journalentwurf<details><summary>Textvorschau</summary>${renderRichText(entry.excerpt)}</details></div>`}`)), "");
  const mapping = targets.length && maps.length ? form("legacy-import/map", targets.map(entry =>
    select(`map:${entry.sourceId}`, html(entry.sourceId), option("", "Zielkarte wählen") + characters(maps))).join(""), "Kartenzuordnung prüfen") : "";
  return section("Ältere Exporte importieren", file + review + mapping +
    (targets.length && !maps.length ? "<p>Weise zuerst die Zielkarten dieser Kampagne zu.</p>" : "") +
    (preview.id ? form("legacy-import/apply", hidden("id", preview.id), "Import bestätigen") : ""));
}

export async function submitCampaignTool(action, element, post, state) {
  const fields = new FormData(element);
  const values = Object.fromEntries(fields);
  const [resource, command] = action.split("/");
  if (resource === "cancel") {
    state.party = null;
    return "Vorschau verworfen.";
  }
  if (["delete", "undo"].includes(command) && !confirm(command === "delete"
    ? "Diese gespeicherte Begegnung entfernen?" : "Diese Änderung rückgängig machen?")) return null;
  for (const key of ["revision", "mapRevision", "amount", "quantity", "dc"]) {
    if (key in values) values[key] = values[key] === "" ? null : Number(values[key]);
  }
  if (fields.has("characterIds")) values.characterIds = fields.getAll("characterIds");
  if ("replaceChangedMap" in values) values.replaceChangedMap = values.replaceChangedMap === "on";
  if (resource === "activity") values.id = Number(values.id);
  if (resource === "legacy-import" && ["preview", "map"].includes(command)) {
    if (command === "preview") {
      if (!values.file?.size || values.file.size > 950000) throw Object.assign(new Error("Wähle eine JSON-Datei unter 950 KB."), { status: 422 });
      try {
        state.file = JSON.parse(await values.file.text());
      } catch {
        throw Object.assign(new Error("Die Datei enthält kein gültiges JSON."), { status: 422 });
      }
      state.mappings = Object.create(null);
      state.preserveVisibility = values.preserveVisibility === "on";
      state.legacy = null;
    } else {
      for (const [key, value] of fields) if (key.startsWith("map:")) state.mappings[key.slice(4)] = value;
    }
    state.legacy = await post(resource, { action: "preview", data: state.file, mappings: state.mappings,
      preserveVisibility: state.preserveVisibility });
    return "Importvorschau bereit.";
  }
  const result = await post(resource, { ...values, action: command });
  if (resource === "party") {
    if (command.startsWith("preview-")) {
      state.party = result;
      return "Vorschau bereit.";
    }
    if (command.startsWith("apply-")) state.party = null;
  }
  if (resource === "legacy-import") {
    state.legacy = null;
    state.file = null;
    return `${result.imported} Einträge importiert.`;
  }
  if (command === "recap") return "Rückblick als Entwurf im Journal gespeichert.";
  return "Gespeichert.";
}
