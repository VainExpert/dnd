export function activeFog(objects) {
  return objects.filter(object => object.type === "fog" && object.visibleToPlayers && !object.gmOnly && object.layer !== "gm");
}

export function coveredByFog(x, y, fog) {
  return fog.some(area => Math.abs(x - area.x) <= area.fogWidth / 2 && Math.abs(y - area.y) <= area.fogHeight / 2);
}

export function visibleMapObject(object, fog) {
  return object.visibleToPlayers && !object.gmOnly && object.layer !== "gm" &&
    (object.type === "fog" || !coveredByFog(object.x, object.y, fog));
}

export function mapGridDimensions(map) {
  function dimensions(width, height) {
    const columns = Number(width);
    const rows = Number(height);
    return columns > 0 && rows > 0 && columns <= 500 && rows <= 500 ? { columns, rows } : null;
  }
  if (!map) return null;
  if (Object.hasOwn(map, "grid_size")) {
    return dimensions(map.grid_size?.columns, map.grid_size?.rows);
  }
  const legacyGrid = map.size?.grid;
  if (legacyGrid) {
    const existing = dimensions(legacyGrid.w ?? legacyGrid.width ?? legacyGrid.cols ?? legacyGrid.columns,
      legacyGrid.h ?? legacyGrid.height ?? legacyGrid.rows);
    if (existing) return existing;
  }
  const label = [map.size, map.title, map.file].filter(Boolean).join(" ");
  const match = label.match(/\b(\d{1,3}(?:\.\d+)?)\s*[x×]\s*(\d{1,3}(?:\.\d+)?)\b/i);
  return match ? dimensions(match[1], match[2]) : null;
}

export function matchesCatalogSearch(query, fields) {
  const normalize = value => String(value).normalize("NFKD").toLowerCase()
    .replace(/\p{M}/gu, "").replaceAll("×", "x").replace(/[^\p{L}\p{N}.]+/gu, " ").trim();
  const haystack = normalize(fields.filter(Boolean).join(" "));
  return normalize(query).split(/\s+/).every(term => haystack.includes(term));
}

export function normalizeAssetLabels(title, tags) {
  const valid = (value, max) => typeof value === "string" && value.trim().length > 0 &&
    value.trim().length <= max && !/\p{Cc}/u.test(value);
  if (!valid(title, 160) || !Array.isArray(tags) || tags.length > 60 || tags.some(tag => !valid(tag, 48))) return null;
  const unique = new Map();
  for (const tag of tags) {
    const text = tag.trim();
    const key = text.normalize("NFC").toLowerCase();
    if (!unique.has(key)) unique.set(key, text);
  }
  return { title: title.trim(), tags: [...unique.values()] };
}
