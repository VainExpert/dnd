import fs from "node:fs";
import path from "node:path";
import { buildSearchManifest, projectRoot } from "./publication-policy.mjs";

const manifest = buildSearchManifest();
fs.writeFileSync(path.join(projectRoot, "data/search-index.json"), JSON.stringify(manifest, null, 2) + "\n");
console.log(`Generated search manifest for ${manifest.pages.length} approved Markdown pages.`);
