import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { test } from "node:test";
import { collectionIndex, collectionIssues, identityKey } from "./collection-identities.mjs";
import { planPublication, projectRoot } from "./publication-policy.mjs";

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
    ["hoopak", "Hoopak", 25, ""], ["schleuder", "Schleuder", 1, ""],
    ["verbrannte-othurendaempfe", "Verbrannte Othurendämpfe", 500, "3W6"], ["niedertracht", "Niedertracht", 250, "blind"],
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
  for (const collection of ["items", "classes", "races", "feats"]) {
    const directory = `data/${collection}`;
    const publicIndex = JSON.parse(plan.files.get(`${directory}/index.json`).content);
    assert.deepEqual(publicIndex, read(`${directory}/index.json`));
    for (const { file, record } of entries(directory)) {
      const published = JSON.parse(plan.files.get(`${directory}/${file}`).content);
      assert.deepEqual(published.aliases, record.aliases);
    }
  }
  assert(!plan.files.has("data/classes/waldlaufer.json"));
  assert(!plan.files.has("data/races/drachenbluetig.json"));
  policy.collections.find(entry => entry.directory === "data/items").files.push("hoopak.json");
  assert.throws(() => planPublication(projectRoot, policy), /Duplicate publication path|duplicate canonical ID/);
});

test("actual public detail-page scripts render every repaired item and merged alias", async () => {
  const plan = planPublication();
  const originalFetch = globalThis.fetch;
  const cases = [
    ...["hoopak", "schleuder", "niedertracht", "verbrannte-othurendaempfe", "schlangengift", "wyvern-gift", "zauberstab-des-dirigierens", "zauberstab-des-feuerwerks"].map(id => ({
      page: "pages/items/item.html", query: `id=${id}`, record: read(`data/items/${id}.json`)
    }))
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
