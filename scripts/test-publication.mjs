import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { test } from "node:test";
import { checkPublication } from "./check-publication.mjs";
import { planPublication, projectPublic, projectRoot, readJson, safeRelative } from "./publication-policy.mjs";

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
    assert.equal(creature.type.type, "Humanoid");
  } finally {
    if (previousLocation === undefined) delete globalThis.location;
    else globalThis.location = previousLocation;
  }
});
