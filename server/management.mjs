import { randomBytes, randomUUID } from "node:crypto";
import { isText, requireDm, requireValue } from "./campaign-errors.mjs";
import { readCatalog } from "./catalog.mjs";
import { isHp } from "./state.mjs";
import { campaignMaps, createSession, hashToken, insertAccount, passwordCredentials, safeId, transaction } from "./store.mjs";

const nowSeconds = () => Math.floor(Date.now() / 1000);
const inviteLifetime = 3 * 24 * 60 * 60;

function publishedCharacters(root) {
  return readCatalog("pcs/index.json", root).entries.map(entry => ({ id: entry.file.replace(/\.json$/, ""), name: entry.name }));
}

function publishedMaps(root) {
  return readCatalog("maps/index.json", root).maps.map(entry => ({ id: entry.id || entry.file, name: entry.title || entry.name || entry.file }));
}

export function readManagement(db, campaign, root) {
  requireDm(campaign);
  const members = db.prepare("SELECT username, role FROM members WHERE campaign_id = ? ORDER BY username").all(campaign.id);
  const characters = db.prepare("SELECT id, name, owner FROM characters WHERE campaign_id = ? ORDER BY name, id").all(campaign.id);
  const maps = campaignMaps(db, campaign.id);
  const invites = db.prepare("SELECT id, username, expires FROM invitations WHERE campaign_id = ? AND expires > ? ORDER BY username")
    .all(campaign.id, nowSeconds());
  const characterIds = new Set(characters.map(row => row.id));
  const mapIds = new Set(maps.map(row => row.id));
  return {
    members, characters, maps, invites,
    availableCharacters: publishedCharacters(root).filter(row => !characterIds.has(row.id)),
    availableMaps: publishedMaps(root).filter(row => !mapIds.has(row.id))
  };
}

export function changeManagement(db, campaign, actingUser, root, body) {
  requireDm(campaign);
  return transaction(db, () => {
    const { username, id } = body;
    switch (body.action) {
      case "invite": {
        requireValue(typeof username === "string" && safeId.test(username), "Gib einen gültigen Benutzernamen in Kleinbuchstaben ein.");
        requireValue(!db.prepare("SELECT 1 FROM members WHERE campaign_id = ? AND username = ?").get(campaign.id, username), "Diese Person ist bereits Mitglied der Kampagne.", 422);
        const code = randomBytes(32).toString("base64url");
        db.prepare(`INSERT INTO invitations VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(campaign_id, username) DO UPDATE SET id = excluded.id, token_hash = excluded.token_hash, expires = excluded.expires`)
          .run(randomUUID(), campaign.id, username, hashToken(code), nowSeconds() + inviteLifetime);
        return { code };
      }
      case "cancel-invite":
        requireValue(typeof id === "string", "Ungültige Einladungs-ID.");
        db.prepare("DELETE FROM invitations WHERE campaign_id = ? AND id = ?").run(campaign.id, id);
        return { ok: true };
      case "remove-player": {
        requireValue(typeof username === "string" && db.prepare("SELECT role FROM members WHERE campaign_id = ? AND username = ?")
          .get(campaign.id, username)?.role === "player", "Wähle einen Spieler aus dieser Kampagne.", 404);
        db.prepare("UPDATE characters SET owner = ?, revision = revision + 1 WHERE campaign_id = ? AND owner = ?")
          .run(actingUser, campaign.id, username);
        db.prepare("DELETE FROM members WHERE campaign_id = ? AND username = ?").run(campaign.id, username);
        db.prepare("DELETE FROM invitations WHERE campaign_id = ? AND username = ?").run(campaign.id, username);
        return { ok: true };
      }
      case "assign":
      case "register-character": {
        requireValue(typeof body.owner === "string" && db.prepare("SELECT 1 FROM members WHERE campaign_id = ? AND username = ?")
          .get(campaign.id, body.owner), "Wähle ein Kampagnenmitglied.");
        requireValue(typeof id === "string" && safeId.test(id), "Ungültige Charakter-ID.");
        if (body.action === "assign") {
          const result = db.prepare("UPDATE characters SET owner = ?, revision = revision + 1 WHERE campaign_id = ? AND id = ? AND owner = ?")
            .run(body.owner, campaign.id, id, typeof body.previousOwner === "string" ? body.previousOwner : "");
          requireValue(result.changes, "Die Charakterzuordnung wurde geändert. Lade die Seite vor dem Speichern neu.", 409);
        } else {
          const character = publishedCharacters(root).find(entry => entry.id === id);
          requireValue(character && isHp(body.hp), "Wähle einen veröffentlichten Charakter und gib gültige Starttrefferpunkte an.");
          const result = db.prepare("INSERT OR IGNORE INTO characters (campaign_id, id, name, owner, hp) VALUES (?, ?, ?, ?, ?)")
            .run(campaign.id, id, character.name, body.owner, body.hp);
          requireValue(result.changes, "Der Charakter ist bereits zugeordnet.", 409);
        }
        return { ok: true };
      }
      case "register-map": {
        const map = publishedMaps(root).find(entry => entry.id === id);
        requireValue(map, "Wähle eine veröffentlichte Karte.");
        const result = db.prepare("INSERT OR IGNORE INTO maps (campaign_id, id, name) VALUES (?, ?, ?)").run(campaign.id, map.id, map.name);
        requireValue(result.changes, "Die Karte gehört bereits zu dieser Kampagne.", 409);
        return { ok: true };
      }
      default:
        requireValue(false, "Unbekannte Aktion in der Kampagnenverwaltung.");
    }
  });
}

export async function acceptInvitation(db, signedIn, { code, password }) {
  requireValue(typeof code === "string" && /^[\w-]{43}$/.test(code), "Die Einladung ist ungültig oder abgelaufen.", 404);
  const hash = hashToken(code);
  const lookup = () => db.prepare("SELECT campaign_id, username FROM invitations WHERE token_hash = ? AND expires > ?").get(hash, nowSeconds());
  const invite = lookup();
  requireValue(invite, "Die Einladung ist ungültig oder abgelaufen.", 404);

  let credentials;
  if (signedIn) {
    requireValue(signedIn === invite.username, "Melde dich mit dem Benutzernamen aus der Einladung an.", 403);
  } else {
    const existing = db.prepare("SELECT 1 FROM accounts WHERE username = ?").get(invite.username);
    requireValue(!existing, "Melde dich bei deinem bestehenden Konto an, bevor du die Einladung annimmst.", 422);
    requireValue(isText(password, 256) && password.length >= 12, "Verwende ein Passwort mit mindestens 12 Zeichen.");
    credentials = await passwordCredentials(password);
  }

  return transaction(db, () => {
    const current = lookup();
    requireValue(current, "Die Einladung ist ungültig oder abgelaufen.", 404);
    if (credentials) {
      requireValue(!db.prepare("SELECT 1 FROM accounts WHERE username = ?").get(current.username), "Melde dich zuerst bei deinem bestehenden Konto an.", 422);
      insertAccount(db, current.username, credentials);
    }
    db.prepare("INSERT OR IGNORE INTO members VALUES (?, ?, 'player')").run(current.campaign_id, current.username);
    db.prepare("DELETE FROM invitations WHERE token_hash = ?").run(hash);
    return { username: current.username, token: createSession(db, current.username) };
  });
}
