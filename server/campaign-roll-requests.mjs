import { randomInt, randomUUID } from "node:crypto";
import { rollDiceExpression } from "../lib.js";
import { markTurnUse } from "./campaign-activity.mjs";
import { saveRoll } from "./campaign-data.mjs";
import { isInteger, requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { characterCheckOptions, resolveCharacterCheck } from "./character-checks.mjs";
import { safeId, transaction } from "./store.mjs";

export function rollRequests(db, campaign, username, root, body) {
  if (body) transaction(db, () => {
    if (body.action === "create") {
      requireDm(campaign);
      const { characterIds, optionId, dc = null, mode = "normal" } = body;
      requireValue(typeof optionId === "string" && Array.isArray(characterIds) && characterIds.length > 0 &&
        characterIds.length <= 60 && new Set(characterIds).size === characterIds.length &&
        characterIds.every(id => typeof id === "string" && safeId.test(id)) &&
        (dc === null || isInteger(dc, 1, 99)) && ["normal", "advantage", "disadvantage"].includes(mode), "Ungültige Würfelanfrage.");
      const requestId = randomUUID();
      db.prepare("INSERT INTO roll_requests (campaign_id, id, label, option_id, dc, mode, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)")
        .run(campaign.id, requestId, textValue(body.label, "Die Bezeichnung", 120), optionId, dc, mode, new Date().toISOString());
      for (const id of characterIds) {
        const selected = characterCheckOptions(db, campaign, username, id, root).checks.find(check => check.id === optionId);
        requireValue(selected && ["save", "check"].includes(selected.kind), "Dieser Wurf ist nicht für alle gewählten Charaktere verfügbar.", 422);
        db.prepare("INSERT INTO roll_responses (campaign_id, request_id, character_id) VALUES (?, ?, ?)").run(campaign.id, requestId, id);
      }
      return;
    }
    requireValue(typeof body.id === "string", "Ungültige Würfelanfrage.");
    const request = db.prepare("SELECT * FROM roll_requests WHERE campaign_id = ? AND id = ?").get(campaign.id, body.id);
    requireValue(request, "Würfelanfrage nicht gefunden.", 404);
    if (body.action === "close") {
      requireDm(campaign);
      db.prepare("UPDATE roll_requests SET closed = 1 WHERE campaign_id = ? AND id = ?").run(campaign.id, body.id);
      return;
    }
    requireValue(body.action === "respond" && typeof body.characterId === "string", "Ungültige Würfelantwort.");
    const target = db.prepare(`SELECT t.result, c.owner FROM roll_responses t JOIN characters c
      ON c.campaign_id = t.campaign_id AND c.id = t.character_id WHERE t.campaign_id = ? AND t.request_id = ? AND t.character_id = ?`)
      .get(campaign.id, body.id, body.characterId);
    requireValue(target?.owner === username, "Dieser Charakter wurde dir für die Anfrage nicht zugewiesen.", 403);
    if (target.result !== null) return;
    requireValue(!request.closed, "Die Würfelanfrage wurde geschlossen.", 409);
    const { expression, label } = resolveCharacterCheck(db, campaign, username, {
      characterId: body.characterId, optionId: request.option_id, mode: request.mode, dc: request.dc
    }, root);
    const { total, breakdown } = rollDiceExpression(expression, { random: () => randomInt(0x100000000) / 0x100000000 });
    const passed = request.dc === null ? null : total >= request.dc;
    if (passed !== null) breakdown.push(passed ? "Erfolg" : "Fehlschlag");
    const date = new Date().toISOString();
    const result = { total, expression, breakdown, passed, date };
    db.prepare("UPDATE roll_responses SET result = ? WHERE campaign_id = ? AND request_id = ? AND character_id = ?")
      .run(JSON.stringify(result), campaign.id, body.id, body.characterId);
    saveRoll(db, campaign.id, username, label, expression, result, false, date);
    markTurnUse(db, campaign.id, body.characterId);
  });
  const dm = campaign.role === "dm";
  const requests = db.prepare(`SELECT id, label, dc, mode, closed, created_at AS date FROM roll_requests
    WHERE campaign_id = ? ORDER BY closed, rowid DESC LIMIT 50`).all(campaign.id);
  const targets = db.prepare(`SELECT t.character_id AS id, c.name, c.owner, t.result FROM roll_responses t JOIN characters c
    ON c.campaign_id = t.campaign_id AND c.id = t.character_id WHERE t.campaign_id = ? AND t.request_id = ? ORDER BY c.name`);
  return requests.map(({ dc, closed, ...request }) => ({
    ...request, ...(dm ? { dc } : {}), closed: Boolean(closed),
    targets: targets.all(campaign.id, request.id).map(({owner, result, ...row}) => ({
      ...row, result: JSON.parse(result), canRoll: !closed && owner === username && result === null
    }))
  }));
}
