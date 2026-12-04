import { randomUUID } from "node:crypto";
import { requireValue } from "./campaign-errors.mjs";

export function prepareConfirmation(db, campaignId, kind, payload) {
  const now = Math.floor(Date.now() / 1000);
  db.prepare("DELETE FROM campaign_confirmations WHERE campaign_id = ? AND expires <= ?").run(campaignId, now);
  const id = randomUUID();
  db.prepare("INSERT INTO campaign_confirmations (campaign_id, id, kind, payload, expires) VALUES (?, ?, ?, ?, ?)")
    .run(campaignId, id, kind, JSON.stringify(payload), now + 900);
  return id;
}

// Call inside the transaction that applies the preview.
export function applyConfirmation(db, campaignId, kind, id, apply) {
  requireValue(typeof id === "string", "Ungültige Bestätigung.");
  const row = db.prepare("SELECT * FROM campaign_confirmations WHERE campaign_id = ? AND kind = ? AND id = ?")
    .get(campaignId, kind, id);
  if (row?.applied) return;
  requireValue(row && row.expires > Date.now() / 1000, "Die Vorschau ist abgelaufen. Erstelle sie erneut.", 422);
  apply(JSON.parse(row.payload));
  db.prepare("UPDATE campaign_confirmations SET applied = 1 WHERE campaign_id = ? AND id = ?").run(campaignId, id);
}
