import path from "node:path";

// Match the ID normalization used by links and lookups in lib.js.
export function identityKey(value) {
  return String(value ?? "").trim().toLowerCase().normalize("NFKD")
    .replace(/\u00df/g, "ss").replace(/[\u0300-\u036f]/g, "")
    .replace(/['"`´’]/g, "").replace(/&/g, " und ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

export function canonicalId(record, file) {
  return String(record?.id || record?.slug || path.posix.basename(file, ".json"));
}

export function collectionIssues(entries) {
  const errors = [];
  const ids = new Map();
  const aliases = new Map();
  for (const { file, record } of entries) {
    const id = identityKey(canonicalId(record, file));
    if (!id) errors.push(`empty canonical ID in ${file}`);
    else if (ids.has(id)) errors.push(`duplicate canonical ID "${id}" in ${ids.get(id)} and ${file}`);
    else ids.set(id, file);
    if (record?.aliases != null && !Array.isArray(record.aliases)) errors.push(`aliases must be an array in ${file}`);
    for (const alias of Array.isArray(record?.aliases) ? record.aliases : []) {
      if (typeof alias !== "string") { errors.push(`alias must be a string in ${file}`); continue; }
      const key = identityKey(alias);
      if (!key) { errors.push(`empty alias in ${file}`); continue; }
      if (aliases.has(key) && aliases.get(key) !== file) {
        errors.push(`ambiguous alias "${alias}" in ${aliases.get(key)} and ${file}`);
      } else aliases.set(key, file);
    }
  }
  for (const [alias, file] of aliases) {
    if (ids.has(alias) && ids.get(alias) !== file) {
      errors.push(`alias "${alias}" in ${file} conflicts with canonical ID in ${ids.get(alias)}`);
    }
  }
  return errors;
}

export function collectionIndex(entries) {
  const issues = collectionIssues(entries);
  if (issues.length) throw new Error(issues.join("; "));
  const aliases = {};
  for (const { file, record } of entries) {
    const id = canonicalId(record, file);
    if (identityKey(id) !== identityKey(path.posix.basename(file, ".json"))) aliases[id] = file;
    for (const alias of record?.aliases || []) aliases[alias] = file;
  }
  return {
    files: entries.map(entry => entry.file),
    // Only identities, never descriptions/statistics. Publication calls this after
    // projecting approved records, so private sources cannot leak into metadata.
    entries: entries.map(({ file, record }) => {
      const id = canonicalId(record, file);
      return {
        id,
        name: String(record?.name || record?.title || record?.titel || record?.label || record?.character?.identity?.name || id),
        file,
        ...(record?.aliases?.length ? { aliases: record.aliases } : {})
      };
    }),
    ...(Object.keys(aliases).length ? { aliases } : {})
  };
}
