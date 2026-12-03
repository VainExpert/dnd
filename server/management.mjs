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
        requireValue(typeof username === "string" && safeId.test(username), "Use a valid lowercase username.");
        requireValue(!db.prepare("SELECT 1 FROM members WHERE campaign_id = ? AND username = ?").get(campaign.id, username), "This person is already a campaign member.", 422);
        const code = randomBytes(32).toString("base64url");
        db.prepare(`INSERT INTO invitations VALUES (?, ?, ?, ?, ?)
          ON CONFLICT(campaign_id, username) DO UPDATE SET id = excluded.id, token_hash = excluded.token_hash, expires = excluded.expires`)
          .run(randomUUID(), campaign.id, username, hashToken(code), nowSeconds() + inviteLifetime);
        return { code };
      }
      case "cancel-invite":
        requireValue(typeof id === "string", "Invalid invitation ID.");
        db.prepare("DELETE FROM invitations WHERE campaign_id = ? AND id = ?").run(campaign.id, id);
        return { ok: true };
      case "remove-player": {
        requireValue(typeof username === "string" && db.prepare("SELECT role FROM members WHERE campaign_id = ? AND username = ?")
          .get(campaign.id, username)?.role === "player", "Choose a player in this campaign.", 404);
        db.prepare("UPDATE characters SET owner = ?, revision = revision + 1 WHERE campaign_id = ? AND owner = ?")
          .run(actingUser, campaign.id, username);
        db.prepare("DELETE FROM members WHERE campaign_id = ? AND username = ?").run(campaign.id, username);
        db.prepare("DELETE FROM invitations WHERE campaign_id = ? AND username = ?").run(campaign.id, username);
        return { ok: true };
      }
      case "assign":
      case "register-character": {
        requireValue(typeof body.owner === "string" && db.prepare("SELECT 1 FROM members WHERE campaign_id = ? AND username = ?")
          .get(campaign.id, body.owner), "Choose a campaign member.");
        requireValue(typeof id === "string" && safeId.test(id), "Invalid character ID.");
        if (body.action === "assign") {
          const result = db.prepare("UPDATE characters SET owner = ?, revision = revision + 1 WHERE campaign_id = ? AND id = ? AND owner = ?")
            .run(body.owner, campaign.id, id, typeof body.previousOwner === "string" ? body.previousOwner : "");
          requireValue(result.changes, "Character assignment changed. Reload before saving.", 409);
        } else {
          const character = publishedCharacters(root).find(entry => entry.id === id);
          requireValue(character && isHp(body.hp), "Choose a published character and valid starting HP.");
          const result = db.prepare("INSERT OR IGNORE INTO characters (campaign_id, id, name, owner, hp) VALUES (?, ?, ?, ?, ?)")
            .run(campaign.id, id, character.name, body.owner, body.hp);
          requireValue(result.changes, "Character is already assigned.", 409);
        }
        return { ok: true };
      }
      case "register-map": {
        const map = publishedMaps(root).find(entry => entry.id === id);
        requireValue(map, "Choose a published map.");
        const result = db.prepare("INSERT OR IGNORE INTO maps (campaign_id, id, name) VALUES (?, ?, ?)").run(campaign.id, map.id, map.name);
        requireValue(result.changes, "Map is already in this campaign.", 409);
        return { ok: true };
      }
      default:
        requireValue(false, "Unknown campaign management action.");
    }
  });
}

export async function acceptInvitation(db, signedIn, { code, password }) {
  requireValue(typeof code === "string" && /^[\w-]{43}$/.test(code), "Invalid or expired invitation.", 404);
  const hash = hashToken(code);
  const lookup = () => db.prepare("SELECT campaign_id, username FROM invitations WHERE token_hash = ? AND expires > ?").get(hash, nowSeconds());
  const invite = lookup();
  requireValue(invite, "Invalid or expired invitation.", 404);

  let credentials;
  if (signedIn) {
    requireValue(signedIn === invite.username, "Sign in as the username named in the invitation.", 403);
  } else {
    const existing = db.prepare("SELECT 1 FROM accounts WHERE username = ?").get(invite.username);
    requireValue(!existing, "Sign in to your existing account before accepting this invitation.", 422);
    requireValue(isText(password, 256) && password.length >= 12, "Use a password of at least 12 characters.");
    credentials = await passwordCredentials(password);
  }

  return transaction(db, () => {
    const current = lookup();
    requireValue(current, "Invalid or expired invitation.", 404);
    if (credentials) {
      requireValue(!db.prepare("SELECT 1 FROM accounts WHERE username = ?").get(current.username), "Sign in to your existing account first.", 422);
      insertAccount(db, current.username, credentials);
    }
    db.prepare("INSERT OR IGNORE INTO members VALUES (?, ?, 'player')").run(current.campaign_id, current.username);
    db.prepare("DELETE FROM invitations WHERE token_hash = ?").run(hash);
    return { username: current.username, token: createSession(db, current.username) };
  });
}
