import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { projectRoot, renderDetailPage } from "./page-test-utils.mjs";
import { projectPublic } from "./publication-policy.mjs";

const page = "pages/bestiarium/bestiary.html";
const read = relative => JSON.parse(fs.readFileSync(path.join(projectRoot, relative), "utf8"));
const records = read("data/monsters/index.json").files.map(file => ({ file, record: read(`data/monsters/${file}`) }));
const siteRecord = { name: "Testmonster", size: "Medium", type: "humanoid", ac: 10, hp: { average: 1 }, speed: {}, abilities: {} };
const values = (document, id) => [...document.getElementById(id).options].map(option => option.value);
const names = document => [...document.querySelectorAll("#grid .mini-title a")].map(link => link.textContent);

test("the translated Goblinkrieger keeps the old detail link and dice formulas", async () => {
  const { dom, warnings } = await renderDetailPage("pages/bestiarium/monster.html", "id=goblin");
  try {
    const view = dom.window.document.getElementById("view");
    assert.deepEqual(warnings, []);
    assert.equal(view.querySelector("h1").textContent, "Goblinkrieger");
    assert.match(view.textContent, /Nahkampfangriffswurf: \+4, Reichweite 1,5 m/);
    assert.match(view.textContent, /Bewegungsrate: Gehen 9 m/);
    const rolls = [...view.querySelectorAll('a[href*="dice.html"]')].map(link => new URL(link.href).searchParams.get("expr"));
    for (const formula of ["1d20+4", "1d6+2", "1d4"]) assert(rolls.includes(formula), formula);
  } finally { dom.window.close(); }
});

function select(window, id, value){
  const control = window.document.getElementById(id);
  control.value = value;
  assert.equal(control.value, value, `missing ${id} option ${value}`);
  control.dispatchEvent(new window.Event("change", { bubbles: true }));
}

function search(window, value){
  const control = window.document.getElementById("q");
  control.value = value;
  control.dispatchEvent(new window.Event("input", { bubbles: true }));
}

async function fixturePage(fixture, { publicSite = false } = {}){
  return renderDetailPage(page, "", { beforeRun(window){
    window.DND_PUBLICATION = publicSite ? {} : undefined;
    window.fetch = async url => {
      const filename = new URL(url, window.location.href).pathname.split("/").pop();
      const payload = filename === "index.json" ? { files: fixture.map((_, index) => `${index}.json`) } : fixture[Number(filename.replace(".json", ""))];
      assert(payload, `unexpected fixture request ${url}`);
      return { ok: true, json: async () => JSON.parse(JSON.stringify(payload)) };
    };
  } });
}

test("size aliases and challenge-rating representations normalize in both monster schemas", () => {
  const dom = new JSDOM("", { url: "http://localhost/", runScripts: "outside-only" });
  dom.window.TextDecoder = TextDecoder;
  dom.window.eval(fs.readFileSync(path.join(projectRoot, "lib.js"), "utf8").replace(/^export /gm, "") + "\nwindow.normalize = normalizeMonster;");
  try {
    const normalize = dom.window.normalize;
    for (const base of [siteRecord, { name: "Legacy", "armor-class": { value: 10 }, "hit-points": { value: 1 } }]) {
      for (const size of ["Mittelgroß", "mittelgross", " Mittel ", " medium ", "MEDIUM", "MiTtElGrOß"]) {
        assert.equal(normalize({ ...base, size }).size, "Mittel", size);
      }
      for (const [size, expected] of [["Tiny", "Winzig"], ["Small", "Klein"], ["Large", "Groß"], ["Huge", "Riesig"], ["Gargantuan", "Gigantisch"], [" Variable ", "Variable"]]) {
        assert.equal(normalize({ ...base, size }).size, expected);
      }
      for (const [challenge, expected] of [[0, "0"], [14, "14"], [" 1/4 ", "1/4"], [{ cr: 12, xp: 8400, proficiency_bonus: 4 }, "12"], ["--", "—"], ["—", "—"]]) {
        assert.equal(normalize({ ...base, challenge }).challenge.cr, expected);
      }
      const preserved = normalize({ ...base, challenge: { cr: "12", xp: 8400, proficiency_bonus: 4 } }).challenge;
      assert.equal(preserved.xp, 8400);
      assert.equal(preserved.proficiency_bonus, 4);
      assert.equal(normalize({ ...base, type: " swarm " }).type.type, "Schwarm");
      const authored = normalize({ ...base, type: "monster", type_data: { type: "fey", tags: ["goblinoid"] } });
      assert.equal(authored.type.type, "Feenwesen");
      assert.deepEqual(Array.from(authored.type.tags), ["goblinoid"]);
      assert.equal(normalize({ ...base, challenge_rating: 0 }).challenge.cr, "0");
      assert.equal(normalize(base).challenge.cr, "");
    }
  } finally { dom.window.close(); }
});

test("English Medium records and the revised Aarakocra use combined filters", async () => {
  const affected = records.filter(({ record }) => record.size === "Medium");
  assert(affected.length > 0);
  const aarakocra = records.find(({ file }) => file === "important/aarakocra.json").record;
  assert.equal(aarakocra.rules_version, "2024");
  assert.equal(aarakocra.type.type, "elemental");
  const { dom, warnings } = await renderDetailPage(page, "");
  const { window } = dom;
  const { document } = window;
  try {
    assert.deepEqual(warnings, []);
    assert.equal(names(document).length, records.length);
    select(window, "size", "Mittel");
    const mediumNames = names(document);
    for (const { record } of affected) assert(mediumNames.includes(record.name), `${record.name} omitted from Mittel`);
    assert(mediumNames.includes("Aarakocra"));
    assert(!values(document, "size").includes("Mittelgroß"));
    assert(!values(document, "size").includes("Medium"));
    assert.deepEqual(values(document, "size"), ["", "Winzig", "Klein", "Mittel", "Groß", "Riesig", "Gigantisch"]);

    search(window, "  AARAKOCRA  ");
    select(window, "type", "Elementar");
    select(window, "cr", "1/4");
    assert.deepEqual(names(document), ["Aarakocra"]);
    assert.equal(document.querySelector("#grid .mini-title a").getAttribute("href"), "./monster.html?id=aarakocra");
    for (const [id, wrongValue, correctValue] of [["size", "Klein", "Mittel"], ["type", "Drache", "Elementar"], ["cr", "1/2", "1/4"]]) {
      select(window, id, wrongValue);
      assert.equal(names(document).length, 0, `${id} must combine with the other filters`);
      assert.match(document.getElementById("grid").textContent, /Keine Treffer/);
      select(window, id, correctValue);
      assert.deepEqual(names(document), ["Aarakocra"]);
    }
    search(window, "does not match a creature");
    assert.equal(names(document).length, 0);
  } finally { dom.window.close(); }
});

test("generated options include every high CR and omitted creature type, with numerical fraction ordering", async () => {
  const { dom } = await renderDetailPage(page, "");
  const { window } = dom;
  const { document } = window;
  try {
    const crOptions = values(document, "cr");
    assert.deepEqual(crOptions.slice(0, 9), ["", "0", "1/8", "1/4", "1/2", "1", "2", "3", "4"]);
    const highRecords = records.filter(({ record }) => Number(record.challenge?.cr) > 10);
    assert.equal(highRecords.length, 38);
    for (const { record } of highRecords) assert(crOptions.includes(String(record.challenge.cr)), `missing CR ${record.challenge.cr}`);
    assert(crOptions.indexOf("10") < crOptions.indexOf("11"));
    assert(crOptions.indexOf("24") < crOptions.indexOf("30"));
    assert.equal(crOptions.at(-1), "—");
    for (const id of ["size", "type", "cr"]) assert.equal(new Set(values(document, id)).size, values(document, id).length);

    select(window, "cr", "30");
    assert.deepEqual(names(document), ["Schiffsbrecher-Seeschlange"]);
    select(window, "size", "Gigantisch");
    select(window, "type", "Drache");
    search(window, "shipbreaker");
    assert.deepEqual(names(document), ["Schiffsbrecher-Seeschlange"]);

    search(window, "");
    select(window, "cr", "");
    select(window, "size", "");
    select(window, "type", "Schwarm");
    const swarmRecords = records.filter(({ record }) => record.type?.type === "swarm");
    assert(swarmRecords.length > 0);
    assert.deepEqual(names(document), swarmRecords.map(({ record }) => record.name).sort((a, b) => a.localeCompare(b, "de", { numeric: true })));
    select(window, "type", "");
    select(window, "cr", "—");
    assert.deepEqual(names(document), ["Angulotl Yegg", "Avatar des Todes"]);
  } finally { dom.window.close(); }
});

test("future sizes, types and ratings appear without hardcoded options or duplicate aliases", async () => {
  const fixture = [
    { ...siteRecord, name: "A", size: "Mittelgroß", challenge: { cr: "1/2" } },
    { ...siteRecord, name: "B", size_options: ["Small", "Medium"], challenge: { cr: 0 } },
    { ...siteRecord, name: "C", size: "Variable", type: "Sondertyp", challenge: { cr: "31" } },
    { ...siteRecord, name: "D", challenge: { cr: " 3/4 " } },
    { ...siteRecord, name: "E", challenge: { cr: "1/8" } },
    { ...siteRecord, name: "F", size: "Mittel", challenge: { cr: 12 } }
  ];
  const { dom, warnings } = await fixturePage(fixture);
  const { window } = dom;
  const { document } = window;
  try {
    assert.deepEqual(warnings, []);
    assert.deepEqual(values(document, "size"), ["", "Klein", "Mittel", "Variable"]);
    assert.deepEqual(values(document, "type"), ["", "Humanoid", "Sondertyp"]);
    assert.deepEqual(values(document, "cr"), ["", "0", "1/8", "1/2", "3/4", "12", "31"]);
    select(window, "cr", "0");
    select(window, "size", "Klein");
    assert.deepEqual(names(document), ["B"]);
    select(window, "size", "Mittel");
    assert.deepEqual(names(document), ["B"]);
    select(window, "cr", "31");
    select(window, "size", "Variable");
    select(window, "type", "Sondertyp");
    search(window, "C");
    assert.deepEqual(names(document), ["C"]);
  } finally { dom.window.close(); }
});

test("public bestiary keeps normalized size/type filters without recovering omitted challenge ratings", async () => {
  const collection = read("publication/manifest.json").collections.find(entry => entry.directory === "data/monsters");
  const publicRecords = records.filter(({ file }) => ["important/aarakocra.json", "important/shipbreaker-sea-serpent.json"].includes(file))
    .map(({ record }) => projectPublic(record, collection.schema));
  assert(publicRecords.every(record => !record.challenge));
  const { dom, warnings } = await fixturePage(publicRecords, { publicSite: true });
  const { window } = dom;
  const { document } = window;
  try {
    assert.deepEqual(warnings, []);
    assert(document.getElementById("cr").hidden);
    assert.deepEqual(values(document, "cr"), [""]);
    select(window, "size", "Mittel");
    select(window, "type", "Elementar");
    search(window, "aarakocra");
    assert.deepEqual(names(document), ["Aarakocra"]);
    assert(document.querySelector("#grid .mini-title a").getAttribute("href").endsWith("&view=player"));
    assert(!document.getElementById("grid").textContent.includes("HG"));
  } finally { dom.window.close(); }
});
