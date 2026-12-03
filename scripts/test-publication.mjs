import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { test } from "node:test";
import { checkPublication } from "./check-publication.mjs";
import { planPublication, projectPublic, projectRoot, readJson, safeRelative } from "./publication-policy.mjs";
import { mapGridDimensions, matchesCatalogSearch } from "../campaign-map.js";
import { sheetProgress, sheetStartingResources } from "../character-sheet.js";
import { renderDetailPage } from "./page-test-utils.mjs";

const scalar = { scalar: true };
const itemSchema = { properties: {
  id: scalar, name: scalar, text: scalar, price: { properties: { currency: scalar } },
  effects: { items: { properties: { name: scalar, text: scalar } } },
  info: { properties: { label: scalar, detail: scalar } }
} };

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dnd-publication-"));
  const write = (relative, value) => {
    const target = path.join(root, relative);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, typeof value === "string" ? value : JSON.stringify(value));
  };
  const policy = {
    version: 1,
    staticFiles: ["index.html", "app.js", "nav.js"],
    content: [{ group: "Start", title: "Home", path: "content/home.md" }],
    collections: [
      { directory: "data/items", files: ["safe.json", "hidden.json"], schema: itemSchema },
      { directory: "data/tables", files: ["safe.json"], schema: { properties: { name: scalar, entries: { items: scalar } } } }
    ],
    assetCatalogs: [{ directory: "data/maps", assetDirectory: "assets/maps", key: "maps", files: ["public.png", "hidden.png"], schema: { properties: { file: scalar, title: scalar } } }],
    assetFiles: ["assets/maps/public.png", "assets/maps/hidden.png"]
  };
  write("publication/manifest.json", policy);
  write("index.html", '<!doctype html><html><head></head><body><a href="./index.html#content/home.md">Home</a><a href="./pages/werkzeuge/gm-screen.html">GM</a><script src="./app.js"></script></body></html>');
  write("app.js", 'fetch("data/search-index.json");\n');
  write("nav.js", "// navigation");
  write("content/home.md", "# Home\nPublic introduction.\n<!-- PRIVATE:START -->\nGM: hidden plot\n<!-- PRIVATE:END -->\n");
  write("data/items/safe.json", { id: "safe", name: "Player item", text: "Public description", price: { currency: "GM" }, gm_notes: "PRIVATE_SENTINEL_ROOT", info: { label: "Public label", secret_payload: "PRIVATE_SENTINEL_NESTED", unapproved_future_field: "PRIVATE_SENTINEL_UNKNOWN" }, effects: [{ name: "Known", text: "Public mechanics" }, { name: "Secret", text: "PRIVATE_SENTINEL_ARRAY", gmOnly: true }] });
  write("data/items/hidden.json", { id: "hidden", name: "PRIVATE_SENTINEL_RECORD", visibility: "gm" });
  write("data/items/gm/curse.json", { text: "Fluch: A completely private curse that players must never receive." });
  write("data/items/unapproved.json", { text: "PRIVATE_SENTINEL_FILE" });
  write("data/tables/safe.json", { name: "Public table", entries: ["Allowed", "GM: PRIVATE_SENTINEL_TABLE"] });
  write("data/tables/tables-data.js", "PRIVATE_SENTINEL_STALE_BUNDLE");
  write("data/maps/index.json", { maps: [{ title: "Public map", file: "public.png" }, { title: "Secret map", file: "hidden.png", visibleToPlayers: false }] });
  write("assets/maps/public.png", "PUBLIC_IMAGE");
  write("assets/maps/hidden.png", "PRIVATE_IMAGE");
  const out = path.join(root, "output");
  const plan = planPublication(root, policy);
  function materialize() {
    for (const [relative, entry] of plan.files) {
      const target = path.join(out, relative);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, entry.source ? fs.readFileSync(entry.source) : entry.content);
    }
  }
  function cleanup() {
    const resolved = fs.realpathSync(root);
    if (!resolved.startsWith(fs.realpathSync(os.tmpdir()) + path.sep) || !path.basename(resolved).startsWith("dnd-publication-")) throw new Error("Unsafe test cleanup");
    fs.rmSync(resolved, { recursive: true });
  }
  return { root, out, policy, plan, write, materialize, cleanup };
}

test("publication strips nested secrets, future fields and hidden records; rebuilds indexes and bundles", () => {
  const f = fixture();
  try {
    f.materialize();
    assert.equal(checkPublication(f.out, f.plan).fileCount, f.plan.files.size);
    const payload = [...f.plan.files.values()].filter(entry => entry.content).map(entry => entry.content.toString()).join("\n");
    assert.doesNotMatch(payload, /PRIVATE_SENTINEL|hidden plot|content\/lore\/gm|gm-screen/);
    assert.equal(JSON.parse(f.plan.files.get("data/items/safe.json").content).price.currency, "GM");
    assert.deepEqual(JSON.parse(f.plan.files.get("data/items/index.json").content).files, ["safe.json"]);
    assert(f.plan.files.has("assets/maps/public.png"));
    assert(!f.plan.files.has("assets/maps/hidden.png"));
    assert(!f.plan.files.has("data/items/gm/curse.json"));
    assert(!f.plan.files.has("data/items/unapproved.json"));
    const search = JSON.parse(f.plan.files.get("data/search-index.json").content);
    assert.deepEqual(search.pages.map(entry => entry.path), ["content/home.md"]);
    assert.equal(search.pages[0].title, "Home");
    assert.doesNotMatch(search.pages[0].text, /hidden plot|PRIVATE/);
    assert.match(fs.readFileSync(path.join(f.root, "data/items/gm/curse.json"), "utf8"), /private curse/);
  } finally { f.cleanup(); }
});

test("checker rejects copied GM files and tampering with an approved output file", () => {
  const f = fixture();
  try {
    f.materialize();
    const extra = path.join(f.out, "data/items/gm/curse.json");
    fs.mkdirSync(path.dirname(extra), { recursive: true });
    fs.copyFileSync(path.join(f.root, "data/items/gm/curse.json"), extra);
    assert.throws(() => checkPublication(f.out, f.plan), /Private output path|Unapproved output file/);
    fs.unlinkSync(extra);
    fs.writeFileSync(path.join(f.out, "data/items/safe.json"), JSON.stringify({ name: "Player item", gm_notes: "LEAK" }));
    assert.throws(() => checkPublication(f.out, f.plan), /approved public projection|Private field/);
  } finally { f.cleanup(); }
});

test("publication rejects duplicate canonical IDs in different approved files", () => {
  const f = fixture();
  try {
    f.write("data/items/copy.json", { id: "SAFE", name: "A different record with the same ID" });
    f.policy.collections[0].files.push("copy.json");
    assert.throws(() => planPublication(f.root, f.policy), /duplicate canonical ID "safe"/);
  } finally { f.cleanup(); }
});

test("a private payload pasted into an approved source still fails publication", () => {
  const f = fixture();
  try {
    f.write("content/home.md", "# Home\nFluch: A completely private curse that players must never receive.\n");
    const plan = planPublication(f.root, f.policy);
    f.materialize();
    fs.writeFileSync(path.join(f.out, "content/home.md"), plan.files.get("content/home.md").content);
    assert.throws(() => checkPublication(f.out, plan), /Private source payload/);
  } finally { f.cleanup(); }
});

test("the English curse heading keeps its shared introduction public and protects later curse lines", () => {
  const f = fixture();
  try {
    const introduction = "This public introduction describes the appearance of the item.";
    const privateLine = "Only the DM receives the substantive second line of this curse.";
    f.write("data/items/gm/curse.json", { text: `${introduction}\nCurse. This section belongs to the DM only.\n${privateLine}` });
    f.write("data/items/safe.json", { id: "safe", name: "Player item", text: introduction });
    f.materialize();
    const publicFile = path.join(f.out, "data/items/safe.json");
    const plan = planPublication(f.root, f.policy);
    fs.writeFileSync(publicFile, plan.files.get("data/items/safe.json").content);
    assert.equal(checkPublication(f.out, plan).fileCount, plan.files.size);
    f.write("data/items/safe.json", { id: "safe", name: "Player item", text: privateLine });
    const unsafe = planPublication(f.root, f.policy);
    fs.writeFileSync(publicFile, unsafe.files.get("data/items/safe.json").content);
    assert.throws(() => checkPublication(f.out, unsafe), /Private source payload/);
  } finally { f.cleanup(); }
});

test("the public character schema retains the English skill bonuses used by catalog modifiers", () => {
  const manifest = readJson(projectRoot, "publication/manifest.json");
  const { schema } = manifest.collections.find(collection => collection.directory === "data/pcs");
  const skills = { "Sleight of Hand": 4, Fingerfertigkeit: 3, Perception: 0, gm_bonus: 10 };
  const projected = projectPublic({ character: { skills } }, schema);
  assert.deepEqual(projected.character.skills, { "Sleight of Hand": 4, Fingerfertigkeit: 3, Perception: 0 });
});

test("public creature summaries omit mechanics after catalog enrichment", () => {
  const manifest = readJson(projectRoot, "publication/manifest.json");
  for (const collection of manifest.collections.filter(entry => ["data/monsters", "data/monsters/npc"].includes(entry.directory))) {
    const row = { name: "Creature", actions: [{ rolls: [{ kind: "save", dc: 14 }], damage: [{ type: "cold", dice: "2d8" }] }],
      spellcasting: [{ rolls: [{ kind: "attack", bonus: 7 }] }] };
    assert.deepEqual(projectPublic(row, collection.schema), { name: "Creature" });
  }
});

test("the public asset schemas retain tags, image sizes, and map grid metadata", () => {
  const manifest = readJson(projectRoot, "publication/manifest.json");
  const mapSchema = manifest.assetCatalogs.find(catalog => catalog.key === "maps").schema;
  const iconSchema = manifest.assetCatalogs.find(catalog => catalog.key === "icons").schema;
  const map = readJson(projectRoot, "data/maps/index.json").maps
    .find(row => row.file.startsWith("TempleOfSages/"));
  const projected = projectPublic(map, mapSchema);
  assert.deepEqual(mapGridDimensions(projected), { columns: 44, rows: 34 });
  assert.equal(projected.grid_size_source, "publisher");
  assert(projected.tags.includes("temple"));
  assert.deepEqual(projected.image_size, map.image_size);
  assert.equal(mapGridDimensions({ file: "error-23x16.jpg", grid_size: null }), null);
  assert.deepEqual(mapGridDimensions({ file: "legacy-23x16.jpg" }), { columns: 23, rows: 16 });
  assert.deepEqual(mapGridDimensions({ grid_size: { columns: 11, rows: 8.5 } }), { columns: 11, rows: 8.5 });

  const icon = readJson(projectRoot, "data/icons/index.json").icons.find(row => row.file === "npcs/MarloweAvon.png");
  const publishedIcon = projectPublic(icon, iconSchema);
  assert.equal(publishedIcon.title, "Marlowe Avon");
  assert.equal(publishedIcon.size, "small");
  assert(publishedIcon.tags.includes("top-down"));
  assert.deepEqual(publishedIcon.image_size, icon.image_size);
  assert(matchesCatalogSearch("bard small", [publishedIcon.title, ...publishedIcon.tags]));
});

function renderVtt(query, beforeRun) {
  const librarySource = ["lib.js", "campaign-client.js", "campaign-map.js"]
    .map(file => fs.readFileSync(path.join(projectRoot, file), "utf8")).join("\n");
  return renderDetailPage("pages/werkzeuge/vtt-map.html", new URLSearchParams(query), { librarySource, beforeRun(window) {
    const dialog = window.document.getElementById("assetLabelDialog");
    dialog.showModal = () => { dialog.open = true; };
    dialog.close = () => { dialog.open = false; dialog.dispatchEvent(new window.Event("close")); };
    beforeRun?.(window);
  } });
}

test("the VTT fits a catalog grid, preserves a manual grid, and searches across tags", async () => {
  const map = readJson(projectRoot, "data/maps/index.json").maps.find(row => row.file.startsWith("Underwater/UnderwaterCity"));
  const { dom, warnings } = await renderVtt({ map: map.file }, window => {
    window.document.getElementById("mapWrap").getBoundingClientRect = () => ({ width: 1200, height: 900 });
  });
  try {
    const { document, Event } = dom.window;
    assert.deepEqual(warnings, []);
    assert.match(document.getElementById("mapSelect").selectedOptions[0].textContent, /50×99/);
    const change = id => document.getElementById(id).dispatchEvent(new Event("input"));
    const fit = () => document.getElementById("mapImg").dispatchEvent(new Event("load"));
    fit();
    const cell = document.getElementById("gridSizeInput");
    assert(Number(cell.value) > 8 && Number(cell.value) < 9);
    cell.value = "42";
    change("gridSizeInput");
    fit();
    assert.equal(cell.value, "42");
    document.getElementById("mapSearch").value = "temple stone";
    change("mapSearch");
    assert([...document.getElementById("mapSelect").options].some(option => option.value.startsWith("TempleOfSages/")));
    document.getElementById("iconSearch").value = "Marlowe top down";
    change("iconSearch");
    assert(document.querySelector('[data-icon="npcs/MarloweAvon.png"]'));
  } finally { dom.window.close(); }
});

test("VTT edits remain searchable across reloads while preserving asset paths", async t => {
  const file = readJson(projectRoot, "data/maps/index.json").maps[0].file;
  const iconSelector = '[data-icon="npcs/MarloweAvon.png"]';
  const storage = "dnd.vttAssetLabels.v1";
  const { dom, warnings } = await renderVtt({ map: file });
  t.after(() => dom.window.close());
  const { document, Event, localStorage } = dom.window;
  const field = id => document.getElementById(id);
  const fill = (id, value) => {
    field(id).value = value;
    field(id).dispatchEvent(new Event("input"));
  };
  const edit = (button, title, tags) => {
    field(button).click();
    assert(field("assetLabelDialog").open);
    field("assetLabelTitle").value = title;
    field("assetLabelTags").value = tags;
    field("assetLabelForm").dispatchEvent(new Event("submit", { cancelable: true }));
    assert(!field("assetLabelDialog").open);
  };
  assert.deepEqual(warnings, []);
  edit("editMapLabels", "Silver Guild", "evensong, evensong\nward");
  fill("mapSearch", "evensong ward");
  assert.equal(field("mapSelect").selectedOptions[0].value, file);
  assert.match(field("mapSelect").selectedOptions[0].textContent, /Silver Guild/);
  fill("iconSearch", "Marlowe");
  document.querySelector(iconSelector).click();
  edit("editIconLabels", "Silver <Bard>", "evensong, bard");
  fill("iconSearch", "evensong bard");
  assert.equal(document.querySelector(iconSelector).title, "Silver <Bard>");

  const reload = await renderVtt({ map: file, view: "player" }, window => window.localStorage.setItem(storage, localStorage.getItem(storage)));
  t.after(() => reload.dom.window.close());
  const page = reload.dom.window.document;
  assert.equal(page.getElementById("mapImg").alt, "Silver Guild");
  assert.equal(page.getElementById("editMapLabels").hidden, true);
  assert.equal(page.getElementById("iconLabelControls").hidden, true);
  const search = page.getElementById("iconSearch");
  search.value = "evensong bard";
  search.dispatchEvent(new reload.dom.window.Event("input"));
  assert.equal(page.querySelector(iconSelector).title, "Silver <Bard>");
});

test("the shared VTT editor submits campaign labels for a DM and hides editing in the player view", async t => {
  const id = readJson(projectRoot, "data/maps/index.json").maps[0].file;
  const updates = [];
  let saved = { kind: "map", id, title: "Guild Meeting", tags: ["meeting"], revision: 1 };
  const render = player => renderVtt({ map: id, campaign: "demo" }, window => {
    const catalogFetch = window.fetch;
    window.fetch = async (url, options) => {
      if (!url.startsWith("/api/")) return catalogFetch(url, options);
      let payload;
      if (url.endsWith("/asset-labels")) {
        if (options.method === "PUT") {
          const edit = JSON.parse(options.body);
          updates.push(edit);
          saved = { ...edit, revision: edit.revision + 1 };
          payload = saved;
        } else payload = [saved];
      } else if (url === "/api/campaigns/demo") payload = { characters: [] };
      else payload = { id, name: saved.title, objects: [], assetLabels: saved, ...(!player ? { revision: 0 } : {}) };
      return { ok: true, json: async () => payload };
    };
  });
  const dm = await render(false);
  t.after(() => dm.dom.window.close());
  const doc = dm.dom.window.document;
  assert.deepEqual(dm.warnings, []);
  doc.getElementById("editMapLabels").click();
  assert.equal(doc.getElementById("assetLabelTags").value, "meeting");
  doc.getElementById("assetLabelTitle").value = "Council Meeting";
  doc.getElementById("assetLabelForm").dispatchEvent(new dm.dom.window.Event("submit", { cancelable: true }));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(updates, [{ kind: "map", id, title: "Council Meeting", tags: ["meeting"], revision: 1 }]);
  assert.equal(doc.getElementById("mapImg").alt, "Council Meeting");
  const player = await render(true);
  t.after(() => player.dom.window.close());
  assert.deepEqual(player.warnings, []);
  assert.equal(player.dom.window.document.getElementById("mapImg").alt, "Council Meeting");
  assert(player.dom.window.document.getElementById("editMapLabels").hidden);
});

test("the character sheet manages HP and saves campaign or standalone notes", async t => {
  const raw = readJson(projectRoot, "data/pcs/abraxas.json");
  const profile = { hp: { hp: 7, temp_hp: 2, revision: 3 }, progress: sheetProgress(raw), className: "Sorcerer",
    resources: { ...sheetStartingResources(raw), revision: 2 }, consumables: [], starting: [] };
  const settle = () => new Promise(resolve => setImmediate(resolve));
  const actions = [];
  let sharedProfile = { ...profile, notes: { text: "Ask about the guild.\nCheck the stables.", revision: 1 } };
  const shared = await renderDetailPage("pages/spieler/pc.html", "id=abraxas&campaign=demo&sheet=1", { beforeRun(window) {
    const fetchCatalog = window.fetch;
    window.fetch = async (url, options) => {
      if (url !== "/api/campaigns/demo/sheet/abraxas") return fetchCatalog(url, options);
      if (options.method === "PATCH") {
        const action = JSON.parse(options.body);
        actions.push(action);
        if (action.action === "restore-hp") sharedProfile.hp = { ...profile.hp, hp: profile.progress.maxHp, revision: 4 };
        if (action.action === "notes") {
          if (action.notesRevision !== sharedProfile.notes.revision) return { ok: false, status: 409, json: async () => ({}) };
          sharedProfile.notes = { text: action.text, revision: action.notesRevision + 1 };
        }
      }
      return { ok: true, json: async () => structuredClone(sharedProfile) };
    };
  } });
  t.after(() => shared.dom.window.close());
  const restore = '[data-sheet-action="restore-hp"]';
  const doc = shared.dom.window.document;
  assert.deepEqual(shared.warnings, []);
  assert(doc.getElementById("printSheet"));
  const notes = doc.getElementById("characterNotes");
  assert.equal(notes.value, sharedProfile.notes.text);
  const draft = "Ask about the guild.\nMeet the ferryman.";
  notes.value = draft;
  doc.querySelector(restore).click();
  await settle();
  assert.equal(actions[0].action, "restore-hp");
  assert.deepEqual([actions[0].hpRevision, actions[0].resourceRevision], [3, 2]);
  assert.match(doc.getElementById("characterEditor").textContent, /Trefferpunkte 19 \/ 19/);
  assert.equal(doc.querySelector("[data-live-sheet-hp]").textContent, "19 / 19");
  assert.equal(notes.value, draft);
  doc.querySelector('[data-sheet-notes] button').click();
  await settle();
  assert.deepEqual(actions[1], { action: "notes", text: draft, notesRevision: 1 });
  assert.match(doc.querySelector('[data-sheet-note-status]').textContent, /gespeichert/);
  sharedProfile.notes = { text: "Updated from another tab", revision: 3 };
  notes.value = "My unsaved draft";
  doc.querySelector('[data-sheet-notes] button').click();
  await settle();
  assert.equal(notes.value, "My unsaved draft");
  assert.match(doc.querySelector('[data-sheet-note-status]').textContent, /neu laden/);
  shared.dom.window.confirm = () => true;
  doc.querySelector('[data-sheet-refresh]').click();
  await settle();
  assert.equal(notes.value, "Updated from another tab");

  const storage = "dnd.editableSheet.v1.abraxas";
  const local = await renderDetailPage("pages/spieler/pc.html", "id=abraxas&sheet=1", {
    beforeRun: window => window.localStorage.setItem(storage, JSON.stringify(profile))
  });
  t.after(() => local.dom.window.close());
  assert.deepEqual(local.warnings, []);
  const localDoc = local.dom.window.document;
  assert.equal(localDoc.getElementById("characterNotes").value, "");
  localDoc.getElementById("characterNotes").value = "Local character notes";
  localDoc.querySelector('[data-sheet-notes] button').click();
  await settle();
  localDoc.querySelector('[data-sheet-action="rest"][data-kind="long"]').click();
  await settle();
  const saved = JSON.parse(local.dom.window.localStorage.getItem(storage));
  assert.equal(saved.hp.hp, profile.progress.maxHp);
  assert.equal(saved.hp.temp_hp, 0);
  assert.deepEqual(saved.notes, { text: "Local character notes", revision: 1 });
});

test("traversal, encoded private paths and private file approvals are rejected", () => {
  for (const value of ["../secret.json", "data/items/gm/item.json", "assets/maps/map.gm.png", "data/items/%67%6d/item.json", "/etc/passwd"]) {
    assert.throws(() => safeRelative(value));
  }
  const f = fixture();
  try {
    f.policy.collections[0].files.push("gm/curse.json");
    assert.throws(() => planPublication(f.root, f.policy), /Private path/);
    f.write("content/home.md", "# Home\n<!-- PRIVATE:START -->Never close this block");
    assert.throws(() => planPublication(f.root, { ...f.policy, collections: f.policy.collections.slice(1) }), /Unclosed/);
  } finally { f.cleanup(); }
});

test("visibility aliases remove private records even when nested in approved arrays", () => {
  const schema = { items: itemSchema };
  const projected = projectPublic([
    { name: "Visible", info: { label: "Public", detail: "[GM] nested leak" } },
    { name: "GM only", gm_only: true }, { name: "DM only", dmOnly: true },
    { name: "Hidden", hidden: true }, { name: "Invisible", player_visible: false },
    { name: "Private", audience: "private" }, { name: "Private", public: false }
  ], schema);
  assert.deepEqual(projected, [{ name: "Visible", info: { label: "Public" } }]);
});

test("published creature summaries retain a usable type after GM statistics are removed", async () => {
  const policy = readJson(projectRoot, "publication/manifest.json");
  const collection = policy.collections.find(entry => entry.directory === "data/monsters");
  const projected = projectPublic(readJson(projectRoot, "data/monsters/important/aarakocra.json"), collection.schema);
  assert(!Object.hasOwn(projected, "ac"));
  assert(!Object.hasOwn(projected, "hp"));
  const previousLocation = globalThis.location;
  try {
    globalThis.location = { hostname: "localhost" };
    const { normalizeMonster } = await import("../lib.js");
    const creature = normalizeMonster(projected);
    assert.equal(creature.name, "Aarakocra");
    assert.equal(creature.type.type, "Elementar");
  } finally {
    if (previousLocation === undefined) delete globalThis.location;
    else globalThis.location = previousLocation;
  }
});
