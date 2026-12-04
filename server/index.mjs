import { createReadStream, existsSync } from "node:fs";
import { realpath, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { changeAssetLabels, readAssetLabels } from "./asset-labels.mjs";
import { campaignActivity, markTurnUse, recordActivity, watchActivity } from "./campaign-activity.mjs";
import { publicRoot, readCatalog } from "./catalog.mjs";
import { addRoll, changeInventory, changeJournal, characterResources, readInventory, readJournal, readRolls } from "./campaign-data.mjs";
import { RequestError } from "./campaign-errors.mjs";
import { canHostCampaign, createCampaign } from "./campaign-hosts.mjs";
import { legacyImport } from "./campaign-import.mjs";
import { campaignParty } from "./campaign-party.mjs";
import { rollRequests } from "./campaign-roll-requests.mjs";
import { campaignSessions } from "./campaign-sessions.mjs";
import { characterCheckOptions } from "./character-checks.mjs";
import { campaignCatalog } from "./dm-catalog.mjs";
import { campaignCharacterSheet } from "./character-sheet.mjs";
import { changeEncounter, readEncounter } from "./encounter.mjs";
import { acceptInvitation, changeManagement, readManagement } from "./management.mjs";
import { changeMap, projectMap } from "./map-actions.mjs";
import { savedEncounters } from "./saved-encounters.mjs";
import { campaignEntries, campaignList, campaignMember, databasePath, openStore, safeId, sessionLifetime, sessionUser, signIn, signOut, transaction } from "./store.mjs";
import { isHp, isRevision, readCharacter, updateCharacter } from "./state.mjs";

const bodyLimit = 1024 * 1024;
const cookieName = "dnd_session";
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"], [".js", "text/javascript; charset=utf-8"], [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"], [".md", "text/markdown; charset=utf-8"],
  [".png", "image/png"], [".jpg", "image/jpeg"], [".jpeg", "image/jpeg"], [".webp", "image/webp"],
  [".svg", "image/svg+xml"], [".ico", "image/x-icon"], [".gif", "image/gif"], [".avif", "image/avif"],
  [".woff", "font/woff"], [".woff2", "font/woff2"]
]);

function sendJson(res, status, data, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers });
  res.end(JSON.stringify(data));
}

async function jsonBody(req) {
  if (req.headers["content-type"]?.split(";")[0].trim() !== "application/json") {
    throw new RequestError(415, "Die Anfrage muss JSON enthalten.");
  }
  if (Number(req.headers["content-length"]) > bodyLimit) throw new RequestError(413, "Die Anfrage enthält zu viele Daten.");
  let length = 0;
  const chunks = [];
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > bodyLimit) {
      req.resume();
      throw new RequestError(413, "Die Anfrage enthält zu viele Daten.");
    }
    chunks.push(chunk);
  }
  try {
    const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    if (body && typeof body === "object" && !Array.isArray(body)) return body;
  } catch {
    // Report invalid JSON consistently with other invalid request bodies.
  }
  throw new RequestError(400, "Ungültiges JSON-Objekt.");
}

function inside(root, target) {
  const fromRoot = relative(root, target);
  return fromRoot !== ".." && !fromRoot.startsWith(`..${sep}`) && !isAbsolute(fromRoot);
}

function decodePath(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    throw new RequestError(400, "Ungültige URL.");
  }
}

async function sendStatic(req, res, pathname, root) {
  if (req.method !== "GET" && req.method !== "HEAD") throw new RequestError(405, "Diese Anfragemethode ist nicht zulässig.");
  const file = pathname === "/" ? "index.html" : decodePath(pathname.slice(1));
  const type = contentTypes.get(extname(file).toLowerCase());
  if (!type || file.includes("\\") || file.includes("\0") || file.split("/").some(part => part.startsWith("."))) {
    throw new RequestError(404, "Nicht gefunden.");
  }
  let target;
  let info;
  try {
    target = await realpath(join(root, file));
    if (inside(root, target)) info = await stat(target);
  } catch (error) {
    if (error.code !== "ENOENT" && error.code !== "ENOTDIR") throw error;
  }
  if (!info?.isFile()) throw new RequestError(404, "Nicht gefunden.");
  res.writeHead(200, { "Content-Type": type, "Content-Length": info.size, "Cache-Control": "no-cache" });
  if (req.method === "HEAD") return res.end();
  const stream = createReadStream(target);
  stream.on("error", error => res.destroy(error));
  res.on("close", () => stream.destroy());
  stream.pipe(res);
}

export function createCampaignServer({ db, root, origin, catalogSourceRoot }) {
  const secure = new URL(origin).protocol === "https:";
  const icons = new Map(readCatalog("icons/index.json", root).icons.map(entry => [entry.id || entry.file, entry.file]));
  const mapIds = new Set(readCatalog("maps/index.json", root).maps.map(entry => entry.id || entry.file));
  const loginAttempts = [];

  function cookie(token, age) {
    return `${cookieName}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${age}${secure ? "; Secure" : ""}`;
  }

  function checkLoginRate() {
    const now = Date.now();
    while (loginAttempts.length && loginAttempts[0] <= now - 60_000) loginAttempts.shift();
    if (loginAttempts.length >= 30) throw new RequestError(429, "Zu viele Anmeldeversuche. Versuche es in einer Minute erneut.");
    loginAttempts.push(now);
  }

  async function handleApi(req, res, pathname) {
    const method = req.method;
    if (method !== "GET" && req.headers.origin !== origin) throw new RequestError(403, "Anfragen von dieser Adresse sind nicht zulässig.");
    const token = req.headers.cookie?.split(/;\s*/).find(part => part.startsWith(`${cookieName}=`))?.slice(cookieName.length + 1);
    if (pathname === "/api/session") {
      if (method === "GET") {
        const username = sessionUser(db, token);
        const capabilities = canHostCampaign(db, username) ? { canCreateCampaign: true } : {};
        return sendJson(res, 200, { username, ...capabilities });
      }
      if (method === "DELETE") {
        signOut(db, token);
        return sendJson(res, 200, { username: null }, { "Set-Cookie": cookie("", 0) });
      }
      if (method === "POST") {
        const { username, password } = await jsonBody(req);
        if (typeof username !== "string" || !safeId.test(username) || typeof password !== "string" || password.length > 256) {
          throw new RequestError(400, "Ungültige Anmeldeanfrage.");
        }
        checkLoginRate();
        const newToken = await signIn(db, username, password);
        if (!newToken) throw new RequestError(401, "Benutzername oder Passwort ist ungültig.");
        signOut(db, token);
        return sendJson(res, 200, { username }, { "Set-Cookie": cookie(newToken, sessionLifetime) });
      }
      throw new RequestError(405, "Diese Anfragemethode ist nicht zulässig.");
    }

    if (pathname === "/api/invitations/accept" && method === "POST") {
      const body = await jsonBody(req);
      checkLoginRate();
      const accepted = await acceptInvitation(db, sessionUser(db, token), body);
      signOut(db, token);
      return sendJson(res, 200, { username: accepted.username }, { "Set-Cookie": cookie(accepted.token, sessionLifetime) });
    }

    const [, , collection, campaignId, kind, encodedId, extra, ...rest] = pathname.split("/");
    if (collection !== "campaigns" || rest.length || (kind !== "catalog" && extra !== undefined)) throw new RequestError(404, "Nicht gefunden.");
    if (!sessionUser(db, token)) throw new RequestError(401, "Anmeldung erforderlich.");
    const body = ["PUT", "PATCH", "POST"].includes(method) ? await jsonBody(req) : null;
    const username = sessionUser(db, token);
    if (!username) throw new RequestError(401, "Anmeldung erforderlich.");
    if (campaignId === undefined && method === "GET") return sendJson(res, 200, campaignList(db, username));
    if (campaignId === undefined && method === "POST") return sendJson(res, 201, createCampaign(db, username, body));

    const campaign = campaignMember(db, decodePath(campaignId ?? ""), username);
    if (!campaign) throw new RequestError(404, "Kampagne nicht gefunden.");
    if (kind === undefined && method === "GET") return sendJson(res, 200, campaignEntries(db, campaign, username));
    if (kind === "catalog" && encodedId && ["GET", "PUT"].includes(method)) {
      return sendJson(res, 200, campaignCatalog(db, campaign, root, catalogSourceRoot, decodePath(encodedId),
        extra === undefined ? undefined : decodePath(extra), body));
    }
    if (kind === "asset-labels" && encodedId === undefined && ["GET", "PUT"].includes(method)) {
      return sendJson(res, 200, body ? changeAssetLabels(db, campaign, body, mapIds, icons) : readAssetLabels(db, campaign.id, mapIds, icons));
    }
    if (encodedId === undefined && ["GET", "POST"].includes(method)) {
      switch (kind) {
        case "encounter":
          return sendJson(res, 200, body ? changeEncounter(db, campaign, username, body, root) : readEncounter(db, campaign, username));
        case "inventory":
          return sendJson(res, 200, body ? changeInventory(db, campaign, username, body) : readInventory(db, campaign, username));
        case "journal":
          return sendJson(res, 200, body ? changeJournal(db, campaign, body) : readJournal(db, campaign));
        case "rolls":
          return sendJson(res, 200, body ? addRoll(db, campaign, username, body, root) : readRolls(db, campaign));
        case "roll-requests":
          return sendJson(res, 200, rollRequests(db, campaign, username, root, body));
        case "activity":
          return sendJson(res, 200, campaignActivity(db, campaign, username, body));
        case "saved-encounters":
          return sendJson(res, 200, savedEncounters(db, campaign, username, icons, body));
        case "party":
          return sendJson(res, 200, campaignParty(db, campaign, username, root, body));
        case "sessions":
          return sendJson(res, 200, campaignSessions(db, campaign, username, body));
        case "legacy-import":
          if (body) return sendJson(res, 200, legacyImport(db, campaign, username, icons, body));
          break;
        case "manage":
          return sendJson(res, 200, body ? changeManagement(db, campaign, username, root, body) : readManagement(db, campaign, root));
      }
    }
    if (!encodedId) throw new RequestError(404, "Nicht gefunden.");
    const id = decodePath(encodedId);

    if (kind === "characters" && ["GET", "PUT"].includes(method)) {
      const character = readCharacter(db, campaign, id, username);
      if (!character) throw new RequestError(404, "Charakter nicht gefunden.");
      if (method === "GET") return sendJson(res, 200, character);
      if (!isHp(body.hp) || !isHp(body.temp_hp) || !isRevision(body.revision)) throw new RequestError(400, "Ungültige Charakterwerte.");
      const updated = transaction(db, () => {
        const watched = watchActivity(db, campaign.id, [["hp", id]]);
        const result = updateCharacter(db, campaign.id, id, body);
        if (!result) throw new RequestError(409, "Die Charakterwerte wurden geändert. Lade die Seite vor dem Speichern neu.");
        markTurnUse(db, campaign.id, id);
        recordActivity(db, campaign.id, username, `TP geändert: ${character.name || id}`, watched);
        return result;
      });
      return sendJson(res, 200, updated);
    }
    if (kind === "maps" && ["GET", "PUT", "PATCH"].includes(method)) {
      return sendJson(res, 200, body ? changeMap(db, campaign, id, username, method, body, icons) : projectMap(db, campaign, id, username));
    }
    if (kind === "resources" && ["GET", "PUT"].includes(method)) {
      return sendJson(res, 200, characterResources(db, campaign, username, id, root, body));
    }
    if (kind === "sheet" && ["GET", "PATCH"].includes(method)) {
      return sendJson(res, 200, campaignCharacterSheet(db, campaign, username, id, root, body));
    }
    if (kind === "checks" && method === "GET") {
      return sendJson(res, 200, characterCheckOptions(db, campaign, username, id, root));
    }
    throw new RequestError(404, "Nicht gefunden.");
  }

  return createServer(async (req, res) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Referrer-Policy", "same-origin");
    try {
      const { pathname } = new URL(req.url, origin);
      if (pathname === "/api" || pathname.startsWith("/api/")) await handleApi(req, res, pathname);
      else await sendStatic(req, res, pathname, root);
    } catch (error) {
      if (res.headersSent) return res.destroy();
      if (error instanceof RequestError) return sendJson(res, error.status, { error: error.message });
      console.error(error);
      sendJson(res, 500, { error: "Serverfehler." });
    }
  });
}

async function start() {
  const port = Number(process.env.DND_PORT ?? 8787);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("DND_PORT must be between 1 and 65535.");
  const origin = new URL(process.env.DND_ORIGIN || `http://127.0.0.1:${port}`);
  if (origin.href !== `${origin.origin}/` || (origin.protocol !== "https:" && origin.origin !== `http://127.0.0.1:${port}`)) {
    throw new Error("DND_ORIGIN must be the local server origin or a public HTTPS origin.");
  }
  if (!existsSync(join(publicRoot, "publication.js"))) throw new Error("Run npm run build:public before starting the server.");
  const root = await realpath(publicRoot);
  const dbPath = databasePath();
  if (inside(publicRoot, dbPath) || inside(root, dbPath)) throw new Error("DND_DATABASE must be outside dist/public.");
  const db = openStore(dbPath);
  const server = createCampaignServer({ db, root, origin: origin.origin, catalogSourceRoot: fileURLToPath(new URL("../", import.meta.url)) });
  server.listen(port, "127.0.0.1", () => console.log(`Campaign server listening on http://127.0.0.1:${port}`));
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  await start();
}
