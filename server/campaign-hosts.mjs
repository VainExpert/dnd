import { requireValue, textValue } from "./campaign-errors.mjs";
import { safeId, transaction } from "./store.mjs";

export function canHostCampaign(db, username) {
  return Boolean(username && db.prepare("SELECT 1 FROM campaign_hosts WHERE username = ?").get(username));
}

export function createCampaign(db, username, body, { operator = false } = {}) {
  return transaction(db, () => {
    requireValue(operator || canHostCampaign(db, username), "Die Kampagnenerstellung wurde für dein Konto nicht freigegeben.", 403);
    requireValue(typeof body.id === "string" && safeId.test(body.id), "Verwende eine Kampagnen-ID aus Kleinbuchstaben, Zahlen, Bindestrichen oder Unterstrichen.");
    const name = textValue(body.name, "Der Kampagnenname", 120);
    const added = db.prepare("INSERT INTO campaigns VALUES (?, ?) ON CONFLICT(id) DO NOTHING").run(body.id, name);
    requireValue(added.changes, "Die Kampagnen-ID ist bereits vergeben.", 409);
    db.prepare("INSERT INTO members VALUES (?, ?, 'dm')").run(body.id, username);
    return { id: body.id, name, role: "dm" };
  });
}
