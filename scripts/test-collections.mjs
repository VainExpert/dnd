import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { collectionIndex, collectionIssues, identityKey } from "./collection-identities.mjs";
import { planPublication, privateKey, projectRoot } from "./publication-policy.mjs";

// lib.js is also used by the actual detail pages and character importer.
globalThis.location = { hostname: "localhost" };
const library = await import("../lib.js");
const { buildLookupIndex, findEntity, normalizeItem, slugify } = library;
const read = relative => JSON.parse(fs.readFileSync(path.join(projectRoot, relative), "utf8"));
function entries(directory) {
  return read(`${directory}/index.json`).files.map(file => ({ file, record: read(`${directory}/${file}`) }));
}
const collections = ["items", "spells", "pcs", "tables", "classes", "classes/subclasses", "classes/options/metamagic", "races", "feats", "backgrounds", "monsters", "monsters/important", "monsters/npc"];

test("canonical ID checks reject exact, case and link-normalized collisions, independently per collection", () => {
  for (const [first, second] of [["same", "same"], ["Same", "same"], ["flüssig", "flussig"]]) {
    const rows = [{ file: "one.json", record: { id: first } }, { file: "two.json", record: { id: second } }];
    assert.match(collectionIssues(rows).join("\n"), /duplicate canonical ID/);
    assert.throws(() => collectionIndex(rows), /duplicate canonical ID/);
  }
  assert.deepEqual(collectionIssues([{ file: "one.json", record: { id: "same" } }]), []);
  assert.deepEqual(collectionIssues([{ file: "two.json", record: { id: "same" } }]), []);
  assert.match(collectionIssues([{ file: "one.json", record: { id: "one", aliases: ["two"] } }, { file: "two.json", record: { id: "two" } }]).join("\n"), /conflicts with canonical ID/);
  assert.match(collectionIssues([{ file: "one.json", record: { aliases: {} } }]).join("\n"), /aliases must be an array/);
});

test("every indexed collection has unique canonical IDs; image catalogs have unique paths", () => {
  for (const collection of collections) assert.deepEqual(collectionIssues(entries(`data/${collection}`)), [], collection);
  for (const [directory, key] of [["maps", "maps"], ["icons", "icons"]]) {
    const values = read(`data/${directory}/index.json`)[key].map(entry => String(entry.id || entry.file).normalize("NFKC").toLowerCase());
    assert.equal(new Set(values).size, values.length, directory);
  }
  for (const collection of ["items", "classes", "races", "feats"]) {
    const names = entries(`data/${collection}`).map(({ record }) => slugify(record.name));
    assert.equal(new Set(names).size, names.length, `duplicate menu labels in ${collection}`);
  }
});

test("the revised character catalogs include the audited releases and resolve each subclass to its parent", () => {
  const classes = entries("data/classes").map(({ record }) => record);
  const subclasses = entries("data/classes/subclasses").map(({ record }) => record);
  const species = entries("data/races").map(({ record }) => record);
  const classById = new Map(classes.map(record => [record.id, record]));
  const subclassById = new Map(subclasses.map(record => [record.id, record]));
  for (const [source, minimum] of [["XPHB", 12], ["EFA", 1], ["WoW", 13]]) {
    assert(classes.filter(record => record.source_id === source).length >= minimum, source);
  }
  for (const [source, minimum] of [["XPHB", 48], ["EFA", 5], ["FRHoF", 8], ["RHW", 7], ["AU", 8], ["WoW", 37], ["DDBDrops", 1]]) {
    assert(subclasses.filter(record => record.source_id === source).length >= minimum, source);
  }
  for (const [source, minimum] of [["XPHB", 10], ["EFA", 5], ["LFL", 7], ["RHW", 4], ["WoW", 17], ["ABH", 1], ["DDBDrops", 2]]) {
    assert(species.filter(record => record.source_id === source).length >= minimum, source);
  }
  for (const record of classes.filter(record => record.rules_version === "2024")) {
    assert([6, 8, 10, 12].includes(record.hit_die), record.id);
    assert.deepEqual(record.levels.map(row => row.level), Array.from({ length: 20 }, (_, index) => index + 1), record.id);
    assert(record.subclasses.length, record.id);
    if (record.base_class_id) assert(classById.has(record.base_class_id), record.id);
    for (const ref of record.subclasses) {
      assert.equal(subclassById.get(ref.id)?.class_id, record.id, ref.id);
      assert.equal(ref.file, `subclasses/${ref.id}.json`);
    }
  }
  for (const record of subclasses.filter(record => record.rules_version === "2024")) {
    assert(classById.get(record.class_id)?.subclasses.some(ref => ref.id === record.id), record.id);
    assert(record.levels.length && record.levels.every(row => row.features.length), record.id);
    assert(record.source_urls?.includes(record.source_url), record.id);
  }
  assert.equal(classById.get("moench").levels[1].focus_points, 2);
  assert.deepEqual(classById.get("hexenmeister").levels[2].spell_slots, { 2: 2 });
  assert.deepEqual(species.find(record => record.id === "dracthyr").size, ["Medium"]);
  assert.equal(species.find(record => record.id === "dhampir-ravenloft").speed.climb, 35);
});

test("all canonical IDs, merged aliases and filename links resolve to the intended record", () => {
  for (const collection of ["items", "classes", "races", "feats"]) {
    const rows = entries(`data/${collection}`);
    const records = rows.map(({ file, record }) => ({ ...record, sourceFile: file }));
    const lookup = buildLookupIndex(records);
    assert.deepEqual(read(`data/${collection}/index.json`), collectionIndex(rows));
    for (const record of records) {
      for (const ref of [record.id, record.sourceFile, ...(record.aliases || [])]) {
        assert.equal(findEntity(records, ref)?.id, record.id, `${collection}: ${ref}`);
        assert.equal(findEntity(records, { id: ref, name: "stale display name" })?.id, record.id);
      }
      for (const alias of record.aliases || []) assert.equal(lookup.get(slugify(alias))?.id, record.id);
    }
  }
  const ambiguous = [{ id: "proper", name: "Other" }, { id: "other", name: "Proper", aliases: ["proper"] }];
  for (const rows of [ambiguous, [...ambiguous].reverse()]) {
    assert.equal(findEntity(rows, "proper")?.id, "proper");
    assert.equal(buildLookupIndex(rows).get("proper").id, "proper");
  }
});

test("copy errors now open distinct existing item payloads", () => {
  const expected = [
    ["hoopak", "Hoopak", 25, "Speziell"], ["schleuder", "Schleuder", 1, ""],
    ["verbrannte-othurendaempfe", "Verbrannte Othurendämpfe", 500, "3W6"], ["niedertracht", "Niedertracht", 250, "Zustand Blind"],
    ["wyvern-gift", "Wyvern-Gift", 1200, "7W6"], ["schlangengift", "Schlangengift", 200, "3W6"],
    ["zauberstab-des-feuerwerks", "Zauberstab des Feuerwerks", 50, "7 Ladungen"],
    ["zauberstab-des-dirigierens", "Zauberstab des Dirigierens", 50, "3 Ladungen"]
  ];
  for (const [id, name, price, text] of expected) {
    const raw = read(`data/items/${id}.json`);
    assert.equal(raw.id, id); assert.equal(raw.name, name);
    assert.equal(raw.price.amount, price); assert(raw.text.includes(text), id);
    assert.equal(normalizeItem(raw).id, id);
    assert.equal(identityKey(id), slugify(id));
  }
});

test("publication keeps aliases and excludes merged duplicate files; duplicate IDs stop publication", () => {
  const policy = read("publication/manifest.json");
  const plan = planPublication();
  for (const collection of ["items", "classes", "classes/subclasses", "races", "feats"]) {
    const directory = `data/${collection}`;
    const publicIndex = JSON.parse(plan.files.get(`${directory}/index.json`).content);
    const localIndex = read(`${directory}/index.json`);
    assert.deepEqual(publicIndex.files, localIndex.files);
    assert.deepEqual(publicIndex.entries, localIndex.entries);
    assert.deepEqual(publicIndex.aliases ?? {}, Object.fromEntries(Object.entries(localIndex.aliases ?? {}).filter(([alias]) => !privateKey(alias))));
    for (const { file, record } of entries(directory)) {
      const published = JSON.parse(plan.files.get(`${directory}/${file}`).content);
      assert.deepEqual(published.aliases, record.aliases);
    }
  }
  assert(!plan.files.has("data/classes/waldlaufer.json"));
  assert(!plan.files.has("data/races/drachenbluetig.json"));
  const spells = JSON.parse(plan.files.get("data/spells/index.json").content);
  assert.equal(findEntity(spells.entries, "Fire Bolt")?.name, "Feuerpfeil");
  const archer = JSON.parse(plan.files.get("data/classes/subclasses/arcane-archer.json").content);
  assert(archer.levels.some(row => row.level === 10 && row.features.includes("Allzeit bereiter Schuss")));
  const dragonborn = JSON.parse(plan.files.get("data/races/drachenbluetige.json").content);
  assert(dragonborn.choice_sets.some(choice => choice.options?.length === 10));
  policy.collections.find(entry => entry.directory === "data/items").files.push("hoopak.json");
  assert.throws(() => planPublication(projectRoot, policy), /Duplicate publication path|duplicate canonical ID/);
});

test("actual public detail-page scripts render every repaired item and merged alias", async () => {
  const plan = planPublication();
  const originalFetch = globalThis.fetch;
  const cases = [
    ...["hoopak", "schleuder", "niedertracht", "verbrannte-othurendaempfe", "schlangengift", "wyvern-gift", "zauberstab-des-dirigierens", "zauberstab-des-feuerwerks"].map(id => ({
      page: "pages/items/item.html", query: `id=${id}`, record: read(`data/items/${id}.json`)
    })),
    { page: "pages/charakteroptionen/option.html", query: "type=class&id=kaempfer", record: read("data/classes/kaempfer.json") },
    { page: "pages/charakteroptionen/option.html", query: "type=subclass&id=arcane-archer", record: read("data/classes/subclasses/arcane-archer.json") },
    { page: "pages/charakteroptionen/option.html", query: "type=race&id=dracthyr", record: read("data/races/dracthyr.json") }
  ];
  for (const [collection, kind] of [["items", "item"], ["classes", "class"], ["races", "race"], ["feats", "feat"]]) {
    for (const { record } of entries(`data/${collection}`)) {
      for (const alias of record.aliases || []) {
        cases.push({
          page: kind === "item" ? "pages/items/item.html" : "pages/charakteroptionen/option.html",
          query: `${kind === "item" ? "" : `type=${kind}&`}id=${encodeURIComponent(alias)}`,
          record
        });
      }
    }
  }
  try {
    for (const { page, query, record } of cases) {
      const location = { hostname: "localhost", pathname: `/${page}`, search: `?${query}` };
      globalThis.location = location;
      const warnings = [];
      const console = { warn: (...args) => warnings.push(args), error: (...args) => warnings.push(args) };
      globalThis.fetch = async url => {
        const relative = path.posix.normalize(path.posix.join(path.posix.dirname(page), String(url).split("?")[0]));
        const payload = plan.files.get(relative)?.content;
        assert(payload, `unpublished data requested: ${relative}`);
        return { ok: true, json: async () => JSON.parse(payload) };
      };
      const elements = { title: { textContent: "" }, view: { innerHTML: "" } };
      const html = plan.files.get(page).content.toString();
      const module = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/^\s*import[^\n]*;\s*$/gm, "");
      const context = vm.createContext({ ...library, console, location, URLSearchParams, fetch: globalThis.fetch, document: { getElementById: id => elements[id] } });
      await new vm.Script(`(async () => { ${module} })()`, { filename: page }).runInContext(context);
      assert.equal(elements.title.textContent, record.name, `${page}?${query}`);
      assert(elements.view.innerHTML.includes(`<h1>${library.escapeHtml(record.name)}</h1>`));
      assert.deepEqual(warnings, [], `${page}?${query}`);
    }
  } finally {
    globalThis.fetch = originalFetch;
    globalThis.location = { hostname: "localhost" };
  }
});
