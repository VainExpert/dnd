import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { outputRoot, planPublication, privateKey, privatePath, privateRecord, privateText, walkFiles } from "./publication-policy.mjs";

function privatePayloads(sourceRoot) {
  const payloads = new Set();
  function collect(value) {
    if (typeof value === "string") {
      // The tracked cursed items intentionally repeat their public introduction.
      // The curse suffix is the private payload, not that shared introduction.
      const curse = value.match(/(?:^|\n)[ \t]*((?:Fluch:|Curse[.:])[\s\S]*)/i)?.[1];
      for (const text of [value, ...(curse ? [curse, ...curse.split(/\r?\n/)] : value.split(/\r?\n/))]) {
        if (text.trim().length >= 40) payloads.add(text.trim());
      }
    } else if (value && typeof value === "object") Object.values(value).forEach(collect);
  }
  for (const base of ["content", "data"]) {
    const directory = path.join(sourceRoot, base);
    for (const file of walkFiles(directory).filter(privatePath)) {
      if (!/\.(?:json|md)$/i.test(file)) continue;
      const text = fs.readFileSync(path.join(directory, file), "utf8");
      if (file.endsWith(".json")) {
        try { collect(JSON.parse(text)); } catch { collect(text); }
      } else collect(text);
    }
  }
  return [...payloads];
}

export function checkPublication(directory = outputRoot, plan = planPublication()) {
  const actual = walkFiles(directory);
  if (!actual.length) throw new Error("No public output; run node scripts/build-public.mjs first");
  const errors = [];
  const payloads = privatePayloads(plan.sourceRoot);
  for (const relative of actual) {
    if (privatePath(relative)) errors.push(`Private output path: ${relative}`);
    const expected = plan.files.get(relative);
    if (!expected) {
      errors.push(`Unapproved output file: ${relative}`);
      continue;
    }
    const bytes = fs.readFileSync(path.join(directory, relative));
    const approved = expected.source ? fs.readFileSync(expected.source) : expected.content;
    if (!bytes.equals(approved)) errors.push(`Output differs from approved public projection: ${relative}`);
    if (/\.(?:json|js|html|css|md)$/i.test(relative)) {
      const text = bytes.toString("utf8");
      for (const payload of payloads) {
        if (text.includes(payload) || text.includes(JSON.stringify(payload).slice(1, -1))) {
          errors.push(`Private source payload found in ${relative}`);
          break;
        }
      }
    }
    if (relative.endsWith(".json")) {
      function inspect(value) {
        if (privateRecord(value)) errors.push(`Private record in ${relative}`);
        if (typeof value === "string" && privateText(value)) errors.push(`Private text in ${relative}`);
        if (value && typeof value === "object") {
          for (const [key, entry] of Object.entries(value)) {
            if (!Array.isArray(value) && privateKey(key)) errors.push(`Private field ${key} in ${relative}`);
            inspect(entry);
          }
        }
      }
      inspect(JSON.parse(bytes));
    }
  }
  for (const relative of plan.files.keys()) {
    if (!actual.includes(relative)) errors.push(`Missing output file: ${relative}`);
  }
  function requireTarget(from, href) {
    if (!href || /^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(href) || href.includes("${")) return;
    const url = new URL(href, `https://publication.invalid/${from}`);
    const target = decodeURIComponent(url.pathname).slice(1);
    if (!plan.files.has(target)) errors.push(`Broken public link in ${from}: ${href}`);
    if (url.hash) {
      const content = decodeURIComponent(url.hash.slice(1)).split("#")[0];
      if (content.startsWith("content/") && !plan.files.has(content)) errors.push(`Unapproved content link in ${from}: ${content}`);
    }
  }
  for (const [relative, entry] of plan.files) {
    if (!entry.content) continue;
    const text = entry.content.toString();
    if (relative.endsWith(".html")) {
      for (const match of text.matchAll(/\b(?:href|src)=["']([^"']+)["']/gi)) requireTarget(relative, match[1]);
      for (const match of text.matchAll(/^\s*import\b(?:[^;\n]*?from\s*|\s*)["']([^"']+)["']/gm)) requireTarget(relative, match[1]);
    }
    if (relative.endsWith(".md")) {
      for (const match of text.matchAll(/\]\(([^)]+)\)/g)) requireTarget(relative, match[1]);
    }
  }
  if (errors.length) throw new Error(`Publication check failed:\n${errors.map(error => `- ${error}`).join("\n")}`);
  return { fileCount: actual.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  checkPublication();
  console.log("Publication check passed: only approved public files and fields; local links resolve.");
}
