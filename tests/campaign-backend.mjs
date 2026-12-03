import assert from "node:assert/strict";
import { once } from "node:events";
import { mkdir, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import test from "node:test";
import { createCampaignServer } from "../server/index.mjs";
import { createAccount, openStore } from "../server/store.mjs";

const origin = "https://campaign.example.test";
const mapId = "Town Maps/Market.png";

function token(id, properties = {}) {
  return {
    id, type: "token", x: 0, y: 1, size: 40, rotation: 0, label: id, color: "#3b82f6",
    iconId: "hero", visibleToPlayers: true, gmOnly: false, locked: false, notes: "private-note",
    layer: "tokens", order: 0, createdAt: "", updatedAt: "", ...properties
  };
}

test("shared campaign API protects campaign state and persists authorized updates", async t => {
  const dir = await mkdtemp(join(tmpdir(), "dnd-backend-"));
  let db;
  let server;
  t.after(async () => {
    if (server?.listening) await new Promise((resolveClose, reject) => server.close(error => error ? reject(error) : resolveClose()));
    db?.close();
    assert.equal(dirname(resolve(dir)), resolve(tmpdir()));
    await rm(dir, { recursive: true, force: true });
  });
  const root = join(dir, "public");
  const catalogSourceRoot = join(dir, "source");
  await mkdir(join(root, "data", "monsters"), { recursive: true });
  await mkdir(join(catalogSourceRoot, "data", "monsters"), { recursive: true });
  const monsterSummary = { id: "watcher", name: "Watcher" };
  await writeFile(join(root, "data", "monsters", "index.json"), JSON.stringify({
    entries: [{ ...monsterSummary, file: "watcher.json" }]
  }));
  await writeFile(join(root, "data", "monsters", "watcher.json"), JSON.stringify(monsterSummary));
  await writeFile(join(catalogSourceRoot, "data", "monsters", "watcher.json"), JSON.stringify({
    ...monsterSummary, hp: { average: 24 }, actions: [{ name: "Slam", attack_bonus: 5 }], dm_notes: "Source notes"
  }));
  await mkdir(join(root, "data", "icons"), { recursive: true });
  await mkdir(join(root, "data", "pcs"), { recursive: true });
  await mkdir(join(root, "data", "maps"), { recursive: true });
  await mkdir(join(root, "data", "items"), { recursive: true });
  await mkdir(join(root, "data", "spells"), { recursive: true });
  await mkdir(join(root, "data", "classes"), { recursive: true });
  await writeFile(join(root, "data", "icons", "index.json"), JSON.stringify({ icons: [{ id: "hero", file: "hero.png" }] }));
  await writeFile(join(root, "data", "pcs", "index.json"), JSON.stringify({ entries: [{ file: "healer.json", name: "Healer" }] }));
  await writeFile(join(root, "data", "pcs", "hero.json"), JSON.stringify({ character: {
    proficiency_bonus: 2,
    identity: { class: { level: 5 } },
    ability_scores: { DEX: { score: 14, save: 4 }, CON: { score: 12 }, CHA: { score: 16 } },
    skills: { "Sleight of Hand": 4 },
    combat: { hp: { hit_dice: "3d8" }, armor_class: 14, attacks_and_cantrips: [
      { name: "Poison Dagger", item_ref: { id: "venom" }, attack_ability: "dex", proficient: true, damage: "1d4+2 Piercing" }
    ] },
    spellcasting: { spellcasting_ability: "CHA", spell_slots: { level_1: { max: 2 } }, cantrips: [{ id: "spark", name: "Spark" }], level_1_spells_listed: ["burst"],
      special_sources: [{ source: "Ring", spells: ["ward"], spell_save_dc: 15 }] }
  } }));
  await writeFile(join(root, "data", "items", "index.json"), JSON.stringify({ entries: [
    { id: "cloak", file: "cloak.json", name: "Cloak of Protection", aliases: ["Umhang des Schutzes"] },
    { id: "venom", file: "venom.json", name: "Poison Dagger" }, { id: "gloves", file: "gloves.json", name: "Gloves of Thievery" },
    { id: "lock", file: "lock.json", name: "Test Lock" }, { id: "healing-potion", file: "healing-potion.json", name: "Healing Potion" }
  ] }));
  await writeFile(join(root, "data", "items", "healing-potion.json"), JSON.stringify({
    id: "healing-potion", name: "Healing Potion", consumable: true
  }));
  await writeFile(join(root, "data", "pcs", "apprentice.json"), JSON.stringify({ character: {
    identity: { class: { name: "Artificer", level: 4 } }, proficiency_bonus: 2,
    ability_scores: { CON: { score: 14, save: 4 }, INT: { score: 16, save: 5 } }, skills: { Arcana: 5 },
    combat: { hp: { max: 22, hit_dice: "4d8" } },
    spellcasting: { spellcasting_ability: "INT", spell_save_dc: 13, spell_slots: { level_1: { max: 3 } } },
    features: { class: [{
      name: "Infusion", resource: { name: "Infusion pool", max: 3, recovery: { short_rest: 1, long_rest: true } }
    }] },
    equipment: { items: [{ name: "Healing Potion", quantity: 1, item_ref: { id: "healing-potion" } }] }
  } }));
  await writeFile(join(root, "data", "classes", "index.json"), JSON.stringify({ entries: [
    { id: "artificer", file: "artificer.json", name: "Artificer" }
  ] }));
  await writeFile(join(root, "data", "classes", "artificer.json"), JSON.stringify({ name: "Artificer", entries: [
    { type: "table", rows: [["Level", "Features", "1st", "2nd"], ["4", "Ability Score Improvement", "3", "-"], ["5", "Extra Attack", "4", "2"]] }
  ] }));
  await writeFile(join(root, "data", "items", "cloak.json"), JSON.stringify({
    id: "cloak", name: "Cloak of Protection", requires_attunement: true,
    text: "You gain a +1 bonus to Armor Class and saving throws while you wear this cloak."
  }));
  await writeFile(join(root, "data", "items", "venom.json"), JSON.stringify({
    id: "venom", name: "Poison Dagger",
    text: "You gain a +1 bonus to attack rolls and damage rolls made with this magic weapon. The target must make a DC 15 Constitution saving throw."
  }));
  await writeFile(join(root, "data", "items", "gloves.json"), JSON.stringify({
    id: "gloves", name: "Gloves of Thievery", text: "While wearing them, you gain a +5 bonus to Dexterity (Sleight of Hand) checks."
  }));
  await writeFile(join(root, "data", "items", "lock.json"), JSON.stringify({
    id: "lock", name: "Test Lock", text: "Succeed on a DC 16 Dexterity (Sleight of Hand) check to open it."
  }));
  await writeFile(join(root, "data", "spells", "index.json"), JSON.stringify({ entries: [
    { id: "spark", file: "spark.json", name: "Spark" }, { id: "ward", file: "ward.json", name: "Ward" },
    { id: "burst", file: "burst.json", name: "Burst" }
  ] }));
  await writeFile(join(root, "data", "spells", "spark.json"), JSON.stringify({
    id: "spark", name: "Spark", text: "Make a ranged spell attack. The target must succeed on a Dexterity saving throw.",
    damage: [{ type: "fire", dice: "1d6" }], scaling: [{ basis: "character-level", target: "damage", thresholds: [{ level: 5, dice: "2d6" }] }]
  }));
  await writeFile(join(root, "data", "spells", "ward.json"), JSON.stringify({
    id: "ward", name: "Ward", text: "The target must make a Wisdom saving throw."
  }));
  await writeFile(join(root, "data", "spells", "burst.json"), JSON.stringify({
    id: "burst", name: "Burst", damage: [{ type: "cold", dice: "1d6" }],
    scaling: [{ basis: "slot-level", target: "damage", base_level: 1, per_level: { dice: "1d6" } }]
  }));
  await writeFile(join(root, "data", "maps", "index.json"), JSON.stringify({ maps: [{ file: mapId, title: "Market" }, { file: "Camp.png", title: "Camp" }] }));
  await writeFile(join(root, "index.html"), "Player reference");
  await writeFile(join(dir, "private.json"), "GM source");

  const filename = join(dir, "campaign.sqlite");
  db = openStore(filename);
  server = createCampaignServer({ db, root, origin, catalogSourceRoot });
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  async function request(path, { method = "GET", body, cookie, from = origin } = {}) {
    const headers = {};
    if (cookie) headers.Cookie = cookie;
    if (method !== "GET") headers.Origin = from;
    if (body !== undefined) headers["Content-Type"] = "application/json";
    const response = await fetch(`${base}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: response.status, headers: response.headers, data: await response.json() };
  }

  async function login(username, password) {
    const response = await request("/api/session", { method: "POST", body: { username, password } });
    assert.equal(response.status, 200);
    const header = response.headers.get("set-cookie");
    assert.match(header, /; HttpOnly; SameSite=Strict; Path=\/; Max-Age=\d+; Secure$/);
    return header.split(";")[0];
  }

  const dmPassword = await createAccount(db, "dm");
  const playerPassword = await createAccount(db, "player");
  const outsiderPassword = await createAccount(db, "outsider");
  db.exec(`
    INSERT INTO campaigns VALUES ('main', 'Main Campaign'), ('other', 'Other Campaign');
    INSERT INTO members VALUES ('main', 'dm', 'dm'), ('main', 'player', 'player'), ('other', 'outsider', 'dm');
    INSERT INTO characters (campaign_id, id, name, owner, hp) VALUES
      ('main', 'hero', 'Hero', 'player', 20), ('main', 'reserve', 'Reserve', 'dm', 19), ('other', 'hero', 'Other Hero', 'outsider', 12);
  `);
  db.prepare("INSERT INTO maps (campaign_id, id, name) VALUES (?, ?, ?)").run("main", mapId, "Market");
  db.prepare("INSERT INTO maps (campaign_id, id, name) VALUES (?, ?, ?)").run("other", mapId, "Other Market");

  const campaign = "/api/campaigns/main";
  const hero = `${campaign}/characters/hero`;
  const reserve = `${campaign}/characters/reserve`;
  const map = `${campaign}/maps/${encodeURIComponent(mapId)}`;

  const index = await fetch(base);
  assert.equal(await index.text(), "Player reference");
  assert.equal((await request("/server/index.mjs")).status, 404);
  assert.equal((await request("/private.json")).status, 404);
  assert.equal((await request(hero)).status, 401);
  assert.equal((await request(map)).status, 401);
  assert.equal((await request("/api/session", { method: "POST", body: { username: "player", password: "wrong" } })).status, 401);

  const dm = await login("dm", dmPassword);
  const player = await login("player", playerPassword);
  const outsider = await login("outsider", outsiderPassword);
  assert.deepEqual((await request("/api/campaigns", { cookie: player })).data, [{ id: "main", name: "Main Campaign", role: "player" }]);
  assert.deepEqual((await request(campaign, { cookie: player })).data.characters, [{ id: "hero", name: "Hero" }]);
  assert.equal((await request(campaign, { cookie: dm })).data.characters.length, 2);
  assert.equal((await request(hero, { cookie: outsider })).status, 404);
  assert.equal((await request(map, { cookie: outsider })).status, 404);
  assert.equal((await request(reserve, { cookie: player })).status, 404);
  assert.equal((await request(reserve, { method: "PUT", cookie: player, body: { hp: 1, temp_hp: 0, revision: 0 } })).status, 404);
  assert.equal((await request(hero, { cookie: player })).headers.get("cache-control"), "no-store");

  const hp = { hp: 16, temp_hp: 3, revision: 0 };
  assert.equal((await request(hero, { method: "PUT", cookie: player, from: "https://different.example.test", body: hp })).status, 403);
  assert.equal((await request(hero, { method: "PUT", cookie: player, body: { ...hp, hp: -1 } })).status, 400);
  assert.deepEqual((await request(hero, { method: "PUT", cookie: player, body: hp })).data,
    { id: "hero", name: "Hero", hp: 16, temp_hp: 3, revision: 1 });
  assert.equal((await request(hero, { method: "PUT", cookie: dm, body: hp })).status, 409);
  assert.equal((await request(hero, { method: "PUT", cookie: dm, body: { ...hp, hp: 15, revision: 1 } })).data.hp, 15);
  assert.equal((await request("/api/campaigns/other/characters/hero", { cookie: outsider })).data.hp, 12);

  const objects = [
    token("public-token", { imagePath: "https://wrong.example.test/icon.png", unknown: "omit" }),
    token("dm-token", { gmOnly: true }), token("hidden-token", { visibleToPlayers: false }), token("gm-layer", { layer: "gm" })
  ];
  assert.equal((await request(map, { method: "PUT", cookie: player, body: { revision: 0, objects } })).status, 403);
  assert.equal((await request(map, { method: "PUT", cookie: dm, body: { revision: 0, objects: [objects[0], objects[0]] } })).status, 400);
  assert.deepEqual((await request(map, { method: "PUT", cookie: dm, body: { revision: 0, objects } })).data, { revision: 1 });
  assert.equal((await request(map, { method: "PUT", cookie: dm, body: { revision: 0, objects: [] } })).status, 409);
  assert.equal((await request(map, { cookie: dm })).data.objects.length, 4);
  const visible = (await request(map, { cookie: player })).data;
  assert.deepEqual(visible.objects.map(object => object.id), ["public-token"]);
  assert.equal(visible.objects[0].x, 0);
  assert.equal(visible.objects[0].y, 1);
  assert.equal(visible.objects[0].imagePath, "../../assets/icons/hero.png");
  assert.ok(!("revision" in visible));
  assert.ok(!("notes" in visible.objects[0]));
  assert.ok(!("unknown" in visible.objects[0]));

  const reopened = openStore(filename);
  try {
    assert.equal(reopened.prepare("SELECT hp FROM characters WHERE campaign_id = 'main' AND id = 'hero'").get().hp, 15);
    assert.equal(reopened.prepare("SELECT revision FROM maps WHERE campaign_id = 'main' AND id = ?").get(mapId).revision, 1);
  } finally {
    reopened.close();
  }

  const post = (resource, body, cookie = dm) => request(`${campaign}/${resource}`, { method: "POST", body, cookie });
  const get = (resource, cookie = dm) => request(`${campaign}/${resource}`, { cookie });

  await t.test("only campaign DMs can rename and tag published icons and assigned maps", async () => {
    const labels = `${campaign}/asset-labels`;
    const save = (body, cookie = dm) => request(labels, { method: "PUT", cookie, body });
    const rename = { kind: "map", id: mapId, revision: 0, title: " Evening Market ", tags: ["city", "night", "City"] };
    assert.equal((await request(labels)).status, 401);
    assert.equal((await save(rename, player)).status, 403);
    assert.equal((await save(rename, outsider)).status, 404);
    assert.equal((await save({ ...rename, id: "Camp.png" })).status, 404);
    assert.equal((await save({ ...rename, kind: "icon", id: "unknown" })).status, 404);
    assert.equal((await save({ ...rename, tags: [42] })).status, 400);

    const changedMap = await save(rename);
    assert.equal(changedMap.status, 200);
    assert.deepEqual(changedMap.data, { kind: "map", id: mapId, revision: 1, title: "Evening Market", tags: ["city", "night"] });
    assert.equal((await save({ ...rename, title: "Stale edit" })).status, 409);
    const changedIcon = await save({ kind: "icon", id: "hero", revision: 0, title: "Night Guard", tags: ["city guard"] });
    assert.equal(changedIcon.status, 200);
    const emptyTags = await save({ ...changedIcon.data, tags: [] });
    assert.deepEqual(emptyTags.data, { kind: "icon", id: "hero", revision: 2, title: "Night Guard", tags: [] });

    assert.deepEqual((await get("asset-labels", player)).data, [emptyTags.data, changedMap.data]);
    assert.deepEqual((await request("/api/campaigns/other/asset-labels", { cookie: outsider })).data, []);
    assert.deepEqual((await request(campaign, { cookie: player })).data.maps, [{ id: mapId, name: "Evening Market" }]);
    assert.deepEqual((await get("manage")).data.maps, [{ id: mapId, name: "Evening Market" }]);
    const updatedMap = (await request(map, { cookie: player })).data;
    assert.equal(updatedMap.name, "Evening Market");
    assert.deepEqual(updatedMap.assetLabels, changedMap.data);
    assert.equal(updatedMap.objects[0].imagePath, "../../assets/icons/hero.png");
    assert.equal((await request(map, { cookie: dm })).data.revision, 1);
    const reopened = openStore(filename);
    try {
      assert.equal(reopened.prepare("SELECT title FROM campaign_asset_labels WHERE campaign_id = ? AND kind = ? AND asset_id = ?")
        .get("main", "icon", "hero").title, "Night Guard");
    } finally { reopened.close(); }
  });

  await t.test("encounters project visible turns, expire effects, and apply damage to shared HP", async () => {
    let revision = 0;
    async function combat(action, fields = {}) {
      const { status, data } = await post("encounter", { action, revision, ...fields });
      assert.equal(status, 200, JSON.stringify(data));
      revision = data.revision;
      return data;
    }
    assert.equal((await post("encounter", { action: "start", revision }, player)).status, 403);
    await combat("setup", { name: "Market ambush", mapId });
    await combat("add", { characterId: "hero", initiative: 14 });
    await combat("add", { name: "Secret enemy", hp: 24, initiative: 20, visible: false });
    const state = await combat("start");
    const [{ id: enemyId }, actor] = state.combatants;
    assert.equal(state.turnId, enemyId);
    const playerState = (await get("encounter", player)).data;
    assert.equal(playerState.turnId, null);
    assert.deepEqual(playerState.combatants.map(row => row.name), ["Hero"]);
    assert.equal((await combat("next")).turnId, actor.id);
    await combat("effect", { id: actor.id, label: "Slow", unit: "turn", remaining: 1 });
    await combat("effect", { id: actor.id, label: "Dodge", unit: "round", remaining: 1 });
    await combat("effect", { id: actor.id, label: "Shield", unit: "round", remaining: 1, concentration: true });
    await combat("effect", { id: actor.id, label: "Bless", unit: "manual", concentration: true });
    assert.equal((await post("encounter", { action: "damage", id: actor.id, revision, hpRevision: actor.hpRevision - 1, amount: 5 })).status, 409);
    await combat("damage", { id: actor.id, hpRevision: actor.hpRevision, amount: 5 });
    assert.deepEqual((await request(hero, { cookie: player })).data, { id: "hero", name: "Hero", hp: 13, temp_hp: 0, revision: 3 });
    const next = await combat("next");
    assert.equal(next.round, 2);
    assert.deepEqual(next.combatants[1].effects.map(effect => effect.label), ["Bless"]);
  });

  await t.test("token movement follows turn and owner, fog redacts objects, and a DM can undo", async () => {
    const pieces = [token("hero-token", { x: 0.1, y: 0.1, characterId: "hero" }),
      token("reserve-token", { x: 0.2, y: 0.2, characterId: "reserve" }),
      token("covered-token", { x: 0.5, y: 0.5 }),
      token("fog", { x: 0.5, y: 0.5, type: "fog", fogWidth: 0.25, fogHeight: 0.25 })];
    assert.equal((await request(map, { method: "PUT", cookie: dm, body: { revision: 1, objects: pieces } })).status, 200);
    const playerMap = async () => (await request(map, { cookie: player })).data;
    const patch = (body, cookie = player) => request(map, { method: "PATCH", cookie, body });
    const move = { action: "move", id: "hero-token", fromX: 0.1, fromY: 0.1, x: 0.3, y: 0.3 };
    assert.deepEqual((await playerMap()).objects.map(obj => obj.id), ["hero-token", "reserve-token", "fog"]);
    assert.equal((await patch(move)).status, 403);
    const combat = (await get("encounter")).data;
    assert.equal((await post("encounter", { action: "next", revision: combat.revision })).status, 200);
    assert.equal((await playerMap()).objects[0].canMove, true);
    assert.equal((await patch({ ...move, id: "reserve-token", fromX: 0.2, fromY: 0.2 })).status, 403);
    assert.equal((await patch({ ...move, x: 0.5, y: 0.5 })).status, 403);
    assert.equal((await patch(move)).status, 200);
    assert.equal((await patch(move)).status, 409);
    assert.equal((await playerMap()).objects[0].x, 0.3);
    const { data: dmMap } = await request(map, { cookie: dm });
    assert.equal(dmMap.canUndo, true);
    assert.equal((await patch({ action: "undo", revision: dmMap.revision })).status, 403);
    assert.equal((await patch({ action: "undo", revision: dmMap.revision }, dm)).status, 200);
    assert.equal((await playerMap()).objects[0].x, 0.1);
    const restored = (await request(map, { cookie: dm })).data;
    const reveal = restored.objects.map(obj => obj.id === "fog" ? { ...obj, visibleToPlayers: false } : obj);
    assert.equal((await request(map, { method: "PUT", cookie: dm, body: { revision: dmMap.revision + 1, objects: reveal } })).status, 200);
    assert.ok((await playerMap()).objects.some(obj => obj.id === "covered-token"));
  });

  await t.test("character resources and loot follow ownership and transfers preserve quantities", async () => {
    assert.deepEqual((await get("resources/hero", player)).data, {
      slots: { "1": { maximum: 2, remaining: 2 } }, hitDice: { d8: { maximum: 3, remaining: 3 } }, revision: 0
    });
    assert.equal((await get("resources/reserve", player)).status, 404);
    const counts = { slots: { "1": { maximum: 2, remaining: 1 } }, hitDice: { d8: { maximum: 3, remaining: 2 } }, revision: 0 };
    const save = (body, cookie) => request(`${campaign}/resources/hero`, { method: "PUT", body, cookie });
    assert.equal((await save({ ...counts, slots: { "1": { maximum: 2, remaining: 3 } } }, player)).status, 400);
    assert.equal((await save(counts, player)).status, 200);
    assert.equal((await save(counts, dm)).status, 409);
    assert.deepEqual((await get("resources/hero")).data, { ...counts, revision: 1 });

    const entry = { action: "add", characterId: null, name: "Potion", quantity: 3 };
    assert.equal((await post("inventory", entry, player)).status, 403);
    const { data: [potion] } = await post("inventory", entry);
    await post("inventory", { ...entry, name: "DM gear", characterId: "reserve" });
    assert.equal((await get("inventory", player)).data.length, 1);
    const transfer = { action: "transfer", id: potion.id, revision: potion.revision, characterId: "hero", quantity: 2 };
    assert.equal((await post("inventory", transfer, player)).status, 403);
    assert.equal((await post("inventory", transfer)).status, 200);
    assert.equal((await post("inventory", transfer)).status, 409);
    const loot = (await get("inventory", player)).data;
    assert.equal(loot.find(item => item.characterId === null).quantity, 1);
    assert.equal(loot.find(item => item.characterId === "hero").quantity, 2);
  });

  await t.test("journal drafts and private rolls stay available only to DMs", async () => {
    const handout = { action: "add", kind: "handout", title: "Secret letter", body: "GM draft", published: false };
    assert.equal((await post("journal", handout, player)).status, 403);
    assert.equal((await post("journal", { ...handout, kind: "event", date: "2026-02-30" })).status, 400);
    const { data: [draft] } = await post("journal", handout);
    assert.deepEqual((await get("journal", player)).data, []);
    assert.equal((await post("journal", { ...draft, action: "update", published: true })).status, 200);
    assert.equal((await get("journal", player)).data[0].title, "Secret letter");
    assert.equal((await post("journal", { ...draft, action: "remove" })).status, 409);

    const roll = { label: "Damage", expression: "2d1+3" };
    assert.equal((await post("rolls", { ...roll, private: true }, player)).status, 403);
    assert.equal((await post("rolls", { ...roll, private: false }, player)).data[0].total, 5);
    assert.equal((await post("rolls", { label: "DM check", expression: "1W20", private: true })).status, 200);
    assert.equal((await get("rolls", player)).data.length, 1);
    assert.equal((await get("rolls")).data.length, 2);
  });

  await t.test("DMs can revise catalog references and add private monster, NPC, and item JSON", async () => {
    const monster = `${campaign}/catalog/monsters/watcher`;
    const save = (path, body, cookie = dm) => request(path, { method: "PUT", body, cookie });
    assert.equal((await request(monster)).status, 401);
    assert.equal((await request(monster, { cookie: outsider })).status, 404);
    assert.equal((await get("catalog/monsters", player)).status, 403);
    assert.equal((await request(monster, { cookie: player })).status, 403);
    const baseRecord = (await get("catalog/monsters/watcher")).data;
    assert.equal(baseRecord.revision, 0);
    assert.equal(baseRecord.record.actions[0].attack_bonus, 5);
    assert.equal(baseRecord.record.dm_notes, undefined);

    const change = { create: false, revision: 0, record: { ...baseRecord.record, name: "Night Watcher", hp: { average: 30 } } };
    assert.equal((await save(monster, change, player)).status, 403);
    assert.equal((await save(monster, { ...change, create: true })).status, 409);
    assert.equal((await save(monster, change)).data.revision, 1);
    assert.equal((await save(monster, change)).status, 409);
    assert.equal((await get("catalog/monsters/watcher")).data.record.hp.average, 30);
    const otherMonster = (await request("/api/campaigns/other/catalog/monsters/watcher", { cookie: outsider })).data;
    assert.equal(otherMonster.record.hp.average, 24);

    const documents = {
      monsters: { name: "Glass Golem", ac: 18, actions: [{ name: "Shard", attack_bonus: 7 }] },
      npcs: { name: "Rune Keeper", dm_notes: "Knows the vault code", tags: ["scholar"] },
      items: { name: "Stone Ring", equip_slot: "ring", saving_throws: [{ ability: "con", dc: 13 }] }
    };
    for (const [kind, record] of Object.entries(documents)) {
      const path = `${campaign}/catalog/${kind}/homebrew`;
      const create = { create: true, revision: 0, record };
      assert.equal((await save(path, { ...create, record: [] })).status, 400);
      assert.equal((await save(path, create)).status, 200);
      assert.equal((await save(path, create)).status, 409);
      const saved = await request(path, { cookie: dm });
      assert.equal(saved.headers.get("cache-control"), "no-store");
      assert.deepEqual(saved.data, { id: "homebrew", revision: 1, record: { ...record, id: "homebrew" } });
      assert.equal((await get(`catalog/${kind}`)).data.find(entry => entry.id === "homebrew").name, record.name);
      assert.equal((await request(`/api/campaigns/other/catalog/${kind}/homebrew`, { cookie: outsider })).status, 404);
    }
    const reopened = openStore(filename);
    try {
      const row = reopened.prepare("SELECT record FROM campaign_catalog WHERE campaign_id = ? AND kind = ? AND id = ?")
        .get("main", "npcs", "homebrew");
      assert.equal(JSON.parse(row.record).dm_notes, documents.npcs.dm_notes);
    } finally { reopened.close(); }
  });

  await t.test("DMs can invite or revoke a player and assign published characters", async () => {
    const accept = (body, cookie) => request("/api/invitations/accept", { method: "POST", body, cookie });
    assert.equal((await get("manage", player)).status, 403);
    assert.equal((await post("manage", { action: "invite", username: "new-player" }, player)).status, 403);
    const { data: { code } } = await post("manage", { action: "invite", username: "new-player" });
    assert.ok(!(JSON.stringify((await get("manage")).data).includes(code)));
    assert.equal((await accept({ code }, outsider)).status, 403);
    assert.equal((await accept({ code, password: "short" })).status, 400);
    const joined = await accept({ code, password: "test-password-only" });
    assert.equal(joined.status, 200);
    const newcomer = joined.headers.get("set-cookie").split(";")[0];
    assert.equal((await accept({ code, password: "test-password-only" })).status, 404);
    assert.equal((await post("manage", { action: "register-character", owner: "new-player", id: "healer", hp: 11 })).status, 200);
    assert.equal((await post("manage", { action: "register-map", id: "Camp.png" })).status, 200);
    assert.equal((await get("characters/healer", newcomer)).data.hp, 11);
    assert.equal((await post("manage", { action: "assign", owner: "new-player", previousOwner: "dm", id: "reserve" })).status, 200);
    assert.equal((await get("characters/reserve", newcomer)).status, 200);
    assert.equal((await post("manage", { action: "remove-player", username: "new-player" })).status, 200);
    assert.equal((await get("characters/healer", newcomer)).status, 404);
    assert.equal((await get("characters/healer")).data.hp, 11);
    const { data: existing } = await post("manage", { action: "invite", username: "outsider" });
    assert.equal((await accept({ code: existing.code, password: "test-password-only" })).status, 422);
    assert.equal((await accept({ code: existing.code }, outsider)).status, 200);
  });

  await t.test("character rolls use active catalog bonuses and compare target saves to extracted and calculated DCs", async () => {
    const option = (profile, id) => profile.checks.find(check => check.id === id);
    const profile = async () => (await get("checks/hero", player)).data;
    assert.equal((await get("checks/reserve", player)).status, 404);
    const base = await profile();
    assert.equal(base.armor, 14);
    assert.equal(base.spellSaveDc, 13);
    assert.equal(option(base, "save-dex").bonus, 4);
    assert.equal(option(base, "initiative").bonus, 2);
    assert.equal(option(base, "attack-0").bonus, 4);
    assert.equal(base.checks.find(check => check.label === "Spark" && check.kind === "dc").dc, 13);
    assert.equal(base.checks.find(check => check.label === "Spark" && check.kind === "roll").bonus, 5);
    assert.equal(option(base, "spell-spark-damage-0").expression, "2d6");
    assert.equal(option(base, "skill-sleight-of-hand").bonus, 4);
    assert.deepEqual(base.checks.filter(check => check.label.startsWith("Ward")).map(check => [check.label, check.dc]), [["Ward · Ring", 15]]);

    const activate = async (name, attuned) => {
      const { data: inventory } = await post("inventory", { action: "add", characterId: "hero", name, quantity: 1 }, player);
      const item = inventory.find(row => row.name === name);
      const equipped = await post("inventory", { ...item, action: "update", equipped: true, attuned }, player);
      assert.equal(equipped.status, 200);
      return equipped.data.find(row => row.id === item.id);
    };
    const cloak = await activate("Umhang des Schutzes", false);
    assert.equal((await profile()).armor, 14);
    await post("inventory", { ...cloak, action: "update", attuned: true }, player);
    await activate("Poison Dagger", false);
    await activate("Gloves of Thievery", false);
    await activate("Test Lock", false);
    const equipped = await profile();
    assert.equal(equipped.armor, 15);
    assert.equal(option(equipped, "save-dex").bonus, 5);
    assert.equal(option(equipped, "attack-0").bonus, 5);
    assert.equal(option(equipped, "damage-0").expression, "1d4+2+1");
    assert.equal(option(equipped, "item-venom-0").dc, 15);
    assert.equal(option(equipped, "skill-sleight-of-hand").bonus, 9);
    const skillCheck = await post("rolls", { private: false, check: { characterId: "hero", optionId: "item-lock-0", targetId: "hero" } }, player);
    assert.equal(skillCheck.data[0].expression, "1d20+9");
    assert.match(skillCheck.data[0].breakdown.at(-1), /^SG 16/);
    const upcast = await post("rolls", { private: false, check: { characterId: "hero", optionId: "spell-burst-damage-0", slotLevel: 3 } }, player);
    assert.equal(upcast.data[0].expression, "1d6+1d6+1d6");
    const request = { private: false, check: { characterId: "hero", optionId: "item-venom-0", targetId: "hero" } };
    assert.equal((await post("rolls", { ...request, check: { ...request.check, targetId: "reserve" } }, player)).status, 404);
    const rolled = await post("rolls", request, player);
    assert.equal(rolled.status, 200);
    assert.equal(rolled.data[0].expression, "1d20+2");
    assert.match(rolled.data[0].breakdown.at(-1), /^SG 15 · (Erfolg|Fehlschlag)$/);
    const save = await post("rolls", { private: false, check: { characterId: "hero", optionId: "save-dex", dc: 13, mode: "advantage" } }, player);
    assert.equal(save.data[0].expression, "2d20kh1+5");
  });

  assert.equal((await request("/api/session", { cookie: player })).data.username, "player");
  await t.test("the sheet levels up, recovers HP and uses, and restores consumables even from zero", async () => {
    db.prepare(`INSERT INTO characters (campaign_id, id, name, owner, hp, temp_hp)
      VALUES ('main', 'apprentice', 'Apprentice', 'player', 8, 3)`).run();
    const url = `${campaign}/sheet/apprentice`;
    assert.equal((await request(url)).status, 401);
    assert.equal((await request("/api/campaigns/other/sheet/hero", { cookie: player })).status, 404);
    assert.equal((await get("sheet/reserve", player)).status, 404);
    assert.equal((await request(`${campaign}/sheet/reserve`, { method: "PATCH", cookie: player, body: { action: "restore-hp" } })).status, 404);
    let profile = (await request(url, { cookie: player })).data;
    const change = async (action, fields = {}) => {
      const { data, status } = await request(url, {
        method: "PATCH", cookie: player, body: { action, hpRevision: profile.hp.revision, resourceRevision: profile.resources.revision, ...fields }
      });
      assert.equal(status, 200, JSON.stringify(data));
      profile = data;
    };
    const feature = Object.keys(profile.resources.features)[0];
    assert.equal(profile.progress.maxHp, 22);
    assert.equal(profile.resources.features[feature].maximum, 3);
    assert.equal(profile.starting[0].name, "Healing Potion");
    await change("import-supplies");
    const supply = profile.consumables[0];
    assert.equal(supply.quantity, 1);
    await change("supply", { id: supply.id, itemRevision: supply.revision, delta: -1 });
    assert.equal(profile.consumables[0].quantity, 0);
    assert(!(await get("inventory", player)).data.some(item => item.id === supply.id));
    await change("supply", { id: supply.id, itemRevision: profile.consumables[0].revision, delta: 1 });
    assert.equal(profile.consumables[0].quantity, 1);

    await change("counter", { group: "features", id: feature, delta: -1 });
    await change("counter", { group: "features", id: feature, delta: -1 });
    await change("rest", { kind: "short" });
    assert.equal(profile.resources.features[feature].remaining, 2);
    assert.equal(profile.hp.hp, 8);
    await change("hit-die", { id: "d8" });
    assert(profile.hp.hp >= 11 && profile.hp.hp <= 18);
    assert.equal(profile.resources.hitDice.d8.remaining, 3);
    await change("restore-hp");
    assert.equal(profile.hp.hp, 22);
    await change("counter", { group: "slots", id: "1", delta: -1 });
    const stale = { hpRevision: profile.hp.revision, resourceRevision: profile.resources.revision };
    await change("level-up", { method: "average" });
    assert.deepEqual([profile.progress.level, profile.progress.maxHp, profile.hp.hp], [5, 29, 29]);
    assert.deepEqual(profile.resources.slots, { 1: { maximum: 4, remaining: 3 }, 2: { maximum: 2, remaining: 2 } });
    assert.deepEqual(profile.resources.hitDice.d8, { maximum: 5, remaining: 4 });
    assert.equal((await request(url, { method: "PATCH", cookie: player, body: { action: "level-up", method: "average", ...stale } })).status, 409);
    const checks = (await get("checks/apprentice", player)).data;
    assert.equal(checks.spellSaveDc, 14);
    assert.equal(checks.checks.find(entry => entry.id === "skill-arcana").bonus, 6);
    await change("add-feature", { name: "Training", maximum: 2, recovery: "manual" });
    await change("counter", { group: "features", id: "custom.training", delta: -1 });
    await change("damage", { amount: 10 });
    await change("rest", { kind: "long" });
    assert.deepEqual([profile.hp.hp, profile.hp.temp_hp, profile.resources.hitDice.d8.remaining], [29, 0, 5]);
    assert.equal(profile.resources.features[feature].remaining, 3);
    assert.equal(profile.resources.features["custom.training"].remaining, 1);
    assert.equal(profile.consumables[0].quantity, 1);
    const reopened = openStore(filename);
    try {
      const state = reopened.prepare("SELECT state FROM character_resources WHERE campaign_id = 'main' AND character_id = 'apprentice'").get();
      assert.equal(JSON.parse(state.state).progress.level, 5);
    } finally { reopened.close(); }
  });
  await t.test("character notes persist for the owner and DM and reject stale edits", async () => {
    const url = `${campaign}/sheet/hero`;
    const otherMember = await login("outsider", outsiderPassword);
    const save = (text, notesRevision, cookie = player, path = url) => request(path, {
      method: "PATCH", cookie, body: { action: "notes", text, notesRevision }
    });
    const original = (await request(url, { cookie: player })).data;
    assert.deepEqual(original.notes, { text: "", revision: 0 });
    assert.equal((await request(url)).status, 401);
    assert.equal((await request(url, { cookie: otherMember })).status, 404);
    assert.equal((await save("Another sheet", 0, player, `${campaign}/sheet/reserve`)).status, 404);
    assert.equal((await save("Another campaign", 0, player, "/api/campaigns/other/sheet/hero")).status, 404);
    assert.equal((await save("x".repeat(12_001), 0)).status, 400);

    const text = "Meet the ferryman.\nBring the silver key. 🗝";
    const saved = await save(text.replace("\n", "\r\n"), 0);
    assert.equal(saved.status, 200);
    assert.deepEqual(saved.data.notes, { text, revision: 1 });
    assert.deepEqual(saved.data.hp, original.hp);
    assert.deepEqual(saved.data.resources, original.resources);
    assert.deepEqual((await get("sheet/hero", dm)).data.notes, saved.data.notes);
    assert.deepEqual((await request("/api/campaigns/other/sheet/hero", { cookie: otherMember })).data.notes, { text: "", revision: 0 });
    assert.equal((await save("An older draft", 0, dm)).status, 409);

    const reopened = openStore(filename);
    try {
      const row = reopened.prepare("SELECT text FROM character_notes WHERE campaign_id = ? AND character_id = ?").get("main", "hero");
      assert.equal(row.text, text);
    } finally { reopened.close(); }
    assert.deepEqual((await save("", 1)).data.notes, { text: "", revision: 2 });
  });
  await request("/api/session", { method: "DELETE", cookie: player });
  assert.equal((await request(hero, { cookie: player })).status, 401);
});
