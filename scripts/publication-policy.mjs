import fs from "node:fs";
import path from "node:path";
import { collectionIndex } from "./collection-identities.mjs";
import { fileURLToPath } from "node:url";

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const outputRoot = path.join(projectRoot, "dist", "public");

export function privatePath(value) {
  const normalized = decodeURIComponent(String(value)).replaceAll("\\", "/");
  return normalized.split("/").some(part => /^(?:gm|dm|private|secret)(?:[._-]|$)/i.test(part)
    || /[._-](?:gm|dm|private|secret)(?:[._-]|$)/i.test(part) || part.startsWith("."));
}

export function privateKey(key) {
  const normalized = String(key).replace(/([a-z])([A-Z])/g, "$1_$2").toLowerCase();
  return /(?:^|[_ -])(?:gm|dm|private|secret|secrets|hidden|spoiler|spoilers)(?:[_ -]|$)/.test(normalized)
    || /^(?:notes|backstory|history|personality)$/.test(normalized);
}

export function privateRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) && Object.entries(value).some(([key, entry]) => {
    const normalized = key.replaceAll("_", "").replaceAll("-", "").toLowerCase();
    return ["gmonly", "dmonly", "private", "secret", "hidden"].includes(normalized) && !!entry
      || ["public", "playervisible", "visibletoplayers"].includes(normalized) && entry === false
      || ["visibility", "audience", "access"].includes(normalized) && /^(gm|dm|private|secret|hidden)$/i.test(String(entry));
  });
}

export function privateText(value) {
  // Currency "GM" and ordinary mentions of the DM are not secret markers.
  return /(?:\b(?:GM|DM|SL)\s*:|\bNur\s+(?:GM|DM|SL)\b|\[(?:GM|DM|SL|private|secret)\]|\b(?:Geheimnis|Secret)\s*:|<!--\s*(?:gm|dm|private|secret))/i.test(value);
}

export function safeRelative(value) {
  if (typeof value !== "string" || !value || value.includes("\\") || value.startsWith("/")
    || value.split("/").some(part => !part || part === "." || part === "..") || /[?#:\0]/.test(value)) {
    throw new Error(`Invalid publication path: ${value}`);
  }
  if (privatePath(value)) throw new Error(`Private path cannot be approved: ${value}`);
  return value;
}

export function sourceFile(root, relative) {
  safeRelative(relative);
  const target = path.resolve(root, relative);
  if (!target.startsWith(path.resolve(root) + path.sep)) throw new Error("Path escapes source root");
  let current = path.resolve(root);
  for (const part of relative.split("/")) {
    current = path.join(current, part);
    if (fs.lstatSync(current).isSymbolicLink()) throw new Error(`Publication refuses symlink: ${relative}`);
  }
  if (!fs.statSync(target).isFile()) throw new Error(`Not a file: ${relative}`);
  return target;
}

export function readJson(root, relative) {
  return JSON.parse(fs.readFileSync(sourceFile(root, relative), "utf8"));
}

export function projectPublic(value, schema) {
  if (!schema || privateRecord(value)) return undefined;
  if (value === null) return null;
  if (Array.isArray(value)) {
    if (!schema.items) return undefined;
    return value.map(entry => projectPublic(entry, schema.items)).filter(entry => entry !== undefined);
  }
  if (typeof value === "object") {
    if (!schema.properties) return undefined;
    const result = {};
    for (const [key, entry] of Object.entries(value)) {
      if (privateKey(key) || !Object.hasOwn(schema.properties, key)) continue;
      const projected = projectPublic(entry, schema.properties[key]);
      if (projected !== undefined) result[key] = projected;
    }
    return result;
  }
  if (!schema.scalar) return undefined;
  if (typeof value === "string" && (privateText(value) || /(?:^|\/)data\/[^\s]*\/(?:gm|private)\//i.test(value))) return undefined;
  return value;
}

export function stripPrivateMarkdown(text, filename) {
  const stripped = text.replace(/<!--\s*(?:GM|DM|PRIVATE):START\s*-->[\s\S]*?<!--\s*(?:GM|DM|PRIVATE):END\s*-->/gi, "");
  if (/<!--\s*(?:GM|DM|PRIVATE)(?::|\b)/i.test(stripped)) throw new Error(`Unclosed or unsupported private block in ${filename}`);
  if (privateText(stripped)) throw new Error(`Private text marker in ${filename}; move it to a private file or a PRIVATE:START/END block`);
  return stripped;
}

export function walkFiles(root) {
  if (!fs.existsSync(root)) return [];
  const result = [];
  function walk(directory, prefix = "") {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const relative = prefix + entry.name;
      if (entry.isSymbolicLink()) throw new Error(`Refusing symlink: ${relative}`);
      if (entry.isDirectory()) walk(path.join(directory, entry.name), relative + "/");
      else if (entry.isFile()) result.push(relative);
    }
  }
  walk(root);
  return result.sort();
}

const jsonBytes = value => Buffer.from(JSON.stringify(value, null, 2) + "\n");

export function buildSearchManifest(root = projectRoot, policy = readJson(root, "publication/manifest.json")) {
  const seen = new Set();
  const pages = policy.content.map(entry => {
    const relative = safeRelative(entry.path);
    if (!relative.startsWith("content/") || !relative.endsWith(".md")) throw new Error(`Not a Markdown content page: ${relative}`);
    if (seen.has(relative)) throw new Error(`Duplicate Markdown page: ${relative}`);
    seen.add(relative);
    const text = stripPrivateMarkdown(fs.readFileSync(sourceFile(root, relative), "utf8"), relative);
    const title = text.match(/^#\s+(.+?)\s*#*\s*$/m)?.[1] || entry.title || relative;
    return { title, path: relative, text };
  });
  return { version: 1, pages };
}

export function planPublication(root = projectRoot, policy = readJson(root, "publication/manifest.json")) {
  const files = new Map();
  const assets = new Set(policy.assetFiles.map(safeRelative));
  const usedAssets = new Set();
  if (policy.version !== 1) throw new Error("Unsupported publication policy version");
  const add = (relative, content) => {
    safeRelative(relative);
    if (files.has(relative)) throw new Error(`Duplicate publication path: ${relative}`);
    files.set(relative, { content: Buffer.isBuffer(content) ? content : Buffer.from(content) });
  };
  function findAssets(value) {
    if (typeof value === "string") {
      for (const match of value.matchAll(/(?:\.\.\/|\.\/|\/)?(assets\/[^\n"'<>]*?\.(?:png|jpe?g|webp|svg))/gi)) {
        const relative = decodeURIComponent(match[1]);
        safeRelative(relative);
        if (!assets.has(relative)) throw new Error(`Unapproved asset reference: ${relative}`);
        usedAssets.add(relative);
      }
    } else if (Array.isArray(value)) value.forEach(findAssets);
    else if (value && typeof value === "object") Object.values(value).forEach(findAssets);
  }

  for (const collection of policy.collections) {
    const published = [];
    for (const file of collection.files) {
      safeRelative(file);
      const relative = `${collection.directory}/${file}`;
      const projected = projectPublic(readJson(root, relative), collection.schema);
      if (!projected || !Object.keys(projected).length) continue;
      findAssets(projected);
      add(relative, jsonBytes(projected));
      published.push({ file, record: projected });
    }
    const index = collectionIndex(published.map(({ file, record }) => ({
      file,
      record: { ...record, aliases: [...(record.aliases ?? []), ...(record.public_aliases ?? [])] }
    })));
    // Display aliases also live on index entries, where they are values rather than field names.
    const aliases = Object.entries(index.aliases ?? {}).filter(([alias]) => !privateKey(alias));
    if (aliases.length) index.aliases = Object.fromEntries(aliases);
    else delete index.aliases;
    add(`${collection.directory}/index.json`, jsonBytes(index));
  }

  for (const catalog of policy.assetCatalogs) {
    const entries = readJson(root, `${catalog.directory}/index.json`)[catalog.key];
    const approved = new Set(catalog.files.map(safeRelative));
    const projected = entries.filter(entry => !privateRecord(entry) && approved.has(entry.file) && !privatePath(entry.file))
      .map(entry => projectPublic(entry, catalog.schema)).filter(entry => entry?.file);
    for (const entry of projected) {
      const relative = `${catalog.assetDirectory}/${entry.file}`;
      if (!assets.has(relative)) throw new Error(`Unapproved catalog asset: ${relative}`);
      usedAssets.add(relative);
    }
    add(`${catalog.directory}/index.json`, jsonBytes({ [catalog.key]: projected }));
  }

  const searchManifest = buildSearchManifest(root, policy);
  for (const { path: relative, text } of searchManifest.pages) {
    findAssets(text);
    add(relative, text);
  }
  add("data/search-index.json", jsonBytes(searchManifest));
  const contentFiles = searchManifest.pages.map(entry => entry.path);
  const pageFiles = policy.staticFiles.filter(file => file.endsWith(".html"));
  const runtime = { public: true, contentFiles, pageFiles };
  add("publication.js", `window.DND_PUBLICATION = Object.freeze(${JSON.stringify(runtime)});\n`);

  for (const relative of policy.staticFiles) {
    let text = fs.readFileSync(sourceFile(root, relative), "utf8");
    if (relative.endsWith(".html")) {
      const prefix = "../".repeat(relative.split("/").length - 1) || "./";
      text = text.replace("<head>", `<head>\n  <script src="${prefix}publication.js"></script>`);
      text = text.replace(/<a\b[^>]*href=["']([^"']+)["'][^>]*>[\s\S]*?<\/a>/gi, (anchor, href) => {
        if (/^(?:[a-z]+:|#)/i.test(href) || href.includes("${")) return anchor;
        const target = path.posix.normalize(path.posix.join(path.posix.dirname(relative), href.split(/[?#]/)[0]));
        return target.endsWith(".html") && !pageFiles.includes(target) ? "" : anchor;
      });
    }
    findAssets(text);
    add(relative, text);
  }

  // Never copy the source bundle: it can contain stale or private table payloads.
  const tables = JSON.parse(files.get("data/tables/index.json").content).files;
  const tableData = Object.fromEntries(tables.map(file => [file, JSON.parse(files.get(`data/tables/${file}`).content)]));
  add("data/tables/tables-data.js", `export const TABLE_FILES = ${JSON.stringify(tables)};\nexport const TABLE_DATA_BY_FILE = ${JSON.stringify(tableData)};\n`);
  for (const relative of usedAssets) files.set(relative, { source: sourceFile(root, relative) });
  return { files, runtime, sourceRoot: root };
}
