import { normalizeAssetLabels } from "../campaign-map.js";
import { requireDm, requireValue } from "./campaign-errors.mjs";
import { isRevision } from "./state.mjs";
import { transaction } from "./store.mjs";

export function readAssetLabels(db, campaignId, mapIds, icons) {
  const rows = db.prepare(`
    SELECT l.kind, l.asset_id AS id, l.title, l.tags, l.revision
    FROM campaign_asset_labels l
    LEFT JOIN maps m ON m.campaign_id = l.campaign_id AND l.kind = 'map' AND m.id = l.asset_id
    WHERE l.campaign_id = ? AND (l.kind = 'icon' OR m.id IS NOT NULL)
    ORDER BY l.kind, l.asset_id
  `).all(campaignId);
  return rows.filter(row => (row.kind === "map" ? mapIds : icons).has(row.id))
    .map(row => ({ ...row, tags: JSON.parse(row.tags) }));
}

export function changeAssetLabels(db, campaign, body, mapIds, icons) {
  requireDm(campaign);
  const { kind, id, revision } = body;
  requireValue((kind === "map" || kind === "icon") && typeof id === "string" && isRevision(revision), "Invalid asset or revision.");
  requireValue((kind === "map" ? mapIds : icons).has(id), "Catalog entry not found.", 404);
  const labels = normalizeAssetLabels(body.title, body.tags);
  requireValue(labels, "Use a title of 1–160 characters and up to 60 tags of 1–48 characters each.");
  return transaction(db, () => {
    if (kind === "map") {
      requireValue(db.prepare("SELECT 1 FROM maps WHERE campaign_id = ? AND id = ?").get(campaign.id, id),
        "Map not found in this campaign.", 404);
    }
    const previous = db.prepare(`
      SELECT revision FROM campaign_asset_labels WHERE campaign_id = ? AND kind = ? AND asset_id = ?
    `).get(campaign.id, kind, id);
    requireValue((previous?.revision ?? 0) === revision, "Catalog labels changed. Reload before saving.", 409);
    const next = revision + 1;
    db.prepare(`
      INSERT INTO campaign_asset_labels (campaign_id, kind, asset_id, title, tags, revision) VALUES (?, ?, ?, ?, ?, ?)
      ON CONFLICT(campaign_id, kind, asset_id) DO UPDATE SET title = excluded.title, tags = excluded.tags, revision = excluded.revision
    `).run(campaign.id, kind, id, labels.title, JSON.stringify(labels.tags), next);
    return { kind, id, ...labels, revision: next };
  });
}
