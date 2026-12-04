import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { JSDOM } from "jsdom";
import { TABLE_FILES, TABLE_DATA_BY_FILE } from "../data/tables/tables-data.js";
import { projectRoot, renderDetailPage } from "./page-test-utils.mjs";
import { extractRolls } from "../lib.js";
import { creatureDamage, itemFields, spellFields } from "./catalog-fields.mjs";

const source = fs.readFileSync(path.join(projectRoot, "lib.js"), "utf8");
const exports = [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map(match => match[1]);
function library(t){
  const dom = new JSDOM("", { url: "http://localhost/", runScripts: "outside-only" });
  dom.window.TextDecoder = TextDecoder;
  dom.window.eval(`${source.replace(/^export /gm, "")}\nwindow.library = {${exports.join(",")}};`);
  t.after(() => dom.window.close());
  return dom.window.library;
}

function faces(sides, values){
  let calls = 0;
  return {
    random(){
      assert(calls < values.length, "unexpected extra die roll");
      const face = values[calls++];
      assert(face >= 1 && face <= sides);
      return (face - 0.5) / sides;
    },
    get calls(){ return calls; }
  };
}
const sumTable = { dice: "2d6", ...Object.fromEntries(Array.from({ length: 11 }, (_, i) => [i + 2, `sum ${i + 2}`])) };

test("rule extraction distinguishes saving throws, spell attacks, and ability checks", () => {
  assert.deepEqual(extractRolls({ text: "Melee Weapon Attack: +5 to hit. Strength Saving Throw: DC 14. DC 16 Dexterity (Acrobatics) check to escape. SG 12 Konstitutionsrettungswurf." }, "creature"), [
    { kind: "save", ability: "con", dc: 12 }, { kind: "save", ability: "str", dc: 14 },
    { kind: "check", ability: "dex", skill: "acrobatics", dc: 16 },
    { kind: "attack", attack_type: "weapon", range: "melee", bonus: 5 }
  ]);
  assert.deepEqual(extractRolls({ text: "Make a ranged spell attack. An unwilling creature that succeeds on a Constitution saving throw is unaffected." }, "spell"), [
    { kind: "save", ability: "con", dc_source: "caster" }, { kind: "attack", attack_type: "spell", range: "ranged", bonus_source: "caster" }
  ]);
  assert.deepEqual(extractRolls({ text: "Spend one charge to cast Charm Person (save DC 13)." }, "item"), [
    { kind: "save", spell_name: "Charm Person", dc: 13 }
  ]);
  assert.deepEqual(extractRolls({ text: "Gain the effect of the Detect Thoughts spell (save DC 13)." }, "item"), [
    { kind: "save", spell_name: "Detect Thoughts", dc: 13 }
  ]);
  assert.deepEqual(extractRolls({ text: "Das Ziel muss einen SG-15-Geschicklichkeitsrettungswurf bestehen." }, "creature"), [
    { kind: "save", ability: "dex", dc: 15 }
  ]);
  const fire = JSON.parse(fs.readFileSync(path.join(projectRoot, "data/spells/feuerpfeil.json"), "utf8"));
  assert.equal(fire.rolls.find(roll => roll.kind === "attack").bonus_source, "caster");
});

test("catalog fields keep hand requirements, separate spell damage, and preserve scaling conditions", () => {
  const record = (group, id) => JSON.parse(fs.readFileSync(path.join(projectRoot, `data/${group}/${id}.json`), "utf8"));
  const cloak = itemFields(record("items", "umhang-des-schutzes"));
  assert.equal(cloak.slot, "cloak");
  assert.equal(cloak.hands, 0);
  const longbow = itemFields(record("items", "langbogen"));
  assert.equal(longbow.category, "weapon");
  assert.equal(longbow.hands, 2);
  assert.equal(itemFields(record("items", "abenteurerpaket")).slot, null);
  const fire = spellFields(record("spells", "feuerpfeil"));
  assert.equal(fire.damage[0].dice, "1d10");
  assert.deepEqual(fire.scaling[0].thresholds.map(({ level, dice }) => [level, dice]), [[5, "2d10"], [11, "3d10"], [17, "4d10"]]);
  const knife = spellFields(record("spells", "eismesser"));
  assert.deepEqual(knife.damage.map(({ type, timing }) => [type, timing]), [["piercing", "on-hit"], ["cold", "failed-save"]]);
  assert.equal(knife.scaling[0].damage_type, "cold");
  assert.equal(knife.scaling[0].per_level.dice, "1d6");
  assert.equal(spellFields(record("spells", "brennende-haende")).scaling[0].per_level.dice, "1d6");
  const blade = spellFields(record("spells", "flammenklinge"));
  assert.deepEqual([blade.damage[0].dice, blade.damage[0].add_ability_modifier], ["3d6", true]);
  assert.equal(spellFields(record("spells", "dolchwolke")).scaling[0].verification_required, true);
  assert.equal(spellFields(record("spells", "segnen")).effects[0].dice, "1d4");
});

test("creature extraction distinguishes alternative damage and effects on a successful save", () => {
  const attack = { value: "Melee or Ranged Weapon Attack: +5 to\nhit. Hit: 5 (1d6 + 2) piercing damage, or 6 (1d8 + 2) piercing damage with two hands." };
  assert.deepEqual(extractRolls(attack, "creature"), [{ kind: "attack", attack_type: "weapon", range: "both", bonus: 5 }]);
  assert.deepEqual(creatureDamage(attack).map(({ dice, timing, alternative }) => [dice, timing, alternative]),
    [["1d6+2", "on-hit", undefined], ["1d8+2", "on-hit", true]]);
  const cold = creatureDamage({ text: "Each target makes a Dexterity saving throw. A target takes 9 (2d8) cold damage on a failed save or half as much on a successful one." })[0];
  assert.deepEqual([cold.timing, cold.on_success], ["failed-save", "half"]);
  const dragon = JSON.parse(fs.readFileSync(path.join(projectRoot, "data/monsters/important/adult-silver-dragon.json"), "utf8"));
  const breath = dragon.actions.find(action => action.name.startsWith("Kälteodem"));
  assert.equal(breath.rolls[0].dc, 20);
  assert.deepEqual(breath.damage[0], { type: "cold", dice: "12d8", average: 54, timing: "failed-save", on_success: "half", inferred_from_text: true });
  const spellcasting = dragon.actions.find(action => action.name === "Zauberwirken");
  assert.equal(spellcasting.rolls.find(roll => roll.kind === "save").dc, 19);
  assert.equal(spellcasting.rolls.find(roll => roll.kind === "attack").bonus, 11);
});

test("GM monster and legacy NPC pages show roll links while player views show summaries", async t => {
  for (const [page, id, action, roll, dc] of [
    ["monster", "adult-silver-dragon", "Kälteodem", "12W8 Kälteschaden", "SG 20"],
    ["npc", "doppel", "Leichte Armbrust", "3W6 Giftschaden", "SG 14"]
  ]) {
    const render = async view => {
      const { dom, warnings } = await renderDetailPage(`pages/bestiarium/${page}.html`, `id=${id}&view=${view}`);
      t.after(() => dom.window.close());
      assert.deepEqual(warnings, []);
      return dom.window.document;
    };
    const gm = await render("gm");
    const detail = [...gm.querySelectorAll(".mini")].find(node => node.querySelector("b")?.textContent.includes(action));
    assert(detail?.textContent.includes(dc));
    assert([...detail.querySelectorAll("a")].some(link => link.textContent.includes(roll)));
    const player = await render("player");
    assert(!player.getElementById("view").textContent.includes(action));
  }
});

test("2d6 tables draw two independent dice and have the exact 36-outcome distribution", t => {
  const lib = library(t);
  const counts = Array(13).fill(0);
  for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) {
    const rng = faces(6, [a, b]);
    const result = lib.rollTableEntry(sumTable, rng);
    assert.equal(rng.calls, 2);
    assert.equal(result.roll, a + b);
    assert.equal(result.text, `sum ${a + b}`);
    counts[result.roll]++;
  }
  assert.deepEqual(counts, [0, 0, 1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
});

test("single-die, numeric shorthand, percentile and implicit range tables retain their results", t => {
  const lib = library(t);
  for (const dice of ["1d6", "d6", "W6", 6, "6", undefined]) {
    for (let face = 1; face <= 6; face++) {
      const rng = faces(6, [face]);
      const result = lib.rollTableEntry({ dice, "1-3": "low", "4-6": "high" }, rng);
      assert.equal(result.roll, face);
      assert.equal(result.value, face <= 3 ? "low" : "high");
      assert.equal(rng.calls, 1);
    }
  }
  assert.equal(lib.rollTableEntry({ dice: "d%", "1-99": "usual", "100": "rare" }, faces(100, [100])).value, "rare");
});

test("entry lists remain uniform without dice and follow declared dice when present", t => {
  const lib = library(t);
  const entries = Array.from({ length: 12 }, (_, i) => `entry ${i + 1}`);
  assert.equal(lib.rollTableEntry({ entries }, faces(12, [1])).value, "entry 1");
  assert.equal(lib.rollTableEntry({ entries }, faces(12, [12])).roll, null);
  assert.equal(lib.rollTableEntry({ entries, dice: "2d6" }, faces(6, [1, 1])).value, "entry 2");
  assert.equal(lib.rollTableEntry({ entries, dice: "2d6" }, faces(6, [6, 6])).value, "entry 12");
  assert.throws(() => lib.rollTableEntry({ entries: ["first"], dice: "2d6" }, faces(6, [1, 1])), /Kein Tabelleneintrag.*2/);
});

test("multipart tables roll independently for each column, including multi-die columns", t => {
  const lib = library(t);
  const rng = faces(6, [1, 1, 6, 6]);
  const result = lib.rollTableEntry({ dice: "2d6", parts: true, header: ["A", "B"], "2": ["low A", "low B"], "3-12": ["high A", "high B"] }, rng);
  assert.equal(result.text, "low A high B");
  assert.deepEqual(Array.from(result.parts, part => part.roll), [2, 12]);
  assert.deepEqual(Array.from(result.parts, part => part.label), ["A", "B"]);
  assert.equal(rng.calls, 4);
  const existing = TABLE_DATA_BY_FILE["taverne-bauskasten.json"];
  const tavern = lib.rollTableEntry(existing, faces(100, [1, 2]));
  assert.equal(tavern.text, `${existing["1"][0]} ${existing["2"][1]}`);
  assert.deepEqual(Array.from(tavern.parts, part => part.roll), [1, 2]);
});

test("range gaps and out-of-range rolls report the actual roll instead of the first entry", t => {
  const lib = library(t);
  for (const [table, face] of [[{ dice: "d6", "1-2": "first", "4-6": "last" }, 3], [{ dice: "d6", "1-5": "first" }, 6]]) {
    assert.throws(() => lib.rollTableEntry(table, faces(6, [face])), new RegExp(`Kein Tabelleneintrag für Wurf ${face}`));
  }
  assert.equal(lib.rollTableEntry(null).text, "(keine Tabelle)");
  assert.equal(lib.rollTableEntry({}).text, "(keine Einträge)");
});

test("invalid dice specifications fail before any random draws", t => {
  const lib = library(t);
  const invalid = ["0d6", "1d0", "-1d6", "1d-6", "1.5d6", "1d6.5", "d", "d0", "2d6kh-1", "2d6kh1.5", "2d6kh9007199254740992", "9007199254740992d6", "1d9007199254740992", "1e3d6"];
  for (const expression of invalid) {
    assert.throws(() => lib.rollDiceExpression(expression, { random: () => assert.fail("invalid expression drew dice") }), /Zahl|Ungültig|Maximal/);
    assert.throws(() => lib.rollTableEntry({ dice: expression, "1-6": "first" }, { random: () => assert.fail("invalid table drew dice") }), /Zahl|Ungültig|Maximal/);
  }
  assert.throws(() => lib.rollDice({ count: 1.5, sides: 6 }), /positive ganze Zahl/);
  assert.throws(() => lib.rollDice({ count: 1, sides: 0 }), /positive ganze Zahl/);
  assert.throws(() => lib.rollDiceExpression("1d6+1d0", { random: () => assert.fail("validation did not finish first") }), /Seitenzahl/);
  assert.throws(() => lib.rollTableEntry({ dice: "1d6kh1", "1-6": "first" }), /Ungültiger Würfelausdruck/);
});

test("kh0 and kl0 keep nothing; zero drops, clamping and normal keep/drop semantics work", t => {
  const lib = library(t);
  for (const [suffix, kept, sum] of [["kh0", [], 0], ["kl0", [], 0], ["dh0", [1, 3, 6], 10], ["dl0", [1, 3, 6], 10], ["kh1", [6], 6], ["kl2", [1, 3], 4], ["dh1", [1, 3], 4], ["dl1", [3, 6], 9], ["dh9", [], 0], ["kh9", [1, 3, 6], 10]]) {
    const rolled = lib.rollDice(lib.parseDiceToken(`3d6${suffix}`), faces(6, [3, 1, 6]));
    assert.deepEqual(Array.from(rolled.kept), kept, suffix);
    assert.equal(rolled.sum, sum, suffix);
  }
  const result = lib.rollDiceExpression("4W6KH0", faces(6, [1, 2, 3, 6]));
  assert.equal(result.total, 0);
  assert.match(result.breakdown[0], /-> \[\] = 0$/);
});

test("arithmetic precedence, parentheses, percent dice, whitespace and W notation remain supported", t => {
  const lib = library(t);
  let index = 0;
  const samples = [(6 - 0.5) / 6, (2 - 0.5) / 4, (4 - 0.5) / 4];
  assert.equal(lib.rollDiceExpression(" 1W6 + 2 * (2d4 - 1) / 2 ", { random: () => samples[index++] }).total, 11);
  assert.equal(index, 3);
  assert.equal(lib.rollDiceExpression("d%+2", faces(100, [100])).total, 102);
  assert.equal(lib.rollDiceExpression("2-3*4", { random: () => assert.fail("constant expression drew dice") }).total, -10);
});

test("malformed expressions and unmatched parentheses fail clearly before rolling", t => {
  const lib = library(t);
  for (const expression of ["", "()", "(1d6", "1d6)", "(1d6))", "1d6+", "+1d6", "1d6**2", "1d6(2)", "1d6 2d6", "1d6+()", "1d6kh", "1d6!", "1,5"]) {
    assert.throws(() => lib.rollDiceExpression(expression, { random: () => assert.fail("malformed expression drew dice") }), /Ungültig/);
  }
  assert.throws(() => lib.rollDiceExpression("1d6/0", faces(6, [1])), /Division durch null/);
  assert.throws(() => lib.rollDiceExpression("9".repeat(400)), /Zahl außerhalb/);
  assert.throws(() => lib.rollDiceExpression(`${"9".repeat(200)}*${"9".repeat(200)}`), /Ergebnis außerhalb/);
});

test("expression, dice, side, multipart and expectation budgets bound execution", t => {
  const lib = library(t);
  const limits = lib.diceLimits();
  for (const expression of [`${limits.dice + 1}d6`, `1d${limits.sides + 1}`, "600d6+401d6", "1+".repeat(51) + "1", "1".repeat(limits.expressionLength + 1)]) {
    assert.throws(() => lib.rollDiceExpression(expression, { random: () => assert.fail("over-budget expression drew dice") }), /Maximal|zu lang/);
  }
  assert.equal(lib.rollDiceExpression(`${limits.dice}d1`, { random: () => 0 }).total, limits.dice);
  assert.equal(lib.rollDiceExpression(`1d${limits.sides}`, { random: () => 0.9999999 }).total, limits.sides);
  assert.throws(() => lib.rollTableEntry({ dice: "d6", parts: true, header: Array(101).fill("part"), "1-6": "ok" }), /Zu viele/);
  assert.throws(() => lib.rollTableEntry({ dice: "1000d6", parts: true, header: Array(11).fill("part"), "1000-6000": "ok" }), /Zu viele/);
  assert.throws(() => lib.expectedDiceExpression("20d20kh1"), /Berechnung zu groß/);
  assert.throws(() => lib.expectedDiceExpression("6d6kh1+6d6kh1+6d6kh1+6d6kh1+6d6kh1"), /Berechnung zu groß/);
});

test("expected values are exact for small keep/drop rolls and zero-keep needs no enumeration", t => {
  const lib = library(t);
  assert.equal(lib.expectedDiceExpression("2d6").average, 7);
  assert.equal(lib.expectedDiceExpression("2d6kh1").average, 161 / 36);
  assert.equal(lib.expectedDiceExpression("2d6kl1").average, 91 / 36);
  for (const expression of ["4d6kh0", "1000d1000000kh0", "4d6kl0", "4d6dh4", "4d6dl9"]) {
    const result = lib.expectedDiceExpression(expression);
    assert.equal(result.average, 0, expression);
    assert.equal(result.diceAverage, 0, expression);
  }
  assert.equal(lib.expectedDiceExpression("1000d1kh1").average, 1);
});

async function dicePage(t, { query = "", tables = TABLE_DATA_BY_FILE, files = TABLE_FILES, page = "pages/werkzeuge/dice.html" } = {}){
  const result = await renderDetailPage(page, query, { beforeRun(window){
    window.library.TABLE_FILES = files;
    window.library.TABLE_DATA_BY_FILE = tables;
    window.matchMedia = () => ({ matches: true });
    window.Math.random = () => 0;
  } });
  t.after(() => result.dom.window.close());
  return result;
}
const settle = () => new Promise(resolve => setImmediate(resolve));
async function clickRoll(window, expression, repeat = "1"){
  const { document } = window;
  document.getElementById("expr").value = expression;
  document.getElementById("repeat").value = repeat;
  document.getElementById("rollExpr").click();
  await settle();
}

test("the dice UI logs kh0 as zero and shows invalid dice errors without changing history", async t => {
  const { dom, warnings } = await dicePage(t);
  const { window } = dom;
  const { document } = window;
  await clickRoll(window, "4d6kh0");
  assert.equal(document.querySelector("#history .entry-total").textContent, "0");
  assert.match(document.querySelector("#history .entry-sub").textContent, /-> \[\] = 0/);
  assert.equal(document.getElementById("rollError").hidden, true);
  await clickRoll(window, "1d0");
  assert.equal(document.getElementById("rollError").hidden, false);
  assert.match(document.getElementById("rollError").textContent, /Seitenzahl.*positive ganze Zahl/);
  assert.equal(document.querySelectorAll("#history .entry").length, 1);
  assert.equal(document.getElementById("rollExpr").disabled, false);
  await clickRoll(window, "2d6");
  assert.equal(document.querySelector("#history .entry-total").textContent, "2");
  assert.equal(document.getElementById("rollError").hidden, true);
  assert.deepEqual(warnings, []);
});

test("batches validate every line and bound repeats and aggregate dice before adding history", async t => {
  const { dom } = await dicePage(t);
  const { window } = dom;
  for (const [expression, repeat] of [["1d6\n1d0", "1"], ["1d6", "0"], ["1d6", "1.5"], ["1d6", "101"], ["1000d1", "11"]]) {
    await clickRoll(window, expression, repeat);
    assert.equal(window.document.querySelectorAll("#history .entry").length, 0, `${expression}, repeat ${repeat}`);
    assert.equal(window.document.getElementById("rollError").hidden, false);
  }
  await clickRoll(window, "Attack: 1d20+7\nDamage: 2d6", "2");
  assert.equal(window.document.querySelectorAll("#history .entry").length, 4);
  assert.equal(window.document.getElementById("rollError").hidden, true);
});

test("quick rolls reject zero dice and the probability UI honors kh0", async t => {
  const { dom } = await dicePage(t);
  const { window } = dom;
  const { document } = window;
  document.getElementById("quickCount").value = "0";
  document.querySelector("#quickDice .chip").click();
  await settle();
  assert.match(document.getElementById("rollError").textContent, /Würfelanzahl/);
  assert.equal(document.querySelectorAll("#history .entry").length, 0);
  document.getElementById("probDamage").value = "4d6kh0";
  document.getElementById("probExtraDamage").value = "0";
  document.getElementById("probDamage").dispatchEvent(new window.Event("input", { bubbles: true }));
  const tiles = [...document.querySelectorAll("#probResult .prob-tile")];
  assert.equal(tiles.find(tile => tile.querySelector("b").textContent === "Erwarteter Schaden").querySelector("span").textContent, "0");
  assert.equal(tiles.find(tile => tile.querySelector("b").textContent === "Durchschnitt bei Treffer").querySelector("span").textContent, "0");
  assert.equal(document.querySelector("#probResult [role=alert]"), null);
  document.getElementById("probDamage").value = "1d0";
  document.getElementById("probDamage").dispatchEvent(new window.Event("input", { bubbles: true }));
  assert.match(document.querySelector("#probResult [role=alert]").textContent, /Seitenzahl/);
});

test("automatic expression links use the same validation and zero-keep behavior", async t => {
  for (const [expression, valid] of [["4d6kh0", true], ["1d0", false]]) {
    const { dom } = await dicePage(t, { query: `expr=${encodeURIComponent(expression)}&auto=1` });
    await settle();
    const { document } = dom.window;
    assert.equal(document.querySelectorAll("#history .entry").length, valid ? 1 : 0);
    if (valid) assert.equal(document.querySelector("#history .entry-total").textContent, "0");
    else assert.match(document.getElementById("rollError").textContent, /Seitenzahl/);
  }
});

test("extracted JSON dice reject invalid automatic batches and individual clicks visibly", async t => {
  const { dom, warnings } = await renderDetailPage("pages/werkzeuge/dice.html", "item=fixture&auto=1", { beforeRun(window){
    window.library.TABLE_FILES = [];
    window.library.TABLE_DATA_BY_FILE = {};
    window.matchMedia = () => ({ matches: true });
    window.fetch = async () => ({ ok: true, json: async () => ({ good: "1d6", bad: "1d0" }) });
  } });
  t.after(() => dom.window.close());
  const { document } = dom.window;
  assert.equal(document.querySelectorAll("#history .entry").length, 0);
  assert.match(document.getElementById("rollError").textContent, /Seitenzahl/);
  const bad = [...document.querySelectorAll("#extractList .chip")].find(chip => chip.textContent.includes("1W0"));
  assert(bad);
  bad.click();
  await settle();
  assert.equal(document.querySelectorAll("#history .entry").length, 0);
  assert.match(document.getElementById("rollError").textContent, /Seitenzahl/);
  assert.deepEqual(warnings, []);
});

test("both table UIs report unmatched ranges and render valid multi-die results", async t => {
  const fixtures = { "gap.json": { id: "gap", name: "Gap", dice: "2d6", "3-12": "first" }, "sum.json": sumTable };
  for (const page of ["pages/werkzeuge/dice.html", "pages/werkzeuge/tools.html"]) {
    const { dom } = await dicePage(t, { page, files: Object.keys(fixtures), tables: fixtures });
    const { window } = dom;
    const { document } = window;
    const select = document.getElementById(page.endsWith("dice.html") ? "tableSel" : "table");
    const button = document.getElementById(page.endsWith("dice.html") ? "rollTableBtn" : "roll");
    const result = document.getElementById(page.endsWith("dice.html") ? "tableResult" : "result");
    select.value = select.options[page.endsWith("dice.html") ? 1 : 0].value;
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
    button.click();
    await settle();
    assert.match(result.querySelector("[role=alert]").textContent, /Kein Tabelleneintrag für Wurf 2/);
    select.value = select.options[page.endsWith("dice.html") ? 2 : 1].value;
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
    button.click();
    await settle();
    assert.match(result.textContent, /Wurf 2/);
    assert.match(result.querySelector(".rolled-row").textContent, /sum 2/);
  }
});

test("existing indexed tables retain declared single-die and multipart coverage at every face", t => {
  const lib = library(t);
  for (const file of TABLE_FILES) {
    const table = TABLE_DATA_BY_FILE[file];
    if (table.dice == null) continue;
    const spec = lib.parseDiceToken(lib.normalizeTable(table).dice);
    assert.equal(spec.count, 1, file);
    for (let face = 1; face <= spec.sides; face++) {
      const result = lib.rollTableEntry(table, { random: () => (face - 0.5) / spec.sides });
      assert(result.value != null, `${file}, face ${face}`);
      if (table.parts) assert(result.parts.every(part => part.roll === face), file);
      else assert.equal(result.roll, face, file);
    }
  }
});
