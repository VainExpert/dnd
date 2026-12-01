import fs from "node:fs";
import path from "node:path";
import { projectRoot, renderDetailPage, requestCounts } from "./page-test-utils.mjs";

const pages = [
  ["pages/spieler/pc.html", "id=abraxas"],
  ["pages/spieler/pc.html", "id=abraxas&view=player"],
  ["pages/items/item.html", "id=zauberstab-des-feuerwerks"],
  ["pages/zauber/spell.html", "id=brennende-haende"],
  ["pages/bestiarium/monster.html", "id=erwachsener-silberdrache"],
  ["pages/bestiarium/npc.html", "id=amalia-scaleheart"]
];
const results = [];
for (const [page, query] of pages) {
  const { dom, requests, warnings } = await renderDetailPage(page, query);
  try {
    const heading = dom.window.document.querySelector("#view h1")?.textContent;
    if (!heading || warnings.length) throw new Error(`${page}: failed to render (${JSON.stringify(warnings)})`);
    results.push({ page, query, heading, ...requestCounts(requests) });
  } finally { dom.window.close(); }
}
console.log(JSON.stringify(results, null, 2));
if (process.argv[2]) fs.writeFileSync(path.resolve(projectRoot, process.argv[2]), JSON.stringify(results, null, 2) + "\n");
