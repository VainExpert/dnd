import { randomUUID } from "node:crypto";
import { applySheetAction } from "../character-sheet.js";
import { recordActivity } from "./campaign-activity.mjs";
import { applyConfirmation, prepareConfirmation } from "./campaign-confirmations.mjs";
import { transferInventory } from "./campaign-data.mjs";
import { isInteger, requireDm, requireValue } from "./campaign-errors.mjs";
import { campaignCharacterSheet } from "./character-sheet.mjs";
import { readCharacter } from "./state.mjs";
import { safeId, transaction } from "./store.mjs";

const denominations = ["cp", "sp", "ep", "gp", "pp"];
const party = "";

function balance(db, campaignId, wallet, denomination) {
  return db.prepare("SELECT amount, revision FROM campaign_coins WHERE campaign_id = ? AND wallet = ? AND denomination = ?")
    .get(campaignId, wallet, denomination) ?? { amount: 0, revision: 0 };
}

function setBalance(db, campaignId, wallet, denomination, amount) {
  requireValue(isInteger(amount, 0, 1000000000), "Der Münzbestand liegt außerhalb des erlaubten Bereichs.");
  db.prepare(`INSERT INTO campaign_coins VALUES (?, ?, ?, ?, 1)
    ON CONFLICT(campaign_id, wallet, denomination) DO UPDATE SET amount = excluded.amount, revision = revision + 1`)
    .run(campaignId, wallet, denomination, amount);
}

function characters(db, campaign, username, ids) {
  requireValue(Array.isArray(ids) && ids.length > 0 && ids.length <= 60 &&
    new Set(ids).size === ids.length && ids.every(id => typeof id === "string" && safeId.test(id)), "Wähle die Charaktere aus.");
  return ids.map(id => {
    const character = readCharacter(db, campaign, id, username);
    requireValue(character, "Charakter nicht gefunden.", 404);
    return character;
  });
}

function restPreview(db, campaign, username, body, root) {
  requireValue(["short", "long"].includes(body.kind), "Ungültige Rast.");
  const rows = characters(db, campaign, username, body.characterIds).map(({id, name}) => {
    const sheet = campaignCharacterSheet(db, campaign, username, id, root, null);
    const { sheet: after, error } = applySheetAction(sheet, {action:"rest", kind:body.kind});
    requireValue(after, error);
    const recovered = [];
    for (const group of ["slots", "hitDice", "features"]) {
      for (const [key, count] of Object.entries(after.resources[group])) {
        const gain = count.remaining - (sheet.resources[group][key]?.remaining ?? 0);
        if (gain > 0) recovered.push({ group, name: count.name ?? key, gain });
      }
    }
    return { id, name, hp: sheet.hp.hp, afterHp: after.hp.hp, tempHp: sheet.hp.temp_hp, afterTempHp: after.hp.temp_hp,
      hpRevision: sheet.hp.revision, resourceRevision: sheet.resources.revision, recovered };
  });
  return { id: prepareConfirmation(db, campaign.id, "rest", { kind: body.kind, rows }), kind: "rest", rows };
}

function coinPreview(db, campaign, username, body) {
  const targets = characters(db, campaign, username, body.characterIds);
  const rows = denominations.map(denomination => {
    const stock = balance(db, campaign.id, party, denomination);
    return { denomination, stock, share: Math.floor(stock.amount / targets.length), remainder: stock.amount % targets.length };
  });
  return { id: prepareConfirmation(db, campaign.id, "coins", { targets, rows }), kind: "coins", targets, rows };
}

function claimLoot(db, campaign, username, body) {
  requireValue(typeof body.itemId === "string", "Ungültiger Gegenstand.");
  const item = db.prepare("SELECT * FROM campaign_inventory WHERE campaign_id = ? AND id = ? AND character_id IS NULL")
    .get(campaign.id, body.itemId);
  requireValue(item && isInteger(body.quantity, 1, item.quantity), "Die gewünschte Menge steht nicht zur Verfügung.", 422);
  const [target] = characters(db, { ...campaign, role: "player" }, username, [body.characterId]);
  const result = db.prepare(`INSERT INTO loot_claims VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
    ON CONFLICT DO NOTHING`).run(campaign.id, randomUUID(), item.id, target.id, username, item.name, body.quantity);
  requireValue(result.changes, "Für diesen Charakter liegt bereits eine Anfrage vor.", 422);
}

function decideLoot(db, campaign, username, body) {
  requireValue(typeof body.id === "string" && ["approve", "decline"].includes(body.action), "Ungültige Beuteaktion.");
  const claim = db.prepare("SELECT * FROM loot_claims WHERE campaign_id = ? AND id = ?").get(campaign.id, body.id);
  requireValue(claim, "Beuteanfrage nicht gefunden.", 404);
  const approved = body.action === "approve";
  if (claim.status === (approved ? "approved" : "declined")) return;
  requireValue(claim.status === "pending", "Die Anfrage wurde bereits entschieden.", 422);
  if (approved) {
    const item = db.prepare("SELECT * FROM campaign_inventory WHERE campaign_id = ? AND id = ? AND character_id IS NULL")
      .get(campaign.id, claim.item_id);
    requireValue(item?.name === claim.name && item.quantity >= claim.quantity,
      "Die beantragte Beute steht nicht mehr in dieser Menge zur Verfügung.", 409);
    requireValue(db.prepare("SELECT 1 FROM characters WHERE campaign_id = ? AND id = ? AND owner = ?")
      .get(campaign.id, claim.character_id, claim.username), "Der Charakter ist inzwischen anders zugeordnet.", 409);
    transferInventory(db, campaign, username, item, claim.character_id, claim.quantity, claim.id);
    return;
  }
  db.prepare("UPDATE loot_claims SET status = ? WHERE campaign_id = ? AND id = ?")
    .run("declined", campaign.id, claim.id);
}

function readParty(db, campaign, username) {
  const coins = db.prepare(`SELECT w.wallet, w.denomination, w.amount, w.revision FROM campaign_coins w
    LEFT JOIN characters c ON c.campaign_id = w.campaign_id AND c.id = w.wallet
    WHERE w.campaign_id = ? AND (w.wallet = '' OR ? = 'dm' OR c.owner = ?) ORDER BY w.wallet, w.denomination`)
    .all(campaign.id, campaign.role, username);
  const claims = db.prepare(`SELECT l.id, l.name, l.quantity, l.status, c.name AS character FROM loot_claims l
    JOIN characters c ON c.campaign_id = l.campaign_id AND c.id = l.character_id
    WHERE l.campaign_id = ? AND (? = 'dm' OR (l.username = ? AND c.owner = ?)) ORDER BY l.rowid DESC LIMIT 100`)
    .all(campaign.id, campaign.role, username, username);
  return { coins, claims };
}

export function campaignParty(db, campaign, username, root, body) {
  if (!body) return readParty(db, campaign, username);
  return transaction(db, () => {
    if (body.action === "claim") claimLoot(db, campaign, username, body);
    else {
      requireDm(campaign);
      switch (body.action) {
        case "approve":
        case "decline": decideLoot(db, campaign, username, body); break;
        case "preview-rest": return restPreview(db, campaign, username, body, root);
        case "preview-coins": return coinPreview(db, campaign, username, body);
        case "set-coins": {
          const wallet = body.wallet ?? party;
          if (wallet !== party) characters(db, campaign, username, [wallet]);
          requireValue(denominations.includes(body.denomination), "Ungültige Münzsorte.");
          const previous = balance(db, campaign.id, wallet, body.denomination);
          requireValue(body.revision === previous.revision, "Der Münzbestand wurde geändert.", 409);
          setBalance(db, campaign.id, wallet, body.denomination, body.amount);
          recordActivity(db, campaign.id, username, "Münzbestand geändert");
          break;
        }
        case "apply-rest":
          applyConfirmation(db, campaign.id, "rest", body.id, ({kind, rows}) => {
            for (const row of rows) campaignCharacterSheet(db, campaign, username, row.id, root, {
              action: "rest", kind, hpRevision: row.hpRevision, resourceRevision: row.resourceRevision
            }, { inTransaction: true });
            recordActivity(db, campaign.id, username, kind === "long" ? "Lange Gruppenrast" : "Kurze Gruppenrast");
          });
          break;
        case "apply-coins":
          applyConfirmation(db, campaign.id, "coins", body.id, ({targets, rows}) => {
            const members = characters(db, campaign, username, targets.map(target => target.id));
            for (const { denomination, stock, share, remainder } of rows) {
              requireValue(balance(db, campaign.id, party, denomination).revision === stock.revision, "Der Münzbestand hat sich geändert.", 409);
              if (!share) continue;
              for (const member of members) {
                const current = balance(db, campaign.id, member.id, denomination);
                setBalance(db, campaign.id, member.id, denomination, current.amount + share);
              }
              setBalance(db, campaign.id, party, denomination, remainder);
            }
            recordActivity(db, campaign.id, username, "Münzen verteilt");
          });
          break;
        default: requireValue(false, "Unbekannte Gruppenaktion.");
      }
    }
    return readParty(db, campaign, username);
  });
}
