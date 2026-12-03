import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { slugify } from "../lib.js";

export const publicRoot = fileURLToPath(new URL("../dist/public/", import.meta.url));

export function readCatalog(file, root = publicRoot) {
  return JSON.parse(readFileSync(join(root, "data", file), "utf8"));
}

export function optionalCatalog(file, root) {
  try { return readCatalog(file, root); }
  catch (error) {
    if (error.code !== "ENOENT") throw error;
    return null;
  }
}

export function catalogReferences(group, root) {
  const index = optionalCatalog(`${group}/index.json`, root);
  const byId = new Map();
  const byName = new Map();
  for (const entry of index?.entries ?? []) {
    byId.set(entry.id, entry);
    for (const name of [entry.name, ...(entry.aliases ?? [])]) {
      const key = slugify(name);
      if (key) byName.set(key, byName.has(key) && byName.get(key) !== entry ? null : entry);
    }
  }
  return reference => {
    const raw = typeof reference === "string" ? reference : reference?.id || reference?.name;
    if (!raw) return null;
    const entry = byId.get(raw) || byId.get(slugify(raw)) || byName.get(slugify(raw));
    return typeof entry?.file === "string" ? optionalCatalog(`${group}/${entry.file}`, root) : null;
  };
}
