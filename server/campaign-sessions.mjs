import { changeJournal, readJournal, validDate } from "./campaign-data.mjs";
import { requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { randomUUID } from "node:crypto";
import { transaction } from "./store.mjs";

function readSessions(db, campaign, username) {
  const roster = db.prepare(`SELECT a.username, a.response FROM campaign_attendance a JOIN members m ON
    m.campaign_id = ? AND m.username = a.username WHERE a.event_id = ? ORDER BY a.username`);
  const rows = db.prepare(`SELECT j.id, j.title, j.body, j.date, j.published FROM campaign_journal j
    JOIN campaign_sessions s ON s.event_id = j.id
    WHERE j.campaign_id = ? AND j.kind = 'event' AND (j.published = 1 OR ? = 'dm') ORDER BY j.date, j.title`)
    .all(campaign.id, campaign.role);
  return rows.map(row => {
    const attendance = roster.all(campaign.id, row.id);
    return { ...row, attendance, response: attendance.find(entry => entry.username === username)?.response ?? null };
  });
}

function partyLootChanges(db, campaignId, date) {
  const rows = db.prepare(`SELECT changes FROM campaign_activity WHERE campaign_id = ? AND changes IS NOT NULL
    AND undone = 0 AND created_at >= ? AND created_at < ? ORDER BY id LIMIT 100`)
    .all(campaignId, `${date}T`, `${date}U`);
  const changes = new Map();
  for (const row of rows) {
    for (const { kind, before, after } of JSON.parse(row.changes)) {
      if (kind !== "item") continue;
      if (before?.character_id === null) changes.set(before.name, (changes.get(before.name) ?? 0) - before.quantity);
      if (after?.character_id === null) changes.set(after.name, (changes.get(after.name) ?? 0) + after.quantity);
    }
  }
  return [...changes].filter(([, quantity]) => quantity).map(([name, quantity]) => `- ${quantity > 0 ? "+" : ""}${quantity} × ${name}`);
}

export function campaignSessions(db, campaign, username, body) {
  if (!body) return readSessions(db, campaign, username);
  if (body.action === "rsvp") {
    requireValue(typeof body.id === "string" && ["yes", "maybe", "no"].includes(body.response), "Ungültige Rückmeldung.");
    transaction(db, () => {
      const event = db.prepare(`SELECT 1 FROM campaign_journal j JOIN campaign_sessions s ON s.event_id = j.id
        WHERE j.campaign_id = ? AND j.id = ? AND j.kind = 'event' AND j.published = 1`).get(campaign.id, body.id);
      requireValue(event, "Sitzung nicht gefunden.", 404);
      db.prepare(`INSERT INTO campaign_attendance VALUES (?, ?, ?)
        ON CONFLICT(event_id, username) DO UPDATE SET response = excluded.response`).run(body.id, username, body.response);
    });
  } else {
    requireDm(campaign);
    if (body.action === "schedule") {
      const title = textValue(body.title, "Der Sitzungstitel", 160);
      const notes = textValue(body.body, "Die Terminbeschreibung", 20000);
      requireValue(validDate(body.date), "Wähle ein gültiges Datum.");
      transaction(db, () => {
        const id = randomUUID();
        db.prepare(`INSERT INTO campaign_journal (id, campaign_id, kind, title, body, date, status, published)
          VALUES (?, ?, 'event', ?, ?, ?, '', 1)`).run(id, campaign.id, title, notes, body.date);
        db.prepare("INSERT INTO campaign_sessions VALUES (?)").run(id);
      });
    } else {
      requireValue(body.action === "recap" && typeof body.id === "string", "Ungültige Sitzungsaktion.");
      const event = readSessions(db, campaign, username).find(entry => entry.id === body.id);
      requireValue(event, "Sitzung nicht gefunden.", 404);
      const shared = readJournal(db, { ...campaign, role: "player" });
      const notes = shared.filter(entry => entry.kind === "note" && entry.date === event.date && !entry.title.startsWith("Rückblick: "));
      const quests = shared.filter(entry => entry.kind === "quest" && entry.status !== "done");
      const loot = partyLootChanges(db, campaign.id, event.date);
      const sections = [
        ((typeof body.body === "string" && body.body.trim()) || (event.published && event.body) || event.title).slice(0, 10000),
        notes.length && "## Sitzungsnotizen\n" + notes.map(row => `### ${row.title}\n${row.body.slice(0, 900)}`).join("\n\n").slice(0, 3300),
        quests.length && "## Offene Quests\n" + quests.map(row => `- ${row.title}`).join("\n").slice(0, 3300),
        loot.length && "## Beuteänderungen\n" + loot.join("\n").slice(0, 2900)
      ].filter(Boolean);
      changeJournal(db, campaign, { action: "add", kind: "note", title: `Rückblick: ${event.title}`.slice(0,160),
        date: event.date, body: sections.join("\n\n"), published: false });
    }
  }
  return readSessions(db, campaign, username);
}
