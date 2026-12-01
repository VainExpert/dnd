import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectionIndex } from "./collection-identities.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
// Preserve each existing file list and its order. Rebuild identities only; do not
// discover new files or implicitly add local/private records to a collection.
function visit(directory) {
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    if (entry.isDirectory()) visit(path.join(directory, entry.name));
    else if (entry.name === "index.json") {
      const indexPath = path.join(directory, entry.name);
      const current = JSON.parse(fs.readFileSync(indexPath, "utf8"));
      if (!Array.isArray(current.files)) continue;
      const entries = current.files.map(file => ({ file, record: JSON.parse(fs.readFileSync(path.join(directory, file), "utf8")) }));
      fs.writeFileSync(indexPath, JSON.stringify(collectionIndex(entries), null, 2) + "\n");
      console.log(`Updated ${path.relative(root, indexPath)} (${entries.length} identities)`);
    }
  }
}
visit(path.join(root, "data"));
