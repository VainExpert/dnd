import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { outputRoot, projectRoot, readJson } from "./publication-policy.mjs";

// Run against any ordinary static server whose document root is dist/public.
const base = new URL(process.argv[2] || "http://127.0.0.1:8765/");
const policy = readJson(projectRoot, "publication/manifest.json");
let checked = 0;
async function expectStatus(relative, expected) {
  const response = await fetch(new URL(relative, base));
  assert.equal(response.status, expected, `${relative}: expected HTTP ${expected}, received ${response.status}`);
  if (expected === 200) {
    const file = relative.split(/[?#]/)[0];
    const served = Buffer.from(await response.arrayBuffer());
    assert(served.equals(fs.readFileSync(path.join(outputRoot, file))), `${relative}: server is not serving the checked public output`);
  } else await response.body?.cancel();
  checked++;
}

for (const file of [
  "data/items/gm/muenze-des-kaufens-fluch.json",
  "data/items/gm/robben-umhang-fluch.json",
  "content/lore/gm/index.md", "pages/werkzeuge/gm-screen.html",
  "assets/json-templates/pc.json", "publication/manifest.json", "scripts/build-public.mjs",
  ".git/config", "data/items/gm/muenze-des-kaufens-fluch.json?view=player",
  "data/items/%67%6d/robben-umhang-fluch.json"
]) await expectStatus(file, 404);

for (const file of [
  "index.html", "publication.js", "app.js", "lib.js", "nav.js", "data/search-index.json",
  "pages/items/item.html?id=muenze-des-kaufens&view=player",
  "data/items/muenze-des-kaufens.json", "data/items/robben-umhang.json",
  "pages/spieler/pc.html?id=abraxas&view=player",
  "pages/spieler/pc.html?id=abraxas&view=gm&gm=1&sheet=1",
  "data/pcs/abraxas.json", "pages/bestiarium/npc.html?id=amalia-scaleheart&view=player",
  "data/monsters/npc/amalia-scaleheart.json", "data/tables/tables-data.js",
  ...policy.content.map(entry => entry.path)
]) await expectStatus(file, 200);

const monsters = JSON.parse(fs.readFileSync(path.join(outputRoot, "data/monsters/index.json"))).files;
await expectStatus(`data/monsters/${monsters[0]}`, 200);
console.log(`Public HTTP verification passed: ${checked} direct requests, GM paths return 404, player pages and data return the checked output.`);
