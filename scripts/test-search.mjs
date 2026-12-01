import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { test } from "node:test";
import { JSDOM, VirtualConsole } from "jsdom";
import { buildSearchManifest, planPublication, projectRoot } from "./publication-policy.mjs";

const manifest = buildSearchManifest();
const session = number => `content/recaps/online-kampagne/session${number}.md`;
const title = number => manifest.pages.find(page => page.path === session(number)).title;
const route = (page, fragment = "") => "#" + encodeURIComponent(page + (fragment ? "#" + fragment : ""));
const flush = () => new Promise(resolve => setTimeout(resolve, 15));
async function until(predicate, label){
  for (let attempt = 0; attempt < 300; attempt++) {
    if (predicate()) return;
    await new Promise(resolve => setTimeout(resolve, 5));
  }
  assert.fail(`Timed out waiting for ${label}`);
}

function deferred(){
  let resolve;
  const promise = new Promise(done => { resolve = done; });
  return { promise, resolve };
}

function home({ hash = "", holds = {}, responses = {}, publicSite = false } = {}){
  const errors = [];
  const requests = [];
  const scrolls = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", error => errors.push(error.message));
  const dom = new JSDOM(fs.readFileSync(path.join(projectRoot, "index.html"), "utf8"), {
    url: "http://localhost/index.html" + hash, runScripts: "outside-only", virtualConsole
  });
  const { window } = dom;
  window.HTMLElement.prototype.scrollIntoView = function(){ scrolls.push(this.id); };
  if (publicSite) window.DND_PUBLICATION = {
    contentFiles: manifest.pages.map(page => page.path), pageFiles: ["index.html"]
  };
  window.fetch = async url => {
    const relative = new URL(url, window.location.href).pathname.slice(1);
    requests.push(relative);
    if (holds[relative]) await holds[relative].promise;
    let response = responses[relative];
    if (typeof response === "function") response = response(requests.filter(path => path === relative).length);
    if (response instanceof Error) throw response;
    if (response?.status) return { ok: false, status: response.status };
    let payload = response;
    if (payload == null) {
      if (relative === "data/search-index.json") payload = manifest;
      else {
        const file = path.join(projectRoot, relative);
        if (!fs.existsSync(file)) return { ok: false, status: 404 };
        payload = fs.readFileSync(file, "utf8");
      }
    }
    return {
      ok: true, status: 200,
      text: async () => typeof payload === "string" ? payload : JSON.stringify(payload),
      json: async () => typeof payload === "string" ? JSON.parse(payload) : JSON.parse(JSON.stringify(payload))
    };
  };
  window.eval(fs.readFileSync(path.join(projectRoot, "nav.js"), "utf8"));
  window.eval(fs.readFileSync(path.join(projectRoot, "app.js"), "utf8"));
  const heading = () => window.document.querySelector("#content h1")?.textContent;
  const links = () => [...window.document.querySelectorAll("#content li a")];
  const active = () => [...window.document.querySelectorAll(".site-nav a.active")].map(link => link.textContent);
  const search = value => {
    const field = window.document.getElementById("search");
    field.value = value;
    field.dispatchEvent(new window.Event("input", { bubbles: true }));
  };
  const navigate = (page, fragment = "") => { window.location.hash = route(page, fragment); };
  return { dom, window, requests, errors, scrolls, heading, links, active, search, navigate, close: () => dom.window.close() };
}

test("search manifest covers all approved Markdown, including six recap titles and body text", () => {
  const policy = JSON.parse(fs.readFileSync(path.join(projectRoot, "publication/manifest.json"), "utf8"));
  assert.equal(manifest.pages.length, 34);
  assert.deepEqual(manifest.pages.map(page => page.path), policy.content.map(page => page.path));
  for (let number = 1; number <= 6; number++) {
    const page = manifest.pages.find(page => page.path === session(number));
    assert(page, `missing recap ${number}`);
    assert.match(page.title, new RegExp(`^Session ${number} - `));
    assert(page.text.length > page.title.length);
  }
  assert(manifest.pages.find(page => page.path === session(1)).text.includes("Verona Vandameer"));
  const generated = JSON.parse(fs.readFileSync(path.join(projectRoot, "data/search-index.json"), "utf8"));
  assert.deepEqual(generated, manifest);
  const plan = planPublication();
  const published = JSON.parse(plan.files.get("data/search-index.json").content);
  assert.deepEqual(published, manifest);
  for (const page of published.pages) assert.equal(page.text, plan.files.get(page.path).content.toString());
  assert(!published.pages.some(page => /\/(?:gm|private)\//i.test(page.path)));
});

test("private sections, private files and unapproved Markdown never enter search", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dnd-search-"));
  const write = (file, text) => {
    fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
    fs.writeFileSync(path.join(root, file), text);
  };
  try {
    write("content/home.md", "# Public title\nPublic body\n<!-- PRIVATE:START -->\nPRIVATE_SEARCH_CANARY\n<!-- PRIVATE:END -->\n");
    write("content/gm/notes.md", "# GM_PRIVATE_CANARY");
    write("content/unapproved.md", "# UNAPPROVED_SEARCH_CANARY");
    const policy = { content: [{ path: "content/home.md", title: "An outdated title" }] };
    const generated = buildSearchManifest(root, policy);
    assert.deepEqual(generated.pages.map(page => page.path), ["content/home.md"]);
    assert.equal(generated.pages[0].title, "Public title");
    assert.match(generated.pages[0].text, /Public body/);
    assert.doesNotMatch(JSON.stringify(generated), /PRIVATE_SEARCH_CANARY|GM_PRIVATE_CANARY|UNAPPROVED_SEARCH_CANARY/);
    assert.throws(() => buildSearchManifest(root, { content: [{ path: "content/gm/notes.md" }] }), /Private path/);
    assert.throws(() => buildSearchManifest(root, { content: [policy.content[0], policy.content[0]] }), /Duplicate/);
  } finally {
    const target = fs.realpathSync(root);
    if (!target.startsWith(fs.realpathSync(os.tmpdir()) + path.sep) || !path.basename(target).startsWith("dnd-search-")) throw new Error("Unsafe test cleanup");
    fs.rmSync(target, { recursive: true });
  }
});

test("actual home search finds every recap title and body text with one manifest request", async () => {
  const app = home();
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    for (let number = 1; number <= 6; number++) {
      app.search(title(number));
      await until(() => app.links().some(link => link.textContent === title(number)), `recap ${number}`);
      assert.equal(app.links().find(link => link.textContent === title(number)).getAttribute("href"), route(session(number)));
    }
    app.search("verona vandameer");
    await until(() => app.links().some(link => link.textContent === title(1)), "recap body match");
    assert.equal(app.requests.filter(path => path === "data/search-index.json").length, 1);
    assert.deepEqual(app.requests.filter(path => path.endsWith(".md")), ["content/home.md"]);
    assert.deepEqual(app.errors, []);
  } finally { app.close(); }
});

test("clearing search restores the current hash, heading fragment and highlighted navigation", async () => {
  const app = home({ hash: route("content/rules/status-effects.md", "blind") });
  try {
    await until(() => app.heading() === "Statuseffekte", "status page");
    assert.deepEqual(app.active(), ["Statuseffekte"]);
    assert.deepEqual(app.scrolls, ["blind"]);
    app.search(title(1));
    await until(() => app.heading() === "Suche" && app.links().length, "search result");
    app.search("  ");
    await until(() => app.heading() === "Statuseffekte", "restored route");
    assert.equal(app.window.location.hash, route("content/rules/status-effects.md", "blind"));
    assert.deepEqual(app.active(), ["Statuseffekte"]);
    assert.deepEqual(app.scrolls, ["blind", "blind"]);
    assert.deepEqual(app.errors, []);
  } finally { app.close(); }
});

test("following same-hash and different-hash results clears search; back/forward restores pages", async () => {
  const app = home({ hash: route(session(1)) });
  try {
    await until(() => app.heading() === title(1), "first recap");
    app.search(title(1));
    await until(() => app.links().some(link => link.textContent === title(1)), "same-page result");
    app.links().find(link => link.textContent === title(1)).click();
    await until(() => app.heading() === title(1), "same-hash result opens");
    assert.equal(app.window.document.getElementById("search").value, "");
    app.search(title(2));
    await until(() => app.links().some(link => link.textContent === title(2)), "second result");
    app.links().find(link => link.textContent === title(2)).click();
    await until(() => app.heading() === title(2), "second recap opens");
    assert.equal(app.window.location.hash, route(session(2)));
    assert.equal(app.window.document.getElementById("search").value, "");
    assert.deepEqual(app.active(), ["Rückblicke"]);
    app.window.history.back();
    await until(() => app.heading() === title(1), "back navigation");
    app.window.history.forward();
    await until(() => app.heading() === title(2), "forward navigation");
    assert.deepEqual(app.active(), ["Rückblicke"]);
    assert.deepEqual(app.errors, []);
  } finally { app.close(); }
});

test("input while the index is delayed renders only the newest query when it arrives", async () => {
  const gate = deferred();
  const app = home({ holds: { "data/search-index.json": gate } });
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    app.search(title(1));
    assert.match(app.window.document.getElementById("content").textContent, /Suchindex wird geladen/);
    app.search(title(6));
    gate.resolve();
    await until(() => app.links().some(link => link.textContent === title(6)), "latest query");
    assert(!app.links().some(link => link.textContent === title(1)));
    assert.equal(app.requests.filter(path => path === "data/search-index.json").length, 1);
  } finally { gate.resolve(); app.close(); }
});

test("clearing or navigating away while search loads prevents a late result overwrite", async () => {
  for (const action of ["clear", "navigate"]) {
    const gate = deferred();
    const app = home({ holds: { "data/search-index.json": gate } });
    try {
      await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
      app.search(title(1));
      if (action === "clear") app.search("");
      else app.navigate("content/rules/status-effects.md", "blind");
      const expected = action === "clear" ? "Dein nächstes Abenteuer beginnt hier." : "Statuseffekte";
      await until(() => app.heading() === expected, action);
      gate.resolve();
      await flush();
      assert.equal(app.heading(), expected);
      assert.equal(app.window.document.getElementById("search").value, "");
    } finally { gate.resolve(); app.close(); }
  }
});

test("delayed page responses cannot overwrite newer search, routes or errors", async () => {
  const first = deferred();
  const second = deferred();
  const app = home({ holds: { [session(1)]: first, [session(2)]: second } });
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    app.navigate(session(1));
    await until(() => app.requests.includes(session(1)), "first delayed route");
    app.search(title(6));
    await until(() => app.links().some(link => link.textContent === title(6)), "search replaces pending route");
    first.resolve();
    await flush();
    assert.equal(app.heading(), "Suche");
    app.navigate(session(2));
    await until(() => app.requests.includes(session(2)), "second delayed route");
    app.navigate(session(3));
    await until(() => app.heading() === title(3), "newer route");
    second.resolve();
    await flush();
    assert.equal(app.heading(), title(3));
    assert.deepEqual(app.active(), ["Rückblicke"]);
  } finally { first.resolve(); second.resolve(); app.close(); }

  for (const failure of [{ status: 404 }, new Error("offline")]) {
    const gate = deferred();
    const late = home({ holds: { "content/missing.md": gate }, responses: { "content/missing.md": failure } });
    try {
      await until(() => late.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
      late.navigate("content/missing.md");
      await until(() => late.requests.includes("content/missing.md"), "pending failure");
      late.navigate(session(6));
      await until(() => late.heading() === title(6), "new route before failure");
      gate.resolve();
      await flush();
      assert.equal(late.heading(), title(6));
    } finally { gate.resolve(); late.close(); }
  }
});

test("delayed inline reference lookups cannot commit an obsolete page or heading scroll", async () => {
  const gate = deferred();
  const app = home({
    holds: { "data/items/wand.json": gate },
    responses: {
      [session(1)]: "# Old page\n## Old heading\n[[item:wand]]",
      "data/items/index.json": { files: ["wand.json"] },
      "data/items/wand.json": { id: "wand", name: "A wand" }
    }
  });
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    app.navigate(session(1), "old-heading");
    await until(() => app.requests.includes("data/items/wand.json"), "inline lookup");
    app.navigate(session(6));
    await until(() => app.heading() === title(6), "newer page");
    gate.resolve();
    await flush();
    assert.equal(app.heading(), title(6));
    assert(!app.scrolls.includes("old-heading"));
  } finally { gate.resolve(); app.close(); }
});

test("a failed index shows a recoverable error and a later query retries", async () => {
  const gate = deferred();
  const app = home({ holds: { "data/search-index.json": gate }, responses: {
    "data/search-index.json": attempt => attempt === 1 ? { status: 503 } : manifest
  } });
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    app.search(title(1));
    gate.resolve();
    await until(() => app.window.document.getElementById("content").textContent.includes("Bitte erneut suchen"), "index error");
    app.search(title(6));
    await until(() => app.links().some(link => link.textContent === title(6)), "retry results");
    assert.equal(app.requests.filter(path => path === "data/search-index.json").length, 2);
    assert.deepEqual(app.errors, []);
  } finally { gate.resolve(); app.close(); }
});

test("local heading links retain the document path; public routing and search reject unapproved paths", async () => {
  const app = home({ responses: { "content/home.md": "# Home\n## Details\n[Jump](#details)" } });
  try {
    await until(() => app.heading() === "Dein nächstes Abenteuer beginnt hier.", "home");
    assert(app.window.document.querySelector(".hero .section-eyebrow").textContent.includes("Home"));
    assert.deepEqual(app.active(), ["Startseite"]);
    const jump = app.window.document.querySelector(".home-section a");
    assert.equal(jump.getAttribute("href"), route("content/home.md", "details"));
    jump.click();
    await until(() => app.scrolls.includes("details"), "heading navigation");
    assert.equal(app.heading(), "Dein nächstes Abenteuer beginnt hier.");
    assert.deepEqual(app.active(), ["Startseite"]);
  } finally { app.close(); }

  const malicious = { ...manifest, pages: [...manifest.pages, { title: "Secret canary", path: "content/gm/notes.md", text: "secret search canary" }] };
  const publicApp = home({ publicSite: true, responses: { "data/search-index.json": malicious } });
  try {
    await until(() => publicApp.heading() === "Dein nächstes Abenteuer beginnt hier.", "public home");
    publicApp.search("secret search canary");
    await until(() => publicApp.window.document.getElementById("content").textContent.includes("Keine Treffer"), "excluded result");
    publicApp.navigate("content/gm/notes.md");
    await until(() => publicApp.heading() === "Nicht gefunden", "rejected private route");
    assert(!publicApp.requests.includes("content/gm/notes.md"));
  } finally { publicApp.close(); }
});
