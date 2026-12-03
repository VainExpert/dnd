import { safeId } from "./store.mjs";
import { isNumber, isText } from "./campaign-errors.mjs";

const objectTypes = new Set(["token", "icon", "marker", "text", "shape", "note", "fog"]);
const layers = new Set(["tokens", "markers", "notes", "player", "gm"]);

export const isRevision = value => Number.isSafeInteger(value) && value >= 0;
export const isHp = value => Number.isInteger(value) && value >= 0 && value <= 9999;

export function readCharacter(db, campaign, id, username) {
  return db.prepare(`
    SELECT id, name, hp, temp_hp, revision FROM characters
    WHERE campaign_id = ? AND id = ? AND (? = 'dm' OR owner = ?)
  `).get(campaign.id, id, campaign.role, username);
}

export function updateCharacter(db, campaignId, id, { hp, temp_hp, revision }) {
  return db.prepare(`
    UPDATE characters SET hp = ?, temp_hp = ?, revision = revision + 1
    WHERE campaign_id = ? AND id = ? AND revision = ?
    RETURNING id, name, hp, temp_hp, revision
  `).get(hp, temp_hp, campaignId, id, revision);
}

export function readMap(db, campaignId, id) {
  const row = db.prepare(`
    SELECT m.id, coalesce(l.title, m.name) AS name, m.objects, m.revision, l.tags, l.revision AS label_revision
    FROM maps m LEFT JOIN campaign_asset_labels l ON l.campaign_id = m.campaign_id AND l.kind = 'map' AND l.asset_id = m.id
    WHERE m.campaign_id = ? AND m.id = ?
  `).get(campaignId, id);
  if (!row) return null;
  const { tags, label_revision, ...map } = row;
  return { ...map, objects: JSON.parse(map.objects),
    ...(tags !== null ? { assetLabels: { kind: "map", id, title: map.name, tags: JSON.parse(tags), revision: label_revision } } : {}) };
}

export function updateMap(db, campaignId, id, revision, objects) {
  return db.prepare(`
    UPDATE maps SET objects = ?, revision = revision + 1
    WHERE campaign_id = ? AND id = ? AND revision = ? RETURNING revision
  `).get(JSON.stringify(objects), campaignId, id, revision);
}

export function validateMapObjects(input, mapId, icons, characters) {
  if (!Array.isArray(input) || input.length > 500) return null;
  const ids = new Set();
  const objects = [];
  for (const object of input) {
    if (!object || typeof object.id !== "string" || !safeId.test(object.id) || ids.has(object.id)) return null;
    const {
      id, type, x, y, width, height, size, rotation, label, color, iconId,
      visibleToPlayers, gmOnly, locked, notes, layer, order, createdAt, updatedAt
    } = object;
    if (!objectTypes.has(type) || !layers.has(layer)) return null;
    if (!isNumber(x, 0, 1) || !isNumber(y, 0, 1) || !isNumber(size, 1, 4000) || !isNumber(rotation, -360, 360)) return null;
    if (width !== undefined && !isNumber(width, 1, 4000)) return null;
    if (height !== undefined && !isNumber(height, 1, 4000)) return null;
    if (!isText(label, 240) || !isText(notes, 4000) || !isText(createdAt, 64) || !isText(updatedAt, 64)) return null;
    if (typeof color !== "string" || !/^#[\da-f]{6}$/i.test(color) || !isNumber(order, 0, 1000000)) return null;
    if (typeof iconId !== "string" || (iconId && !icons.has(iconId))) return null;
    if ([visibleToPlayers, gmOnly, locked].some(value => typeof value !== "boolean")) return null;
    const characterId = object.characterId || undefined;
    if (characterId && (!["token", "icon"].includes(type) || !characters.has(characterId))) return null;
    const fogWidth = type === "fog" ? object.fogWidth : undefined;
    const fogHeight = type === "fog" ? object.fogHeight : undefined;
    if (type === "fog" && (!isNumber(fogWidth, 0.01, 1) || !isNumber(fogHeight, 0.01, 1))) return null;

    ids.add(id);
    objects.push({
      id, type, mapId, x, y, width, height, size, rotation, label, color, iconId,
      imagePath: iconId ? `../../assets/icons/${icons.get(iconId)}` : "",
      visibleToPlayers, gmOnly, locked, notes, layer, order, createdAt, updatedAt, characterId, fogWidth, fogHeight
    });
  }
  return objects;
}
