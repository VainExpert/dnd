import assert from "node:assert/strict";
import { test } from "node:test";
import { renderDetailPage } from "./page-test-utils.mjs";

test("complete entries preserve nested future fields, zero values and false flags without truncation", async () => {
  const longText = "Ungekürzte Regeln. ".repeat(80);
  const fixture = {
    id:"fixture", name:"Testartefakt", price:{amount:0,currency:"GM"}, weight:{value:0,unit:"kg"},
    text:longText, requires_attunement:false, consumable:false,
    future_mechanic:{limit:0,enabled:false,stages:[{name:"Verborgene Stufe",text:"Vollständige Zusatzregel"}]},
    description_html:'<p>Formatierung <strong>bleibt erhalten</strong><img src=x onerror="unsafe()"></p>'
  };
  const { dom } = await renderDetailPage("pages/items/item.html", "id=fixture", { beforeRun(window){
    window.fetch = async url => ({ ok:true, json:async () => String(url).includes("index.json") ? {files:["fixture.json"]} : fixture });
  } });
  try {
    const view = dom.window.document.querySelector("#view");
    const full = view.querySelector(".record-details");
    assert(full.textContent.includes(longText.trim()));
    assert(full.textContent.includes("Verborgene Stufe"));
    assert(full.textContent.includes("Vollständige Zusatzregel"));
    assert(full.textContent.includes("future mechanic"));
    assert.match(full.textContent, /limit0enabledNein/);
    assert.match(full.textContent, /Einstimmung erforderlichNein/);
    assert.equal(full.querySelector("script,iframe,[onerror]"),null);
    assert(!full.textContent.includes("[object Object]"));
    assert(view.textContent.includes("0 GM"));
    assert(view.textContent.includes("0 kg"));
  } finally { dom.window.close(); }
});

test("catalog sorting, compact view, result counts and resetting work together", async () => {
  const fixtures = [
    {id:"z",name:"Zorn",level:1,classes:["Magier"],text:"Feuer"},
    {id:"a",name:"Atem",level:0,classes:["Druide"],text:"Wind"}
  ];
  const { dom } = await renderDetailPage("pages/zauber/spells.html", "", { beforeRun(window){
    window.fetch = async url => ({ ok:true, json:async () => String(url).includes("index.json") ? {files:["z.json","a.json"]} : fixtures.find(entry => String(url).endsWith(`${entry.id}.json`)) });
  } });
  try {
    const { document, Event } = dom.window;
    const names = () => [...document.querySelectorAll("#grid .mini-title a")].map(entry => entry.textContent);
    assert.deepEqual(names(),["Atem","Zorn"]);
    const sort = document.querySelector('[aria-label="Sortierung"]');
    sort.value = "reverse";
    sort.dispatchEvent(new Event("change"));
    assert.deepEqual(names(),["Zorn","Atem"]);
    const query = document.querySelector("#q");
    query.value = "Feuer";
    query.dispatchEvent(new Event("input"));
    assert.deepEqual(names(),["Zorn"]);
    assert.match(document.querySelector(".result-count").textContent,/1 von 2/);
    document.querySelector("[data-compact]").click();
    assert(document.querySelector("#grid").classList.contains("catalog-compact"));
    assert.equal(document.querySelector("[data-compact]").getAttribute("aria-pressed"),"true");
    document.querySelector("[data-reset]").click();
    assert.deepEqual(names(),["Atem","Zorn"]);
    assert.equal(query.value,"");
    assert.equal(sort.value,"name");
    assert.equal(document.querySelectorAll(".collection-intro").length,1);
  } finally { dom.window.close(); }
});

test("local creature details show reactions and future fields while the player view keeps its existing scope", async () => {
  const fixture = {id:"fixture",name:"Wächter",size:"Medium",type:"humanoid",ac:12,hp:{average:10},speed:{walk:30},abilities:{str:12},reactions:[{name:"Parade",text:"Schaden um 3 verringern."}],future_rule:{text:"Zusätzliche Regel"},public_text:"Ein Wächter."};
  for (const player of [false,true]) {
    const { dom } = await renderDetailPage("pages/bestiarium/monster.html", `id=fixture${player ? "&view=player" : ""}`, { beforeRun(window){
      window.fetch = async url => ({ok:true,json:async () => String(url).includes("index.json") ? {files:["fixture.json"]} : fixture});
    } });
    try {
      const view = dom.window.document.querySelector("#view");
      assert.equal(view.textContent.includes("Zusätzliche Regel"),!player);
      assert.equal(view.textContent.includes("Parade"),!player);
      assert.equal(!!view.querySelector(".record-details"),!player);
    } finally { dom.window.close(); }
  }
});

test("creature artwork also matches filename aliases when the record name is translated", async () => {
  const { dom } = await renderDetailPage("pages/bestiarium/monster.html", "id=beholder");
  try {
    assert.equal(dom.window.document.querySelector(".record-art img").getAttribute("src"),"../../assets/icons/monsters/beholder.png");
  } finally { dom.window.close(); }
});
