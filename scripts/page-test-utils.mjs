import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { JSDOM, VirtualConsole } from "jsdom";

export const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Run trusted production page/module code against real local JSON, without a server
// or script privileges for data. Counts every fetch invocation, including 404 probes.
export async function renderDetailPage(page, query, { root = projectRoot, host = "localhost", librarySource, beforeRun } = {}) {
  const html = fs.readFileSync(path.join(root, page), "utf8");
  let source = librarySource ?? fs.readFileSync(path.join(root, "lib.js"), "utf8");
  const modules = [];
  if (page === "pages/spieler/pc.html") {
    modules.push("campaign-client.js", "character-sheet.js", "character-sheet-controls.js");
  } else if (new URLSearchParams(query).has("campaign")) {
    modules.push("campaign-client.js");
  }
  source += "\n" + modules.map(file => fs.readFileSync(path.join(projectRoot, file), "utf8")
    .replace(/^import .* from .*;\r?\n/gm, "")).join("\n");
  const requests = [];
  const warnings = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on("jsdomError", error => {
    if (!error.message.startsWith("Not implemented: navigation")) warnings.push([error.message]);
  });
  const dom = new JSDOM(html, { url: `http://${host}/${page}?${query}`, runScripts: "outside-only", virtualConsole });
  const { window } = dom;
  window.TextDecoder = TextDecoder;
  window.console.warn = (...args) => warnings.push(args);
  window.console.error = (...args) => warnings.push(args);
  window.DND_PUBLICATION = fs.existsSync(path.join(root, "publication.js")) ? {} : undefined;
  window.fetch = async (url, options = {}) => {
    const resolved = new URL(url, window.location.href);
    const relative = decodeURIComponent(resolved.pathname.slice(1));
    const file = path.resolve(root, relative);
    if (!file.startsWith(path.resolve(root) + path.sep)) throw new Error("Request escaped the test root");
    requests.push({ url: relative, cache: options.cache });
    if (!fs.existsSync(file)) return { ok: false, status: 404 };
    return { ok: true, status: 200, json: async () => JSON.parse(fs.readFileSync(file, "utf8")) };
  };
  const names = [...source.matchAll(/^export (?:async )?function (\w+)/gm)].map(match => match[1]);
  window.eval(`${source.replace(/^export /gm, "")}\nwindow.library = {${names.join(",")}};`);
  const moduleSource = page === "pages/kampagne/catalog.html" ? fs.readFileSync(path.join(root, "campaign-catalog.js"), "utf8")
    : html.match(/<script type="module">([\s\S]*?)<\/script>/)[1];
  const module = moduleSource
    .replace(/\bimport\s*\{([^}]*)\}\s*from\s*"[^"]*";/g, (_, bindings) => `const {${bindings.replace(/\s+as\s+/g, ": ")}} = window.library;`);
  try {
    beforeRun?.(window);
    await window.eval(`(async () => { ${module} })()`);
    return { dom, requests, warnings };
  } catch (error) { window.close(); throw error; }
}

export function requestCounts(requests) {
  const counts = new Map();
  for (const { url } of requests) counts.set(url, (counts.get(url) || 0) + 1);
  const recordRequests = requests.filter(({ url }) => !url.endsWith("/index.json"));
  return {
    total: requests.length,
    records: recordRequests.length,
    duplicateCalls: [...counts.values()].reduce((sum, count) => sum + count - 1, 0),
    collections: Object.fromEntries([...new Set(requests.map(({ url }) => path.posix.dirname(url)))].sort().map(directory => [directory, requests.filter(({ url }) => path.posix.dirname(url) === directory).length]))
  };
}
