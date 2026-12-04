import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { promisify } from "node:util";

const deriveKey = promisify(scrypt);
const sessionLifetime = 7 * 24 * 60 * 60;
const hashToken = token => createHash("sha256").update(token).digest("hex");
const fallbackSalt = randomBytes(16);
const fallbackHash = randomBytes(64);

export const safeId = /^[a-z0-9][a-z0-9_-]{0,63}$/;
export const databasePath = () => resolve(process.env.DND_DATABASE || ".dnd-server/campaign.sqlite");
export { sessionLifetime };

export function openStore(filename = databasePath()) {
  if (filename !== ":memory:") mkdirSync(dirname(filename), { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS accounts (
      username TEXT PRIMARY KEY, salt BLOB NOT NULL, password_hash BLOB NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY, username TEXT NOT NULL REFERENCES accounts(username), expires INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaigns (id TEXT PRIMARY KEY, name TEXT NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS members (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), username TEXT NOT NULL REFERENCES accounts(username),
      role TEXT NOT NULL CHECK (role IN ('dm', 'player')), PRIMARY KEY (campaign_id, username)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS characters (
      campaign_id TEXT NOT NULL, id TEXT NOT NULL, name TEXT NOT NULL, owner TEXT NOT NULL,
      hp INTEGER NOT NULL CHECK (hp BETWEEN 0 AND 9999), temp_hp INTEGER NOT NULL DEFAULT 0 CHECK (temp_hp BETWEEN 0 AND 9999),
      revision INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (campaign_id, id),
      FOREIGN KEY (campaign_id, owner) REFERENCES members(campaign_id, username)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS maps (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), id TEXT NOT NULL, name TEXT NOT NULL,
      objects TEXT NOT NULL DEFAULT '[]', revision INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_asset_labels (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), kind TEXT NOT NULL CHECK (kind IN ('map', 'icon')),
      asset_id TEXT NOT NULL, title TEXT NOT NULL, tags TEXT NOT NULL, revision INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, kind, asset_id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_catalog (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), kind TEXT NOT NULL CHECK (kind IN ('monsters', 'npcs', 'items')),
      id TEXT NOT NULL, name TEXT NOT NULL, record TEXT NOT NULL, revision INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, kind, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS encounters (
      campaign_id TEXT PRIMARY KEY REFERENCES campaigns(id), state TEXT NOT NULL, revision INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS character_resources (
      campaign_id TEXT NOT NULL, character_id TEXT NOT NULL, state TEXT NOT NULL, revision INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, character_id),
      FOREIGN KEY (campaign_id, character_id) REFERENCES characters(campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS character_notes (
      campaign_id TEXT NOT NULL, character_id TEXT NOT NULL, text TEXT NOT NULL, revision INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, character_id),
      FOREIGN KEY (campaign_id, character_id) REFERENCES characters(campaign_id, id) ON DELETE CASCADE
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_inventory (
      id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL REFERENCES campaigns(id), character_id TEXT,
      name TEXT NOT NULL, quantity INTEGER NOT NULL CHECK (quantity BETWEEN 1 AND 9999), revision INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (campaign_id, character_id) REFERENCES characters(campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_equipment (
      item_id TEXT PRIMARY KEY REFERENCES campaign_inventory(id) ON DELETE CASCADE,
      equipped INTEGER NOT NULL CHECK (equipped IN (0, 1)), attuned INTEGER NOT NULL CHECK (attuned IN (0, 1))
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_journal (
      id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL REFERENCES campaigns(id), kind TEXT NOT NULL,
      title TEXT NOT NULL, body TEXT NOT NULL, date TEXT NOT NULL, status TEXT NOT NULL, published INTEGER NOT NULL,
      revision INTEGER NOT NULL DEFAULT 0
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_rolls (
      id INTEGER PRIMARY KEY, campaign_id TEXT NOT NULL REFERENCES campaigns(id), username TEXT NOT NULL,
      label TEXT NOT NULL, expression TEXT NOT NULL, total INTEGER NOT NULL, breakdown TEXT NOT NULL,
      private INTEGER NOT NULL, created_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS campaign_roll_feed ON campaign_rolls(campaign_id, private, id);
    CREATE TABLE IF NOT EXISTS invitations (
      id TEXT PRIMARY KEY, campaign_id TEXT NOT NULL REFERENCES campaigns(id), username TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE, expires INTEGER NOT NULL, UNIQUE (campaign_id, username)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS map_moves (
      id INTEGER PRIMARY KEY, campaign_id TEXT NOT NULL, map_id TEXT NOT NULL, object_id TEXT NOT NULL,
      from_x REAL NOT NULL, from_y REAL NOT NULL, to_x REAL NOT NULL, to_y REAL NOT NULL,
      FOREIGN KEY (campaign_id, map_id) REFERENCES maps(campaign_id, id)
    ) STRICT;
    CREATE INDEX IF NOT EXISTS campaign_map_move_history ON map_moves(campaign_id, map_id, id);
    CREATE TABLE IF NOT EXISTS campaign_hosts (
      username TEXT PRIMARY KEY REFERENCES accounts(username)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS roll_requests (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), id TEXT NOT NULL, label TEXT NOT NULL,
      option_id TEXT NOT NULL, dc INTEGER, mode TEXT NOT NULL, closed INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL, PRIMARY KEY (campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS roll_responses (
      campaign_id TEXT NOT NULL, request_id TEXT NOT NULL, character_id TEXT NOT NULL, result TEXT,
      PRIMARY KEY (campaign_id, request_id, character_id),
      FOREIGN KEY (campaign_id, request_id) REFERENCES roll_requests(campaign_id, id),
      FOREIGN KEY (campaign_id, character_id) REFERENCES characters(campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_activity (
      id INTEGER PRIMARY KEY AUTOINCREMENT, campaign_id TEXT NOT NULL REFERENCES campaigns(id),
      username TEXT NOT NULL, label TEXT NOT NULL, changes TEXT, undone INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    ) STRICT;
    CREATE INDEX IF NOT EXISTS activity_campaign ON campaign_activity(campaign_id, id);
    CREATE TABLE IF NOT EXISTS encounter_turn_uses (
      campaign_id TEXT PRIMARY KEY REFERENCES campaigns(id), revision INTEGER NOT NULL
    ) STRICT;
    CREATE TABLE IF NOT EXISTS saved_encounters (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), id TEXT NOT NULL, kind TEXT NOT NULL,
      name TEXT NOT NULL, state TEXT NOT NULL, objects TEXT, map_revision INTEGER,
      PRIMARY KEY (campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_confirmations (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), id TEXT NOT NULL, kind TEXT NOT NULL,
      payload TEXT NOT NULL, expires INTEGER NOT NULL, applied INTEGER NOT NULL DEFAULT 0,
      PRIMARY KEY (campaign_id, id)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS loot_claims (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), id TEXT NOT NULL, item_id TEXT NOT NULL,
      character_id TEXT NOT NULL, username TEXT NOT NULL, name TEXT NOT NULL,
      quantity INTEGER NOT NULL, status TEXT NOT NULL,
      PRIMARY KEY (campaign_id, id),
      FOREIGN KEY (campaign_id, character_id) REFERENCES characters(campaign_id, id)
    ) STRICT;
    CREATE UNIQUE INDEX IF NOT EXISTS pending_loot_claim ON loot_claims(campaign_id, item_id, character_id)
      WHERE status = 'pending';
    CREATE TABLE IF NOT EXISTS campaign_coins (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), wallet TEXT NOT NULL, denomination TEXT NOT NULL,
      amount INTEGER NOT NULL CHECK (amount BETWEEN 0 AND 1000000000), revision INTEGER NOT NULL,
      PRIMARY KEY (campaign_id, wallet, denomination)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_imports (
      campaign_id TEXT NOT NULL REFERENCES campaigns(id), fingerprint TEXT NOT NULL,
      PRIMARY KEY (campaign_id, fingerprint)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_attendance (
      event_id TEXT NOT NULL REFERENCES campaign_journal(id) ON DELETE CASCADE,
      username TEXT NOT NULL REFERENCES accounts(username), response TEXT NOT NULL,
      PRIMARY KEY (event_id, username)
    ) STRICT;
    CREATE TABLE IF NOT EXISTS campaign_sessions (
      event_id TEXT PRIMARY KEY REFERENCES campaign_journal(id) ON DELETE CASCADE
    ) STRICT;
  `);
  return db;
}

export async function createAccount(db, username) {
  const password = randomBytes(24).toString("base64url");
  insertAccount(db, username, await passwordCredentials(password));
  return password;
}

export async function passwordCredentials(password) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt, 64);
  return { salt, hash };
}

export function insertAccount(db, username, { salt, hash }) {
  db.prepare("INSERT INTO accounts VALUES (?, ?, ?)").run(username, salt, hash);
}

export async function signIn(db, username, password) {
  const account = db.prepare("SELECT salt, password_hash FROM accounts WHERE username = ?").get(username);
  const hash = await deriveKey(password, account?.salt ?? fallbackSalt, 64);
  if (!timingSafeEqual(hash, account?.password_hash ?? fallbackHash) || !account) return null;

  return createSession(db, username);
}

export function createSession(db, username) {
  const token = randomBytes(32).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  db.prepare("DELETE FROM sessions WHERE expires <= ?").run(now);
  db.prepare("INSERT INTO sessions VALUES (?, ?, ?)").run(hashToken(token), username, now + sessionLifetime);
  return token;
}

export function transaction(db, work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

export { hashToken };

export function sessionUser(db, token) {
  if (!/^[\w-]{43}$/.test(token ?? "")) return null;
  const now = Math.floor(Date.now() / 1000);
  return db.prepare("SELECT username FROM sessions WHERE token_hash = ? AND expires > ?")
    .get(hashToken(token), now)?.username ?? null;
}

export function signOut(db, token) {
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(hashToken(token));
}

export function campaignList(db, username) {
  return db.prepare(`
    SELECT c.id, c.name, m.role FROM campaigns c JOIN members m ON c.id = m.campaign_id
    WHERE m.username = ? ORDER BY c.name, c.id
  `).all(username);
}

export function campaignMember(db, id, username) {
  return db.prepare(`
    SELECT c.id, c.name, m.role FROM campaigns c JOIN members m ON c.id = m.campaign_id
    WHERE c.id = ? AND m.username = ?
  `).get(id, username);
}

export function campaignEntries(db, campaign, username) {
  const characters = db.prepare(`
    SELECT id, name FROM characters WHERE campaign_id = ? AND (? = 'dm' OR owner = ?) ORDER BY name, id
  `).all(campaign.id, campaign.role, username);
  return { ...campaign, characters, maps: campaignMaps(db, campaign.id) };
}

export function campaignMaps(db, campaignId) {
  return db.prepare(`
    SELECT m.id, coalesce(l.title, m.name) AS name FROM maps m
    LEFT JOIN campaign_asset_labels l ON l.campaign_id = m.campaign_id AND l.kind = 'map' AND l.asset_id = m.id
    WHERE m.campaign_id = ? ORDER BY 2, m.id
  `).all(campaignId);
}
