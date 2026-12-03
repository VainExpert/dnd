import { campaignEndpoint, campaignError, campaignRequest, catalogEndpoint } from "./campaign-client.js";
import { slugify } from "./lib.js";

const query = new URLSearchParams(location.search);
const campaign = query.get("campaign");
const byId = id => document.getElementById(id);
const layout = byId("catalogLayout");
const groupInput = byId("catalogGroup");
const recordsInput = byId("catalogRecords");
const search = byId("catalogSearch");
const idInput = byId("catalogId");
const json = byId("catalogJson");
const status = byId("catalogStatus");
const fileInput = byId("catalogFile");
const preview = byId("previewCatalogRecord");
const reload = byId("reloadCatalogRecord");
const viewers = {
  monsters: "../bestiarium/monster.html",
  npcs: "../bestiarium/npc.html",
  items: "../items/item.html"
};
const validId = /^[a-z0-9][a-z0-9-]{0,63}$/;
const pretty = record => JSON.stringify(record, null, 2) + "\n";

let group = Object.hasOwn(viewers, query.get("group")) ? query.get("group") : "monsters";
let records = [];
let draft = null;
let busy = false;

const dirty = () => draft && (draft.original !== json.value || draft.id !== idInput.value);
const mayReplace = () => !dirty() || confirm("Ungespeicherte Änderungen verwerfen?");

function syncLocation() {
  const next = new URLSearchParams({ campaign, group });
  if (draft && !draft.create) next.set("id", draft.id);
  history.replaceState(null, "", `?${next}`);
}

function renderList() {
  const filter = slugify(search.value).split("-").filter(Boolean);
  const options = records.filter(record => {
    const text = slugify(`${record.name} ${record.id}`);
    return filter.every(word => text.includes(word));
  }).map(record => new Option(record.revision > 0 ? `${record.name} · Kampagne` : record.name, record.id));
  recordsInput.replaceChildren(...options);
  recordsInput.value = draft?.id ?? "";
}

function showDraft(result, create = false, original = pretty(result.record)) {
  draft = { id: result.id, revision: result.revision, create, original };
  byId("catalogEditor").hidden = false;
  byId("catalogEditorTitle").textContent = create ? "Neuer Datensatz" : result.record.name || result.id;
  idInput.value = result.id;
  idInput.readOnly = !create;
  json.value = pretty(result.record);
  preview.hidden = create;
  reload.hidden = create;
  if (!create) preview.href = `${viewers[group]}?${new URLSearchParams({ campaign, id: result.id })}`;
  renderList();
  syncLocation();
}

function template() {
  if (group === "items") {
    return { name: "", type: "item", item_category: "adventuring-gear", tags: [], text: "" };
  }
  const abilities = Object.fromEntries(["str", "dex", "con", "int", "wis", "cha"].map(ability => [ability, 10]));
  return group === "monsters"
    ? { name: "", size: "Medium", type: { type: "humanoid", tags: [] }, ac: 10, hp: { average: 1 }, speed: { walk: 30 }, abilities, traits: [], actions: [] }
    : { name: "", kind: "monster", npc: true, creature_type: "humanoid", size: "Medium",
      armor_class: { value: 10 }, hit_points: { average: 1 }, speed: { walk: 30 }, abilities, traits: [], actions: [] };
}

function readObject(text) {
  let value;
  try { value = JSON.parse(text); }
  catch { throw new Error("Ungültiges JSON. Prüfe Klammern, Kommas und Anführungszeichen."); }
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Der Datensatz muss ein JSON-Objekt sein.");
  return value;
}

function documentToSave() {
  const record = readObject(json.value);
  const id = idInput.value.trim();
  if (!validId.test(id) || slugify(id) !== id) {
    throw new Error("Verwende Kleinbuchstaben und Zahlen mit einzelnen Bindestrichen dazwischen.");
  }
  if (record.id && (typeof record.id !== "string" || slugify(record.id) !== id)) {
    throw new Error("Die ID im JSON muss mit der Katalog-ID übereinstimmen.");
  }
  return { ...record, id };
}

async function requestWork(work, message = "Katalog wird geladen …") {
  if (busy) return;
  busy = true;
  layout.inert = true;
  status.textContent = message;
  try {
    status.textContent = (await work()) ?? "";
  } catch (error) {
    status.textContent = !error.status || error.status === 409 ? error.message : campaignError(error);
    groupInput.value = group;
    recordsInput.value = draft?.id ?? "";
  } finally {
    layout.inert = false;
    busy = false;
  }
}

const getRecord = id => campaignRequest(catalogEndpoint(campaign, group, id));

groupInput.addEventListener("change", () => {
  const selected = groupInput.value;
  if (!mayReplace()) { groupInput.value = group; return; }
  requestWork(async () => {
    const list = await campaignRequest(catalogEndpoint(campaign, selected));
    group = selected;
    records = list;
    draft = null;
    search.value = "";
    byId("catalogEditor").hidden = true;
    renderList();
    syncLocation();
  });
});
search.addEventListener("input", renderList);
recordsInput.addEventListener("change", () => {
  const id = recordsInput.value;
  if (!id) return;
  if (!mayReplace()) { recordsInput.value = draft?.id ?? ""; return; }
  requestWork(async () => showDraft(await getRecord(id)));
});
byId("newCatalogRecord").addEventListener("click", () => {
  if (busy || !mayReplace()) return;
  status.textContent = "";
  showDraft({ id: "", revision: 0, record: template() }, true);
  idInput.focus();
});
byId("importCatalogRecord").addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", () => {
  const [file] = fileInput.files;
  fileInput.value = "";
  if (!file || !mayReplace()) return;
  requestWork(async () => {
    if (file.size > 950_000) throw new Error("Die JSON-Datei ist zu groß.");
    const record = readObject((await file.text()).replace(/^\uFEFF/, ""));
    const id = slugify(record.id || file.name.replace(/\.json$/i, "") || record.name);
    if (!validId.test(id)) throw new Error("Die Datei benötigt eine gültige Katalog-ID.");
    if (records.some(entry => entry.id === id)) {
      const current = await getRecord(id);
      showDraft({ ...current, record: { ...record, id } }, false, pretty(current.record));
    } else {
      showDraft({ id, revision: 0, record: { ...record, id } }, true, "");
    }
    return "JSON geladen. Speichere den Datensatz, um ihn zu übernehmen.";
  });
});
reload.addEventListener("click", () => {
  if (!draft || draft.create || !mayReplace()) return;
  requestWork(async () => showDraft(await getRecord(draft.id)));
});
byId("formatCatalogRecord").addEventListener("click", () => {
  try { json.value = pretty(readObject(json.value)); status.textContent = "JSON formatiert."; }
  catch (error) { status.textContent = error.message; }
});
byId("downloadCatalogRecord").addEventListener("click", () => {
  try {
    const record = documentToSave();
    const url = URL.createObjectURL(new Blob([pretty(record)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${record.id}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch (error) { status.textContent = error.message; }
});
byId("catalogForm").addEventListener("submit", event => {
  event.preventDefault();
  if (!draft) return;
  requestWork(async () => {
    const record = documentToSave();
    const result = await campaignRequest(catalogEndpoint(campaign, group, record.id), {
      method: "PUT", body: { create: draft.create, revision: draft.revision, record }
    });
    records = [...records.filter(entry => entry.id !== result.id), { id: result.id, name: result.record.name, revision: result.revision }]
      .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
    showDraft(result);
    return "In der Kampagne gespeichert.";
  }, "Datensatz wird gespeichert …");
});
window.addEventListener("beforeunload", event => {
  if (!dirty()) return;
  event.preventDefault();
  event.returnValue = "";
});

if (campaign) {
  byId("catalogBack").href = `workspace.html?${new URLSearchParams({ campaign, tab: "manage" })}`;
  groupInput.value = group;
  await requestWork(async () => {
    const details = await campaignRequest(campaignEndpoint(campaign));
    if (details.role !== "dm") throw new Error("Dieser Katalog steht der Spielleitung zur Verfügung.");
    byId("catalogCampaign").textContent = details.name;
    records = await campaignRequest(catalogEndpoint(campaign, group));
    layout.hidden = false;
    renderList();
    const id = query.get("id");
    if (id) showDraft(await getRecord(id));
  });
} else {
  status.textContent = "Öffne den JSON-Katalog aus einer Kampagne.";
}
