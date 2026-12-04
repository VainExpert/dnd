import { readCatalog } from "./catalog.mjs";
import { createAccount, openStore, safeId } from "./store.mjs";
import { createCampaign } from "./campaign-hosts.mjs";

const [action, ...args] = process.argv.slice(2);

function requireId(value) {
  if (!safeId.test(value ?? "")) throw new Error("Use 1–64 lowercase letters, digits, hyphens or underscores for IDs.");
  return value;
}

async function run(db) {
  if (action === "account" && args.length === 1) {
    const username = requireId(args[0]);
    const password = await createAccount(db, username);
    console.log(`Created ${username}. Copy their generated sign-in password now.`);
    console.log(password);
    return;
  }
  if (action === "campaign" && args.length === 3) {
    const [id, name, dm] = args;
    createCampaign(db, requireId(dm), { id, name }, { operator: true });
    return;
  }
  if (action === "host" && args.length === 2 && ["grant", "revoke"].includes(args[0])) {
    const username = requireId(args[1]);
    if (!db.prepare("SELECT 1 FROM accounts WHERE username = ?").get(username)) throw new Error("Account not found.");
    db.prepare(args[0] === "grant" ? "INSERT OR IGNORE INTO campaign_hosts VALUES (?)" :
      "DELETE FROM campaign_hosts WHERE username = ?").run(username);
    return;
  }
  if (action === "member" && args.length === 3) {
    const [id, username, role] = args;
    if (!["dm", "player"].includes(role)) throw new Error("Choose the dm or player role.");
    db.prepare("INSERT INTO members VALUES (?, ?, ?)").run(requireId(id), requireId(username), role);
    return;
  }
  if (action === "character" && args.length === 4) {
    const [id, character, owner, initialHp] = args;
    requireId(character);
    if (!/^\d{1,4}$/.test(initialHp)) throw new Error("Initial HP must be an integer from 0 to 9999.");
    const record = readCatalog(`pcs/${character}.json`);
    const name = record.name || record.character?.identity?.name || character;
    db.prepare("INSERT INTO characters (campaign_id, id, owner, name, hp) VALUES (?, ?, ?, ?, ?)")
      .run(requireId(id), character, requireId(owner), name, Number(initialHp));
    return;
  }
  if (action === "map" && args.length === 2) {
    const [id, mapId] = args;
    const map = readCatalog("maps/index.json").maps.find(entry => (entry.id || entry.file) === mapId);
    if (!map) throw new Error("Choose a map ID or file from dist/public/data/maps/index.json.");
    db.prepare("INSERT INTO maps (campaign_id, id, name) VALUES (?, ?, ?)")
      .run(requireId(id), mapId, map.title || map.name || map.file);
    return;
  }
  throw new Error([
    "account <username>", "host <grant|revoke> <username>", "campaign <id> <name> <dm-username>", "member <campaign> <username> <dm|player>",
    "character <campaign> <published-character-id> <owner> <initial-hp>", "map <campaign> <published-map-id-or-file>"
  ].join("\n"));
}

try {
  const db = openStore();
  try {
    await run(db);
  } finally {
    db.close();
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
