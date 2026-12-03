import { campaignEndpoint, campaignError, campaignRequest } from "./campaign-client.js";
import { applySheetAction, isSheetConsumable, sheetNoteLimit, sheetProgress, sheetRecovery, sheetStartingResources, sheetStartingSupplies } from "./character-sheet.js";
import { escapeHtml, loadRecord, normalizePc } from "./lib.js";

const storageKey = id => `dnd.editableSheet.v1.${id}`;
const sheetEndpoint = (campaign, id) => campaignEndpoint(campaign, "sheet", id);

export async function loadEditableSheet(id, campaign) {
  try {
    if (campaign) return { sheet: await campaignRequest(sheetEndpoint(campaign, id)) };
    const sheet = JSON.parse(localStorage.getItem(storageKey(id)) ?? "null");
    return { sheet: sheet?.hp && sheet?.progress && sheet?.resources && Array.isArray(sheet?.consumables) ? sheet : null };
  } catch (error) {
    return { sheet: null, error };
  }
}

async function localStartingSupplies(raw) {
  const rows = (raw.character ?? raw).equipment?.items ?? [];
  const refs = (Array.isArray(rows) ? rows : []).map(row => {
    const ref = row.item_ref ?? row.ref ?? row.name;
    return typeof ref === "string" ? ref : ref?.id ?? ref?.name;
  }).filter(Boolean);
  const items = new Map(await Promise.all([...new Set(refs)].map(async ref =>
    [ref, await loadRecord("../../data/items", ref).catch(() => null)])));
  return sheetStartingSupplies(raw, ref => items.get(typeof ref === "string" ? ref : ref?.id ?? ref?.name));
}

function localResources(raw, pcId) {
  const resources = sheetStartingResources(raw);
  try {
    const saved = JSON.parse(localStorage.getItem(`dnd.resources.v1.${pcId}`) ?? "null")?.resources;
    for (const [group, entries] of Object.entries(resources)) {
      for (const [id, counter] of Object.entries(entries)) {
        const key = group === "slots" ? `spell-slot.${id}` : group === "hitDice" ? `hit-dice.${id.slice(1)}` : id.replaceAll(".0.", ".");
        const current = saved?.[key]?.current;
        if (Number.isSafeInteger(current)) counter.remaining = Math.max(0, Math.min(counter.maximum, current));
      }
    }
  } catch {}
  return resources;
}

function controlsMarkup(sheet) {
  const e = escapeHtml;
  const button = (action, text, fields = {}, disabled = false) => `<button class="select" type="button" data-sheet-action="${action}"
    ${Object.entries(fields).map(([name, value]) => `data-${name}="${e(value)}"`).join(" ")}${disabled ? " disabled" : ""}>${text}</button>`;
  const groups = [["slots", "Zauberplätze"], ["hitDice", "Trefferwürfel"], ["features", "Begrenzte Fähigkeiten"]];
  const { hp, progress, resources, consumables, starting } = sheet;
  const counters = groups.map(([group, title]) => {
    const entries = Object.entries(resources[group]);
    if (!entries.length) return "";
    return `<section class="sheet-control-group"><h3>${title}</h3>
      <ul>${entries.map(([id, count]) => {
        const name = group === "slots" ? `Grad ${id}` : group === "hitDice" ? id.replace("d", "W") : count.name;
        const fields = { group, id };
        const recovery = group === "features" ? ["short", "long"].filter(kind => sheetRecovery(count, kind)).map(kind => kind === "short" ? "kurze Rast" : "lange Rast") : [];
        return `<li><b>${e(name)}</b> <span>${count.remaining} / ${count.maximum}</span>
          ${recovery.length || count.cadence ? `<span class="muted">${e(recovery.length ? recovery.join(" · ") : count.cadence)}</span>` : ""}
          <div class="sheet-control-row">${button("counter", group === "hitDice" ? "−1" : "1 einsetzen", { ...fields, delta: -1 }, count.remaining === 0)}
          ${button("counter", "+1", { ...fields, delta: 1 }, count.remaining === count.maximum)}
          ${button("counter", "Auffüllen", { ...fields, delta: "full" }, count.remaining === count.maximum)}
          ${group === "hitDice" ? button("hit-die", "Würfeln und heilen", { id }, count.remaining === 0 || hp.hp >= progress.maxHp) : ""}</div></li>`;
      }).join("")}</ul></section>`;
  }).join("");
  return `
    <div class="sheet-control-grid">
      <section class="sheet-control-group"><h3>Trefferpunkte ${hp.hp} / ${progress.maxHp}</h3>
        <form class="sheet-control-row" data-sheet-form="hp">
          <label>Aktuelle TP <input class="select" name="hp" type="number" min="0" max="9999" value="${hp.hp}" required></label>
          <label>Temporäre TP <input class="select" name="temp_hp" type="number" min="0" max="9999" value="${hp.temp_hp}" required></label>
          <button class="select">Speichern</button>
        </form>
        <div class="sheet-control-row">
          <label>TP ändern um <input class="select" id="sheetHpAmount" type="number" min="1" max="9999" value="1"></label>
          ${button("heal", "Heilen")}${button("damage", "Schaden")}${button("restore-hp", "TP auffüllen", {}, hp.hp === progress.maxHp)}
        </div>
        <div class="sheet-control-row">${button("rest", "Kurze Rast", { kind: "short" })}${button("rest", "Lange Rast", { kind: "long" })}</div>
      </section>
      <section class="sheet-control-group"><h3>Stufe ${progress.level ?? "–"}</h3>
        ${progress.level && progress.die && progress.level < 20 ? `<p>Stufe ${progress.level + 1} · W${progress.die} + KON</p>
        <div class="sheet-control-row">${button("level-up", "Level-up mit Durchschnitt", { method: "average" })}${button("level-up", "Level-up mit Würfelwurf", { method: "roll" })}</div>` : ""}
        ${progress.advancement ? `<p>Letzter Aufstieg · +${progress.advancement.gain} maximale TP${progress.advancement.method === "roll" ? ` · Wurf ${progress.advancement.roll}` : ""}</p>
          ${progress.advancement.features.length ? `<p>${progress.advancement.features.map(e).join(" · ")}</p>` : ""}` : ""}
      </section>
      ${counters}
      <section class="sheet-control-group"><h3>Verbrauchsgegenstände</h3>
        ${starting.length ? `<p>${starting.map(entry => `${e(entry.name)} × ${entry.quantity}`).join(" · ")}</p>${button("import-supplies", "Startvorräte übernehmen")}` : ""}
        ${consumables.length ? `<ul>${consumables.map(entry => `<li><b>${e(entry.name)}</b> <span>${entry.quantity}</span>
          <div class="sheet-control-row">
          ${button("supply", "1 verbrauchen", { id: entry.id, delta: -1 }, !entry.quantity)}
          ${button("supply", "1 hinzufügen", { id: entry.id, delta: 1 }, entry.quantity >= 9999)}</div></li>`).join("")}</ul>` : ""}
        <form class="sheet-control-row" data-sheet-form="add-supply">
          <label>Katalogname <input class="select" name="name" maxlength="120" required></label>
          <label>Menge <input class="select" name="quantity" type="number" min="1" max="9999" value="1" required></label>
          <button class="select">Hinzufügen</button>
        </form>
      </section>
      <section class="sheet-control-group"><h3>Eigenen Zähler hinzufügen</h3>
        <form class="sheet-control-row" data-sheet-form="add-feature">
          <label>Fähigkeit <input class="select" name="name" maxlength="100" required></label>
          <label>Anwendungen <input class="select" name="maximum" type="number" min="1" max="999" value="1" required></label>
          <label>Erholung <select class="select" name="recovery"><option value="manual">Manuell</option>
            <option value="short">Kurze oder lange Rast</option><option value="long">Lange Rast</option></select></label>
          <button class="select">Hinzufügen</button>
        </form>
      </section>
    </div>`;
}

export function mountEditableSheet(root, { id, campaign, raw, initial }) {
  const status = root.querySelector("[role=status]");
  const panel = root.querySelector("[data-sheet-controls]");
  const openButton = root.querySelector("[data-sheet-open]");
  const reloadButton = root.querySelector("[data-sheet-refresh]");
  const notesForm = root.querySelector("[data-sheet-notes]");
  const notesInput = notesForm.elements.text;
  const notesStatus = notesForm.querySelector("[data-sheet-note-status]");
  notesInput.maxLength = sheetNoteLimit;
  let sheet = initial.sheet;
  let savedNotes = { text: "", revision: 0 };
  let busy = false;
  let timer;
  const url = campaign ? sheetEndpoint(campaign, id) : null;
  const notesDirty = () => notesInput.value !== savedNotes.text;
  root.hidden = false;
  function showNotes(notes = { text: "", revision: 0 }) {
    savedNotes = notes;
    if (notesInput.value !== notes.text) notesInput.value = notes.text;
    notesForm.hidden = false;
  }
  function show(next) {
    sheet = next;
    panel.innerHTML = controlsMarkup(sheet);
    if (!notesDirty()) showNotes(sheet.notes);
    for (const display of document.querySelectorAll("[data-live-sheet-hp]")) {
      display.textContent = `${sheet.hp.hp} / ${sheet.progress.maxHp}`;
    }
    openButton.hidden = true;
  }
  function setBusy(value) {
    busy = value;
    panel.inert = value;
    notesForm.inert = value;
    panel.setAttribute("aria-busy", String(value));
  }
  const classRecord = async () => sheet.className ? loadRecord("../../data/classes", sheet.className).catch(() => null) : null;
  async function localAction(body) {
    const { action } = body;
    if (action === "notes") {
      if (body.text.length > sheetNoteLimit) throw new Error("Die Notizen sind zu lang.");
      return { ...sheet, notes: { text: body.text, revision: body.notesRevision + 1 } };
    }
    if (action === "import-supplies") {
      const found = new Set(sheet.consumables.map(entry => entry.id));
      return { ...sheet, consumables: [...sheet.consumables, ...sheet.starting.filter(entry => !found.has(entry.id))], starting: [] };
    }
    if (action === "supply" || action === "add-supply") {
      let id = body.id;
      let name;
      if (action === "add-supply") {
        const record = await loadRecord("../../data/items", body.name).catch(() => null);
        if (!isSheetConsumable(record)) throw new Error("Wähle einen Verbrauchsgegenstand aus dem Katalog.");
        ({ id, name } = record);
      }
      const current = sheet.consumables.find(entry => entry.id === id);
      const quantity = (current?.quantity ?? 0) + (body.delta ?? body.quantity);
      if (!Number.isSafeInteger(quantity) || quantity < 0 || quantity > 9999 || (!current && !name)) throw new Error("Ungültige Menge.");
      const entry = { id, name: current?.name ?? name, quantity };
      return { ...sheet, consumables: current ? sheet.consumables.map(row => row.id === id ? entry : row) : [...sheet.consumables, entry] };
    }
    const klass = action === "level-up" ? await classRecord() : null;
    const result = applySheetAction(sheet, body, die => Math.floor(Math.random() * die) + 1, klass);
    if (!result.sheet) throw new Error(result.error);
    return { ...result.sheet, message: result.message };
  }
  async function commit(body) {
    if (busy || !sheet) return;
    const writingNotes = body.action === "notes";
    const output = writingNotes ? notesStatus : status;
    setBusy(true);
    output.textContent = "Wird gespeichert …";
    try {
      const payload = writingNotes ? body : { ...body, hpRevision: sheet.hp.revision, resourceRevision: sheet.resources.revision };
      const next = url ? await campaignRequest(url, { method: "PATCH", body: payload }) : await localAction(body);
      if (!url) {
        const stored = JSON.parse(localStorage.getItem(storageKey(id)) ?? "null");
        if ((stored?.localRevision ?? 0) !== (sheet.localRevision ?? 0)) throw new Error("Der Charakterbogen wurde in einem anderen Tab geändert. Lade die Seite neu.");
        next.localRevision = (sheet.localRevision ?? 0) + 1;
        localStorage.setItem(storageKey(id), JSON.stringify(next));
      }
      if (writingNotes) {
        sheet = url ? { ...sheet, notes: next.notes } : next;
        showNotes(next.notes);
      } else show(next);
      output.textContent = (writingNotes ? "" : next.message) || (url ? "In der Kampagne gespeichert." : "In diesem Browser gespeichert.");
      if (body.action === "level-up") location.reload();
    } catch (error) {
      output.textContent = url ? campaignError(error) : error.message;
    } finally { setBusy(false); }
  }
  async function refresh() {
    if (busy || document.hidden || panel.contains(document.activeElement)) return;
    const previous = sheet;
    try {
      const next = await campaignRequest(url);
      if (busy || sheet !== previous || panel.contains(document.activeElement)) return;
      if (next.hp.revision !== previous.hp.revision || next.resources.revision !== previous.resources.revision ||
          next.notes?.revision !== previous.notes?.revision ||
          JSON.stringify(next.consumables) !== JSON.stringify(previous.consumables)) {
        if (previous.progress.level !== next.progress.level) {
          if (!notesDirty()) location.reload();
        } else show(next);
      }
    } catch (error) {
      if (!busy && sheet === previous && (error.status === 401 || error.status === 404)) {
        clearInterval(timer);
        panel.replaceChildren();
        showNotes();
        notesStatus.textContent = "";
        notesForm.hidden = true;
        reloadButton.hidden = true;
        sheet = null;
        status.textContent = campaignError(error);
      }
    }
  }
  if (sheet) show(sheet);
  if (campaign) {
    openButton.hidden = true;
    if (sheet) {
      const query = new URLSearchParams({ campaign, tab: "dice", character: id });
      const rolls = root.querySelector("[data-sheet-rolls]");
      rolls.href = `../kampagne/workspace.html?${query}`;
      rolls.hidden = false;
      timer = setInterval(refresh, 4000);
    } else status.textContent = campaignError(initial.error ?? {});
  }
  openButton.addEventListener("click", async () => {
    if (busy || sheet) return;
    setBusy(true);
    status.textContent = "Charakterbogen wird geladen …";
    const pc = normalizePc(raw);
    const progress = sheetProgress(raw);
    try {
      const starting = await localStartingSupplies(raw);
      show({ hp: { hp: progress.maxHp, temp_hp: 0 }, className: pc.class, progress,
        resources: localResources(raw, pc.id || id), consumables: [], starting });
      status.textContent = "Änderungen werden in diesem Browser gespeichert.";
    } finally { setBusy(false); }
  });
  reloadButton.hidden = !url || !sheet;
  reloadButton.addEventListener("click", async () => {
    if (busy) return;
    if (notesDirty() && !confirm("Ungespeicherte Notizänderungen verwerfen?")) return;
    setBusy(true);
    try {
      const next = await campaignRequest(url);
      showNotes(next.notes);
      notesStatus.textContent = "";
      if (sheet && next.progress.level !== sheet.progress.level) location.reload();
      show(next);
      status.textContent = "Charakterbogen aktualisiert.";
    } catch (error) { status.textContent = campaignError(error); }
    finally { setBusy(false); }
  });
  notesForm.addEventListener("submit", event => {
    event.preventDefault();
    if (notesDirty()) commit({ action: "notes", text: notesInput.value, notesRevision: savedNotes.revision });
  });
  window.addEventListener("beforeunload", event => {
    if (!notesDirty()) return;
    event.preventDefault();
    event.returnValue = "";
  });
  panel.addEventListener("click", event => {
    const button = event.target.closest("[data-sheet-action]");
    if (!button || !sheet) return;
    const { sheetAction: action, id, group, kind, method, delta } = button.dataset;
    const body = { action, id, group, kind, method, delta: delta === "full" ? delta : Number(delta) };
    if (action === "heal" || action === "damage") body.amount = panel.querySelector("#sheetHpAmount").valueAsNumber;
    if (action === "supply") body.itemRevision = sheet.consumables.find(entry => entry.id === id)?.revision;
    if (action === "level-up" && !confirm(`Auf Stufe ${sheet.progress.level + 1} aufsteigen?`)) return;
    commit(body);
  });
  panel.addEventListener("submit", event => {
    event.preventDefault();
    const body = { action: event.target.dataset.sheetForm, ...Object.fromEntries(new FormData(event.target)) };
    for (const key of ["hp", "temp_hp", "maximum", "quantity"]) if (key in body) body[key] = Number(body[key]);
    commit(body);
  });
}
