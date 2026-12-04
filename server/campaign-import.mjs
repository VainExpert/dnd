import { createHash, randomUUID } from "node:crypto";
import { recordActivity } from "./campaign-activity.mjs";
import { applyConfirmation, prepareConfirmation } from "./campaign-confirmations.mjs";
import { requireDm, requireValue, textValue } from "./campaign-errors.mjs";
import { validDate } from "./campaign-data.mjs";
import { saveEncounter } from "./saved-encounters.mjs";
import { readMap, validateMapObjects } from "./state.mjs";
import { safeId, transaction } from "./store.mjs";

const isRecord = value => Boolean(value && typeof value === "object" && !Array.isArray(value));
const text = value => typeof value === "string" ? value.trim() : "";
const list = value => Array.isArray(value) ? value : [];
const line = (label, value) => text(value) ? `${label}: ${text(value)}` : "";
const fingerprint = value => createHash("sha256").update(JSON.stringify(value)).digest("hex");
const sections = parts => parts.filter(Boolean).join("\n\n");

function quest(row) {
  const checklist = (label, values) => {
    const entries = list(values).flatMap(entry => {
      const title = text(entry?.text || entry?.title || entry);
      return title ? [`- [${entry?.done ? "x" : " "}] ${title}`] : [];
    });
    return entries.length ? `## ${label}\n${entries.join("\n")}` : "";
  };
  return {
    kind: "quest", title: textValue(row.title, "Der Questtitel", 160), date: "",
    status: row.status === "aktiv" ? "active" : row.status === "erledigt" ? "done" : "open",
    body: sections([
      line("Alter Status", row.status), line("Quelle", row.source), line("Charaktere", row.pcs),
      checklist("Ziele", row.goals), checklist("Hinweise", row.clues), checklist("Fragen", row.questions),
      line("Belohnung", row.reward), line("Frist", row.deadlineText || String(row.deadlineDay ?? "")),
      line("Folgen", row.consequences), line("Verweise", row.refs), text(row.notes)
    ]) || "Aus der alten Website importiert."
  };
}

function session(row) {
  const groups = [
    ["Szenen", row.scenes, ["title", "location", "participants", "status", "notes", "result"]],
    ["Geheimnisse", row.secrets, ["text", "source", "discoveredBy", "discoveredIn"]],
    ["NSC", row.npcs, ["name", "role", "faction", "voice", "motivation", "secret", "notes"]],
    ["Orte", row.locations, ["title", "name", "text", "notes"]],
    ["Offene Fragen", row.questions, ["title", "name", "text", "notes"]],
    ["Ereignisse", row.events, ["title", "name", "text", "notes", "result"]],
    ["Beute", row.loot, ["title", "name", "text", "notes"]],
    ["Würfe", row.rolls, ["label", "title", "text", "summary", "notes", "id"]],
    ["Kampfereignisse", row.combatEvents, ["label", "title", "text", "summary", "notes", "id"]]
  ];
  return {
    kind: "note", title: textValue(row.title, "Der Sitzungstitel", 160), date: validDate(row.date) ? row.date : "", status: "",
    body: sections([line("Kampagne", row.campaign), line("Datum", row.date), line("Charaktere", list(row.pcs).join(", ")), text(row.recapDraft),
      ...groups.map(([label, items, fields]) => {
        const lines = list(items).map(item => fields.map(field => text(item?.[field])).filter(Boolean).join(" · ")).filter(Boolean);
        return lines.length ? `## ${label}\n${lines.map(value => `- ${value}`).join("\n")}` : "";
      })
    ]) || "Aus der alten Website importiert."
  };
}

function mapLayout(db, campaignId, sourceId, source, mapId, icons, preserveVisibility) {
  if (!mapId) return { kind: "map", sourceId, unresolved: true, reason: "Wähle die passende Kampagnenkarte." };
  requireValue(typeof mapId === "string", "Ungültige Kampagnenkarte.");
  const map = readMap(db, campaignId, mapId);
  requireValue(map, "Wähle eine Karte aus dieser Kampagne.");
  requireValue(Array.isArray(source?.objects), "Dieser Kartenaufbau enthält keine Objektliste.");
  const iconFiles = new Map([...icons].map(([id, file]) => [file, id]));
  let missingIcons = 0;
  const objects = source.objects.map((object, index) => {
    requireValue(isRecord(object), "Ungültiges Objekt im Kartenaufbau.");
    const path = text(object.imagePath).replace(/^\.\.\/\.\.\/assets\/icons\//, "");
    const iconId = icons.has(object.iconId) ? object.iconId : iconFiles.get(path) ?? "";
    if (!iconId && (object.iconId || path)) missingIcons++;
    return {
      ...object, id: typeof object.id === "string" && safeId.test(object.id) ? object.id : `legacy-${index}`,
      iconId, size: object.size ?? 48, rotation: object.rotation ?? 0, order: object.order ?? index,
      label: object.label ?? "", notes: object.notes ?? "", color: object.color ?? "#3b82f6", layer: object.layer ?? "gm",
      visibleToPlayers: preserveVisibility && object.visibleToPlayers === true,
      gmOnly: !preserveVisibility || object.gmOnly === true, locked: object.locked === true, characterId: undefined,
      createdAt: object.createdAt ?? "", updatedAt: object.updatedAt ?? ""
    };
  });
  const validated = validateMapObjects(objects, map.id, icons, new Set());
  requireValue(validated, "Der Kartenaufbau enthält ungültige Objekte oder Koordinaten.", 422);
  return { kind: "map", title: `Import: ${map.name}`.slice(0, 120), sourceId, mapId, revision: map.revision,
    currentObjects: map.objects.length, objects: validated, missingIcons, preserveVisibility,
    fingerprint: fingerprint(["map", sourceId, mapId, validated]) };
}

function existing(db, campaignId, hash) {
  return db.prepare("SELECT 1 FROM campaign_imports WHERE campaign_id = ? AND fingerprint = ?").get(campaignId, hash);
}

export function legacyImport(db, campaign, username, icons, body) {
  requireDm(campaign);
  return transaction(db, () => {
    if (body.action === "apply") {
      let imported = 0;
      applyConfirmation(db, campaign.id, "legacy", body.id, rows => {
        for (const row of rows) {
          if (existing(db, campaign.id, row.fingerprint)) continue;
          if (row.kind === "map") {
            const map = readMap(db, campaign.id, row.mapId);
            requireValue(map?.revision === row.revision, "Eine Zielkarte wurde geändert. Prüfe den Import erneut.", 409);
            saveEncounter(db, campaign.id, "layout", row.title, { mapId: map.id }, { ...map, objects: row.objects });
          } else db.prepare(`INSERT INTO campaign_journal (id, campaign_id, kind, title, body, date, status, published)
            VALUES (?, ?, ?, ?, ?, ?, ?, 0)`).run(randomUUID(), campaign.id, row.kind, row.title, row.body, row.date, row.status);
          db.prepare("INSERT INTO campaign_imports VALUES (?, ?)").run(campaign.id, row.fingerprint);
          imported++;
        }
        if (imported) recordActivity(db, campaign.id, username, `Alte Website importiert: ${imported} Einträge`);
      });
      return { imported, complete: true };
    }
    const input = body.data;
    requireValue(body.action === "preview" && isRecord(input) && input.version === 1,
      "Wähle eine Karten-, Quest- oder Sitzungsdatei der älteren Website.");
    const mappings = isRecord(body.mappings) ? body.mappings : {};
    const rows = isRecord(input.maps) ? Object.entries(input.maps).map(([id, source]) => {
      const target = Object.hasOwn(mappings, id) ? mappings[id] : readMap(db, campaign.id, id)?.id;
      return mapLayout(db, campaign.id, id, source, target, icons, body.preserveVisibility === true);
    }) : Array.isArray(input.quests) ? input.quests.map(item => {
      requireValue(isRecord(item), "Ungültige Questdatei.");
      return quest(item);
    }) : isRecord(input.session) ? [session(input.session)] : [];
    requireValue(rows.length && rows.length <= 100, "Die Datei enthält keine unterstützten Einträge oder mehr als 100 Einträge.", 422);
    const mapped = rows.map(row => {
      if (row.unresolved) return row;
      if (row.kind !== "map") requireValue(row.body.length <= 20000, "Ein Journaleintrag ist zu lang.", 422);
      const hash = row.fingerprint ?? fingerprint(row);
      return { ...row, fingerprint: hash, duplicate: Boolean(existing(db, campaign.id, hash)) };
    });
    const available = mapped.filter(row => !row.unresolved && !row.duplicate);
    const id = available.length && !mapped.some(row => row.unresolved) ? prepareConfirmation(db, campaign.id, "legacy", available) : null;
    return { id, rows: mapped.map(({ objects, body, fingerprint, ...row }) => ({
      ...row, ...(objects ? { count: objects.length } : {}), ...(body ? { excerpt: body.slice(0, 1200) } : {})
    })) };
  });
}
