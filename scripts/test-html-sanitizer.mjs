import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { after, test } from "node:test";
import { JSDOM } from "jsdom";
import { attacks, formattedDescription, assertSafeFragment } from "../tests/html-sanitizer-fixtures.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "lib.js"), "utf8");
const exports = [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map(match => match[1]);
function libraryDom(html = "", url = "http://localhost/", runScripts = "outside-only") {
  // Actual source records use outside-only. Only controlled canary fixtures get handlers.
  const dom = new JSDOM(html, { url, runScripts });
  dom.window.TextDecoder = TextDecoder;
  dom.window.eval(`${source.replace(/^export /gm, "")}\nwindow.library = {${exports.join(",")}};`);
  return dom;
}
const dom = libraryDom();
after(() => dom.window.close());
const { sanitizeHtml, safeContentUrl, normalizeItem, normalizeSpell, renderRichText, spellLinkHtml, buildSpellIndex, renderTableHtml } = dom.window.library;
function fragment(html, document = dom.window.document) {
  const template = document.createElement("template");
  template.innerHTML = html;
  return template.content;
}

for (const [label, html] of attacks) {
  test(`HTML allowlist: ${label}`, () => {
    const cleaned = sanitizeHtml(html);
    assertSafeFragment(fragment(cleaned));
    assert.equal(sanitizeHtml(cleaned), cleaned, "sanitizing twice should preserve the result");
  });
}

test("formatted descriptions retain text, lists, tables, safe links and images", () => {
  const content = fragment(sanitizeHtml(formattedDescription));
  assertSafeFragment(content);
  for (const tag of ["h2", "p", "strong", "em", "u", "b", "i", "sub", "sup", "br", "blockquote", "pre", "code", "ul", "ol", "li", "table", "caption", "colgroup", "col", "thead", "tbody", "tfoot", "th", "td", "a", "img"]) {
    assert(content.querySelector(tag), `lost formatting: ${tag}`);
  }
  assert(content.textContent.includes("Feuer & Eis"));
  assert.equal(content.querySelector(".table-scroll").className, "table-scroll");
  assert.equal(content.querySelector("td[rowspan]").getAttribute("rowspan"), "2");
  assert.equal(content.querySelector("td[colspan]").getAttribute("colspan"), "2");
  assert.equal(content.querySelector("a[target=_blank]").getAttribute("rel"), "noopener noreferrer");
  assert.equal(content.querySelector("a[target=_blank]").getAttribute("href"), "https://example.invalid/rules?a=1&b=2");
  assert.equal(content.querySelector("img").getAttribute("alt"), "Karte & Gelände");
  assert.equal(content.querySelector("ol").getAttribute("start"), "3");
  assert.equal(sanitizeHtml("<p>&lt;script&gt; &amp; &#x1f525;</p>"), "<p>&lt;script&gt; &amp; 🔥</p>");
});

test("URL policy also protects raw JSON URLs and Markdown links", () => {
  for (const url of ["javascript:evil", "JaVaScRiPt:evil", "java\tscript:evil", "java\nscript:evil", "vbscript:evil", "data:text/html,evil", "blob:https://dnd.invalid/id", "file:///tmp/evil"]) {
    assert.equal(safeContentUrl(url), null, url);
    const content = fragment(renderRichText(`[label](${url})`));
    assertSafeFragment(content);
    assert.equal(content.querySelector("a"), null, url);
  }
  for (const url of ["https://example.invalid/", "HtTp://example.invalid/", "../items/item.html?id=hoopak", "/pages/maps.html", "#details", "mailto:gm@example.invalid"]) {
    assert.equal(safeContentUrl(url), url);
  }
  assert.equal(safeContentUrl("mailto:gm@example.invalid", { image: true }), null);
  assert.equal(fragment(renderRichText("**Stark** und *kursiv* [[spell:feuerball|Feuerball]]")).querySelector("strong").textContent, "Stark");
  assertSafeFragment(fragment(renderRichText("[[spell:test|<img src=x onerror=unsafe>]]", { routes: { spell: () => 'javascript:unsafe' } })));
});

test("all item and spell HTML schemas are sanitized once during normalization", () => {
  const html = '<p><strong>Behält Formatierung</strong><a href=javascript:unsafe>Link</a></p><iframe srcdoc="unsafe"></iframe>';
  for (const normalize of [normalizeItem, normalizeSpell]) {
    for (const schema of [{ html }, { description_html: html }, { description: { html } }, { description: html }]) {
      const record = normalize({ id: "test", name: "Test", ...schema });
      assertSafeFragment(fragment(record.html));
      assert.equal(record.description_html, record.html);
      assert.equal(fragment(record.html).querySelector("strong").textContent, "Behält Formatierung");
    }
  }
});

test("reference names and structured table fields remain escaped", () => {
  const name = '<img src=x onerror="unsafe">';
  const index = buildSpellIndex([{ id: "test", name }]);
  for (const html of [spellLinkHtml({ id: "test", name }, index), renderTableHtml({ name, header: name, entries: [name, { text: name }] })]) {
    const content = fragment(html);
    assertSafeFragment(content);
    assert.equal(content.querySelector("img"), null);
    assert(content.textContent.includes("<img"));
  }
});

test("missing DOM fails closed instead of using a regex fallback", () => {
  assert.equal(sanitizeHtml('<img onerror="unsafe">', { document: null }), '&lt;img onerror=&quot;unsafe&quot;&gt;');
});

async function renderPage(page, records, query) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  const pageDom = libraryDom(html, `http://localhost/${page}?${query}`);
  pageDom.window.fetch = async url => {
    const relative = new URL(url, pageDom.window.location.href).pathname.slice(1);
    const directory = path.posix.dirname(relative);
    const pool = records[directory] || [];
    const payload = relative.endsWith("/index.json")
      ? { files: pool.map(record => `${record.id}.json`) }
      : pool.find(record => `${record.id}.json` === path.posix.basename(relative));
    assert(payload, `unexpected data request: ${relative}`);
    return { ok: true, json: async () => payload };
  };
  const module = html.match(/<script type="module">([\s\S]*?)<\/script>/)[1].replace(/\bimport\s*\{([^}]*)\}\s*from\s*"[^"]*";/g, (_, names) => `const {${names.replace(/\s+as\s+/g, ": ")}} = window.library;`);
  try {
    await pageDom.window.eval(`(async () => { ${module} })()`);
    return pageDom;
  } catch (error) { pageDom.window.close(); throw error; }
}

test("actual item, spell and character-option pages sanitize imported HTML and preserve formatting", async () => {
  for (const [page, collection, query] of [
    ["pages/items/item.html", "data/items", "id=fixture"],
    ["pages/zauber/spell.html", "data/spells", "id=fixture"],
    ["pages/charakteroptionen/option.html", "data/classes", "type=class&id=fixture"]
  ]) {
    for (const field of ["html", "description_html", "description"]) {
      const html = formattedDescription + attacks.map(([, payload]) => payload).join("");
      const record = { id: "fixture", name: "Testbeschreibung", [field]: field === "description" ? { html } : html };
      const pageDom = await renderPage(page, { [collection]: [record] }, query);
      try {
        const view = pageDom.window.document.getElementById("view");
        // Trusted layout uses styles; check the description itself, not the page's UI.
        const description = pageDom.window.document.querySelector(".roll-table").parentElement.parentElement;
        assertSafeFragment(description);
        assert.equal(view.querySelector("h1").textContent, record.name);
        assert(description.querySelector("strong"));
        assert(description.querySelector("table td[rowspan]"));
        assert.equal(view.querySelector("iframe"), null);
      } finally { pageDom.window.close(); }
    }
  }
});

test("existing source item and spell detail pages still render rule text", async () => {
  for (const [page, collection, id] of [
    ["pages/items/item.html", "data/items", "zauberstab-des-feuerwerks"],
    ["pages/zauber/spell.html", "data/spells", "brennende-haende"]
  ]) {
    const record = JSON.parse(fs.readFileSync(path.join(root, collection, `${id}.json`), "utf8"));
    const pageDom = await renderPage(page, { [collection]: [record] }, `id=${id}`);
    try {
      const view = pageDom.window.document.getElementById("view");
      assert.equal(view.querySelector("h1").textContent, record.name);
      assert(view.textContent.replace(/\s/g, "").includes(record.text.replace(/\s/g, "")), `rule text lost for ${id}`);
      assert.equal(view.querySelector("script,iframe,object,embed"), null);
    } finally { pageDom.window.close(); }
  }
});

test("actual handout page filters executable URLs and keeps approved links", async () => {
  const query = new URLSearchParams({ title: "Test", img: "data:image/svg+xml,unsafe", text: "**Text**" });
  for (const url of ["javascript:unsafe", "java\tscript:unsafe", "https://example.invalid/safe", "../pages/maps.html", "mailto:player@example.invalid"]) query.append("link", `Link|${url}`);
  const pageDom = await renderPage("pages/handout.html", {}, query.toString());
  try {
    const handout = pageDom.window.document.getElementById("handout");
    assertSafeFragment(handout);
    assert.equal(handout.querySelectorAll("a").length, 3);
    assert.equal(handout.querySelector("img"), null);
    assert.equal(handout.querySelector("strong").textContent, "Text");
  } finally { pageDom.window.close(); }
});

test("character and creature renderers escape unexpected HTML in numeric fields and reject portrait schemes", async () => {
  const payload = '<img src=x onerror="window.__sanitizerCanaryCount++">';
  const record = { id: "fixture", name: "Testfigur", abilities: { str: payload, dex: 10, con: 10, int: 10, wis: 10, cha: 10 }, portrait: "javascript:unsafe", hp: { average: 10 }, ac: 12, speed: { walk: 9 } };
  for (const [page, collection, query] of [
    ["pages/spieler/pc.html", "data/pcs", "id=fixture&view=player"],
    ["pages/bestiarium/monster.html", "data/monsters", "id=fixture"],
    ["pages/bestiarium/npc.html", "data/monsters/npc", "id=fixture"]
  ]) {
    const pageDom = await renderPage(page, { [collection]: [record] }, query);
    try {
      const view = pageDom.window.document.getElementById("view");
      assert.equal(pageDom.window.document.getElementById("title").textContent, record.name);
      assert.equal(view.querySelector("img,iframe,object,embed,script"), null, page);
      assert.equal(view.querySelector("[onerror],[onclick],[onmouseover]"), null, page);
    } finally { pageDom.window.close(); }
  }
});

test("the home page's Markdown URL policy rejects obfuscated executable schemes", () => {
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  const policy = app.slice(app.indexOf("function sanitizeMarkdownHref("), app.indexOf("function normalizeContentPath("));
  dom.window.eval(`${policy}\nwindow.appHref = sanitizeMarkdownHref;`);
  for (const value of ["javascript:unsafe", "JaVaScRiPt:unsafe", "java\tscript:unsafe", "java\rscript:unsafe", "data:text/html,unsafe"]) assert.equal(dom.window.appHref(value), null);
  assert.equal(dom.window.appHref("../pages/items/item.html?id=hoopak"), "../pages/items/item.html?id=hoopak");
});

test("controlled payload canaries cannot execute when sanitized content is inserted and exercised", async () => {
  // Never use this mode with real imported records: JSDOM is not a security sandbox.
  const executionDom = libraryDom("", "http://localhost/", "dangerously");
  const { window } = executionDom;
  try {
    window.__sanitizerCanaryCount = 0;
    const control = window.document.createElement("button");
    control.setAttribute("onclick", "window.__sanitizerCanaryCount++");
    control.click();
    assert.equal(window.__sanitizerCanaryCount, 1, "positive handler control must execute");
    window.__sanitizerCanaryCount = 0;
    for (const [label, html] of attacks) {
      const content = window.document.createElement("div");
      content.innerHTML = window.library.sanitizeHtml(html);
      window.document.body.appendChild(content);
      for (const element of content.querySelectorAll("*")) {
        for (const type of ["click", "mouseover", "error", "load", "focus"]) element.dispatchEvent(new window.Event(type, { bubbles: true, cancelable: true }));
      }
      assert.equal(window.__sanitizerCanaryCount, 0, label);
      assertSafeFragment(content);
    }
    await new Promise(resolve => setTimeout(resolve, 20));
    assert.equal(window.__sanitizerCanaryCount, 0);
  } finally { window.close(); }
});
