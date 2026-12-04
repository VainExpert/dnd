import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { collectionIndex } from "./collection-identities.mjs";
import { projectPublic, planPublication } from "./publication-policy.mjs";
import { projectRoot, renderDetailPage, requestCounts } from "./page-test-utils.mjs";

function loaderDom(host = "localhost") {
  const dom = new JSDOM("", { url: `http://${host}/pages/test.html`, runScripts: "outside-only" });
  const source = fs.readFileSync(path.join(projectRoot, "lib.js"), "utf8");
  dom.window.TextDecoder = TextDecoder;
  dom.window.console.warn = () => {};
  dom.window.eval(`${source.replace(/^export /gm, "")}\nwindow.loader = {fetchJson,loadIndex,loadMany,loadCollection,loadRecord,loadCollectionMetadata};`);
  return dom;
}

test("concurrent URL variants share one pending request; later local reads remain fresh", async () => {
  const dom = loaderDom();
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let generation = 1;
  const requests = [];
  dom.window.fetch = async (url, options) => {
    requests.push({ url, options });
    await gate;
    return { ok: true, json: async () => ({ generation }) };
  };
  try {
    const first = dom.window.loader.fetchJson("../data/one.json#first");
    const second = dom.window.loader.fetchJson("http://localhost/data/one.json#second");
    assert.equal(requests.length, 1);
    release();
    assert.deepEqual(await Promise.all([first, second]), [{ generation: 1 }, { generation: 1 }]);
    generation = 2;
    assert.equal((await dom.window.loader.fetchJson("../data/one.json")).generation, 2);
    assert.equal(requests.length, 2);
    assert(requests.every(request => request.options.cache === "no-cache"));
  } finally { dom.window.close(); }
});

test("production requests retain browser caching without retaining stale module data", async () => {
  const dom = loaderDom("dnd.example");
  const modes = [];
  dom.window.fetch = async (_, options) => { modes.push(options.cache); return { ok: true, json: async () => ({}) }; };
  try {
    await dom.window.loader.fetchJson("one.json");
    await dom.window.loader.fetchJson("one.json");
    assert.deepEqual(modes, ["force-cache", "force-cache"]);
  } finally { dom.window.close(); }
});

for (const failure of ["network", "HTTP", "JSON"]) {
  test(`failed ${failure} requests are shared and can be retried`, async () => {
    const dom = loaderDom();
    let attempts = 0;
    dom.window.fetch = async () => {
      attempts++;
      if (attempts === 1 && failure === "network") throw new Error("temporary network failure");
      return {
        ok: attempts !== 1 || failure !== "HTTP", status: 503,
        json: async () => {
          if (attempts === 1 && failure === "JSON") throw new SyntaxError("invalid JSON");
          return { id: "recovered" };
        }
      };
    };
    try {
      const results = await Promise.allSettled([dom.window.loader.fetchJson("one.json"), dom.window.loader.fetchJson("one.json")]);
      assert(results.every(result => result.status === "rejected"));
      assert.equal(attempts, 1);
      assert.equal((await dom.window.loader.fetchJson("one.json")).id, "recovered");
      assert.equal(attempts, 2);
    } finally { dom.window.close(); }
  });
}

test("concurrent collection loads with different concurrency share work and preserve index order", async () => {
  const dom = loaderDom();
  const releases = new Map();
  const counts = new Map();
  dom.window.fetch = async url => {
    const id = path.posix.basename(url, ".json");
    counts.set(id, (counts.get(id) || 0) + 1);
    await new Promise(resolve => releases.set(id, resolve));
    return { ok: true, json: async () => ({ id }) };
  };
  try {
    const first = dom.window.loader.loadMany("../data", ["a.json", "b.json", "c.json"], { concurrency: 3 });
    const second = dom.window.loader.loadMany("http://localhost/data", ["a.json", "b.json", "c.json"], { concurrency: 1 });
    assert.deepEqual([...counts], [["a", 1], ["b", 1], ["c", 1]]);
    for (const id of ["c", "b", "a"]) { releases.get(id)(); await Promise.resolve(); }
    for (const records of await Promise.all([first, second])) {
      assert.deepEqual(Array.from(records, record => record.id), ["a", "b", "c"]);
      assert.deepEqual(Array.from(records, record => record.sourceFile), ["a.json", "b.json", "c.json"]);
    }
  } finally { dom.window.close(); }
});

test("partial collection failures retain survivor order and recover on a later load", async () => {
  const dom = loaderDom();
  let fail = true;
  dom.window.fetch = async url => ({ ok: !fail || !url.endsWith("b.json"), status: 503, json: async () => ({ id: path.posix.basename(url, ".json") }) });
  try {
    const files = ["a.json", "b.json", "c.json"];
    assert.deepEqual(Array.from(await dom.window.loader.loadMany("../data", files), record => record.id), ["a", "c"]);
    fail = false;
    assert.deepEqual(Array.from(await dom.window.loader.loadMany("../data", files), record => record.id), ["a", "b", "c"]);
  } finally { dom.window.close(); }
});

test("record resolution uses compact metadata for IDs, aliases, names and nested filename links", async () => {
  const dom = loaderDom();
  const record = { id: "canonical", name: "Intended Record", aliases: ["old-id"] };
  const index = collectionIndex([{ file: "important/file.json", record }]);
  const calls = [];
  dom.window.fetch = async url => { calls.push(url); return { ok: true, json: async () => url.endsWith("index.json") ? index : record }; };
  try {
    const references = ["canonical", "old-id", "Intended Record", "file.json", "important/file.json"];
    const results = await Promise.all(references.map(ref => dom.window.loader.loadRecord("../data", ref)));
    assert(results.every(result => result.id === "canonical" && result.sourceFile === "important/file.json"));
    assert.equal(calls.length, 2);
    assert.equal(await dom.window.loader.loadRecord("../data", "does-not-exist"), null);
    assert.equal(calls.length, 3, "missing IDs should only request metadata");
  } finally { dom.window.close(); }
});

test("generated publication metadata derives only from approved record identities", () => {
  const schema = { properties: { id: { scalar: true }, name: { scalar: true }, aliases: { items: { scalar: true } } } };
  const records = [
    { id: "public", name: "Visible", aliases: ["old"], gm_notes: "PRIVATE_PAYLOAD_CANARY", text: "unapproved description" },
    { id: "private", name: "PRIVATE_IDENTITY_CANARY", gm_only: true }
  ];
  const entries = records.map((record, index) => ({ file: `${index}.json`, record: projectPublic(record, schema) })).filter(entry => entry.record);
  const compact = JSON.stringify(collectionIndex(entries));
  assert(!compact.includes("CANARY"));
  assert(!compact.includes("description"));
  const plan = planPublication();
  for (const collection of ["items", "spells", "monsters", "pcs"]) {
    const index = JSON.parse(plan.files.get(`data/${collection}/index.json`).content);
    for (const entry of index.entries) {
      assert.deepEqual(Object.keys(entry).sort(), (entry.aliases ? ["aliases", "file", "id", "name"] : ["file", "id", "name"]));
      assert(plan.files.has(`data/${collection}/${entry.file}`));
    }
  }
});

test("actual detail pages fetch one record, retain old links and eliminate duplicate requests", async () => {
  for (const [page, query, name, total] of [
    ["pages/items/item.html", "id=zauberstab-des-feuerwerks", "Zauberstab des Feuerwerks", 2],
    ["pages/items/item.html", "id=grossxaxt", "Großaxt", 2],
    ["pages/zauber/spell.html", "id=brennende-haende", "Brennende Hände", 2],
    ["pages/zauber/spell.html", `id=${encodeURIComponent("Burning Hands")}`, "Brennende Hände", 2],
    ["pages/bestiarium/monster.html", "id=erwachsener-silberdrache", "Ausgewachsener Silberdrache", 3],
    ["pages/bestiarium/monster.html", "id=important/adult-silver-dragon.json", "Ausgewachsener Silberdrache", 3],
    ["pages/bestiarium/npc.html", "id=amalia-scaleheart", "Amalia Scaleheart", 3]
  ]) {
    const { dom, requests, warnings } = await renderDetailPage(page, query);
    try {
      assert.equal(dom.window.document.querySelector("#view h1").textContent, name);
      assert.deepEqual(warnings, []);
      assert.equal(requestCounts(requests).total, total);
      assert.equal(requestCounts(requests).records, 1);
      assert.equal(requestCounts(requests).duplicateCalls, 0);
    } finally { dom.window.close(); }
  }
});

test("the DM catalog imports, saves, and exports edited JSON in the browser", async t => {
  const campaign = "/api/campaigns/demo";
  const jsonResponse = (data, status = 200) => ({ status, ok: status === 200, json: async () => data });
  const requests = [];
  const { dom, warnings } = await renderDetailPage("pages/kampagne/catalog.html", "campaign=demo&group=items", {
    beforeRun(window) {
      window.fetch = async (url, options) => {
        requests.push({ url, options });
        if (url === campaign && options.method === "GET") return jsonResponse({ role: "dm", name: "Demo" });
        if (url === `${campaign}/catalog/items` && options.method === "GET") return jsonResponse([]);
        if (url === `${campaign}/catalog/items/stone-ring` && options.method === "PUT") {
          return jsonResponse({ id: "stone-ring", record: JSON.parse(options.body).record, revision: 1 });
        }
        return jsonResponse({ error: "Unexpected request" }, 404);
      };
    }
  });
  t.after(() => dom.window.close());
  const { window } = dom;
  const element = id => window.document.getElementById(id);
  assert.equal(element("catalogLayout").hidden, false);
  const imported = { name: "Stone Ring", equip_slot: "ring", tags: ["ward"], saving_throws: [{ ability: "wis", dc: 13 }] };
  const file = element("catalogFile");
  Object.defineProperty(file, "files", { value: [{ name: "stone-ring.json", size: 200, text: async () => JSON.stringify(imported) }] });
  file.dispatchEvent(new window.Event("change"));
  await new Promise(resolve => setImmediate(resolve));
  const edited = { ...imported, id: "stone-ring", name: "Silver Stone Ring" };
  const input = element("catalogJson");
  assert.deepEqual(JSON.parse(input.value), { ...imported, id: "stone-ring" });
  input.value = JSON.stringify(edited);
  element("catalogForm").dispatchEvent(new window.Event("submit", { cancelable: true }));
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(JSON.parse(requests.at(-1).options.body), { create: true, revision: 0, record: edited });
  assert.match(element("catalogStatus").textContent, /gespeichert/);
  assert.equal(element("catalogRecords").options[0].textContent, "Silver Stone Ring · Kampagne");
  assert.equal(element("previewCatalogRecord").getAttribute("href"), "../items/item.html?campaign=demo&id=stone-ring");

  let downloaded;
  window.URL.createObjectURL = blob => {
    assert.equal(blob.type, "application/json");
    return "blob:stone-ring";
  };
  window.HTMLAnchorElement.prototype.click = function () { downloaded = this.download; };
  element("downloadCatalogRecord").click();
  assert.equal(downloaded, "stone-ring.json");
  assert.deepEqual(warnings, []);
});

test("campaign catalog previews display the saved data and require DM access", async () => {
  for (const [page, kind, fields] of [
    ["pages/bestiarium/monster.html", "monsters", { ac: 18, hp: { average: 20 } }],
    ["pages/bestiarium/npc.html", "npcs", { background: "Learned magic at sea", notes: "Knows the reef" }],
    ["pages/items/item.html", "items", { equip_slot: "ring", text: "Glows when it rains" }]
  ]) {
    for (const allowed of [true, false]) {
      const { dom, warnings } = await renderDetailPage(page, "campaign=demo&id=homebrew", {
        beforeRun(window) {
          window.DND_PUBLICATION = {};
          const fetchLocal = window.fetch;
          window.fetch = async (url, options) => {
            if (url !== `/api/campaigns/demo/catalog/${kind}/homebrew`) return fetchLocal(url, options);
            return allowed ? { status: 200, ok: true, json: async () => ({ record: { id: "homebrew", name: "DM homebrew", ...fields } }) }
              : { status: 403, ok: false, json: async () => ({ error: "DM required" }) };
          };
        }
      });
      try {
        const view = dom.window.document.getElementById("view");
        if (allowed) {
          assert.equal(view.querySelector("h1")?.textContent, "DM homebrew", kind);
          assert.equal(view.querySelector("a.select")?.getAttribute("href"), `../kampagne/catalog.html?campaign=demo&group=${kind}&id=homebrew`);
        } else {
          assert.match(view.textContent, /Dein Konto darf/);
          assert.equal(view.querySelector("h1"), null);
        }
        assert.deepEqual(warnings, []);
      } finally { dom.window.close(); }
    }
  }
});

test("actual character page reuses each collection and inventory/spell/level-up controls still save correct data", async () => {
  // JSDOM cannot navigate on the page's intentional reload after saving inventory.
  // The test verifies the saved state; browser verification covers the real reload.
  const { dom, requests, warnings } = await renderDetailPage("pages/spieler/pc.html", "id=abraxas");
  const { window } = dom;
  try {
    assert.deepEqual(warnings, []);
    const expected = 4 + ["items", "spells", "classes", "feats"].reduce((sum, collection) => sum + 1 + JSON.parse(fs.readFileSync(path.join(projectRoot, `data/${collection}/index.json`), "utf8")).files.length, 0);
    assert.equal(requestCounts(requests).total, expected);
    assert.equal(requestCounts(requests).duplicateCalls, 0);
    for (const collection of ["items", "spells", "classes", "feats"]) {
      const files = JSON.parse(fs.readFileSync(path.join(projectRoot, `data/${collection}/index.json`), "utf8")).files;
      assert.equal(requests.filter(request => request.url.startsWith(`data/${collection}/`) &&
        !request.url.startsWith("data/classes/subclasses/")).length, files.length + 1);
    }
    const search = window.document.getElementById("pcInvSearch");
    search.value = "Hoopak";
    search.dispatchEvent(new window.Event("input", { bubbles: true }));
    const select = window.document.getElementById("pcInvItem");
    assert.equal(select.options.length, 1);
    select.value = "hoopak";
    window.document.getElementById("pcInvQty").value = "2";
    window.document.getElementById("pcInvAdd").click();
    const inventory = JSON.parse(window.localStorage.getItem("dnd.inventory.v1")).inventories.find(entry => entry.ownerPcId === "abraxas");
    const added = inventory.entries.find(entry => entry.item.id === "hoopak");
    assert.equal(added.qty, 2);
    assert.equal(added.item.name, "Hoopak");
    assert.equal(added.item.priceGp, 25);
    assert(added.item.weight > 0);
    const feat = window.document.getElementById("levelFeatChoice");
    assert(feat.options.length > 50);
    feat.selectedIndex = 1;
    const spell = window.document.querySelector(".level-spell-add");
    assert(spell && spell.options.length > 1);
    spell.selectedIndex = 1;
    window.document.getElementById("useAverageHp").click();
    const draft = JSON.parse(window.localStorage.getItem("dnd.levelup.v1.abraxas"));
    assert.equal(draft.to_level, 4);
    assert.equal(draft.hp_gain, 5);
    assert.equal(draft.hp_after, 24);
    assert.equal(draft.choices.feat.id, feat.value);
    assert(draft.choices.added_spells.some(entry => entry.id === spell.value));
    assert.equal(requestCounts(requests).duplicateCalls, 0);
  } finally { window.close(); }
});

test("player character rules use the approved catalog and preserve sheet state", async () => {
  const saved = JSON.stringify({ inventories: [{ id: "test", ownerPcId: "abraxas", entries: [] }] });
  const { dom, requests } = await renderDetailPage("pages/spieler/pc.html", "id=abraxas&view=player", { beforeRun: window => window.localStorage.setItem("dnd.inventory.v1", saved) });
  try {
    assert.equal(requestCounts(requests).total, 9);
    assert.equal(requestCounts(requests).records, 4);
    assert.equal(requestCounts(requests).duplicateCalls, 0);
    assert.equal(dom.window.document.querySelector("#view h1").textContent, "Abraxas");
    assert.equal(dom.window.document.querySelector("#characterInventoryEditor,#levelUpPanel"), null);
    const { document } = dom.window;
    for (const [type, id] of [["race", "tiefling"], ["class", "zauberer"], ["subclass", "drakonische-zauberei"]]) {
      assert([...document.querySelectorAll("a[data-pc-rule]")].some(link => new URL(link.href).search === `?type=${type}&id=${id}`), type);
    }
    const rule = [...document.querySelectorAll("a[data-pc-rule]")].find(link => link.textContent === "Metamagie");
    assert(rule);
    const dialog = document.getElementById("pcRuleDialog");
    dialog.showModal = () => { dialog.open = true; };
    const notes = document.querySelector("[data-sheet-notes] textarea, #characterEditor textarea");
    notes.value = "Unsaved note";
    rule.click();
    assert(dialog.open);
    assert.match(document.getElementById("pcRuleFrame").src, /feature=Metamagie&embedded=1/);
    assert.equal(notes.value, "Unsaved note");
    assert.equal(dom.window.localStorage.getItem("dnd.inventory.v1"), saved);
  } finally { dom.window.close(); }
});
