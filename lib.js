const MOJIBAKE_RE = /(?:\u00C3.|\u00C2.|\u00E2.|\u00C5.|\u00C6.|\u00E6.|\u0153|\u017E)/;
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });

export function repairText(value){
  let input = String(value ?? "");

  for (let i = 0; i < 3; i++){
    if (!MOJIBAKE_RE.test(input)) return input;

    try {
      const bytes = Uint8Array.from(input, ch => ch.charCodeAt(0) & 0xff);
      const repaired = UTF8_DECODER.decode(bytes);
      if (repaired === input) return input;
      input = repaired;
    } catch {
      return input;
    }
  }

  return input;
}

function deepRepair(value){
  if (typeof value === "string") return repairText(value);
  if (Array.isArray(value)) return value.map(deepRepair);
  if (!value || typeof value !== "object") return value;

  return Object.fromEntries(
    Object.entries(value).map(([key, entry]) => [key, deepRepair(entry)])
  );
}

function parseTableKey(key){
  const match = String(key ?? "").trim().match(/^(\d+)(?:\s*-\s*(\d+))?$/);
  if (!match) return null;

  const min = Number(match[1]);
  const max = match[2] ? Number(match[2]) : min;
  if (!Number.isFinite(min) || !Number.isFinite(max)) return null;

  return { min, max };
}

function normalizeTableDice(rawDice){
  if (rawDice == null || rawDice === "") return "";
  if (typeof rawDice === "number" && Number.isFinite(rawDice)) return `1d${rawDice}`;

  const text = repairText(String(rawDice)).trim();
  if (!text) return "";
  if (/^\d+$/.test(text)) return `1d${text}`;
  return text;
}

const DICE_LIMITS = Object.freeze({
  dice: 1000,
  sides: 1000000,
  expressionLength: 1024,
  tokens: 100,
  batchRolls: 100,
  batchDice: 10000,
  averageCombinations: 200000
});

export function diceLimits(){ return DICE_LIMITS; }

function validateDiceSpec(spec){
  if (!Number.isSafeInteger(spec.count) || spec.count < 1) {
    throw new Error("Die Würfelanzahl muss eine positive ganze Zahl sein.");
  }
  if (!Number.isSafeInteger(spec.sides) || spec.sides < 1) {
    throw new Error("Die Seitenzahl muss eine positive ganze Zahl sein.");
  }
  if (spec.count > DICE_LIMITS.dice || spec.sides > DICE_LIMITS.sides) {
    throw new Error(`Maximal ${DICE_LIMITS.dice} Würfel mit jeweils ${DICE_LIMITS.sides} Seiten erlaubt.`);
  }
  if (spec.mode != null && (!["kh", "kl", "dh", "dl"].includes(spec.mode) ||
      !Number.isSafeInteger(spec.keepDropN) || spec.keepDropN < 0)) {
    throw new Error("Ungültige Keep/Drop-Angabe: erwartet wird eine nichtnegative ganze Zahl.");
  }
}

export function parseDiceToken(token, { allowKeep = true } = {}){
  const raw = String(token ?? "").trim().replace(/w/gi, "d");
  if (raw.length > DICE_LIMITS.expressionLength) throw new Error("Würfelausdruck ist zu lang.");
  const match = raw.match(/^(\d*)d(\d+|%)(?:(kh|kl|dh|dl)(\d+))?$/i);
  if (!match || (!allowKeep && match[3])) throw new Error(`Ungültiger Würfelausdruck: ${raw}`);
  const spec = {
    count: match[1] ? Number(match[1]) : 1,
    sides: match[2] === "%" ? 100 : Number(match[2]),
    mode: match[3]?.toLowerCase() ?? null,
    keepDropN: match[4] != null ? Number(match[4]) : null,
    raw
  };
  validateDiceSpec(spec);
  return spec;
}

export function keepDice(rolls, mode, keepDropN){
  if (mode == null) return [...rolls];
  if (!["kh", "kl", "dh", "dl"].includes(mode) || !Number.isSafeInteger(keepDropN) || keepDropN < 0) {
    throw new Error("Ungültige Keep/Drop-Angabe.");
  }
  const n = Math.min(keepDropN, rolls.length);
  const sorted = [...rolls].sort((a, b) => a - b);
  if (mode === "kh") return n === 0 ? [] : sorted.slice(-n);
  if (mode === "kl") return sorted.slice(0, n);
  if (mode === "dh") return sorted.slice(0, sorted.length - n);
  return sorted.slice(n);
}

export function rollDice(spec, { random = Math.random } = {}){
  validateDiceSpec(spec);
  const rolls = Array.from({ length: spec.count }, () => randomInt(1, spec.sides, random));
  const kept = keepDice(rolls, spec.mode, spec.keepDropN);
  return { rolls, kept, sum: kept.reduce((sum, value) => sum + value, 0) };
}

export function parseDiceExpression(expression){
  const raw = String(expression ?? "");
  if (raw.length > DICE_LIMITS.expressionLength) throw new Error(`Ausdruck zu lang (maximal ${DICE_LIMITS.expressionLength} Zeichen).`);
  const text = raw.trim().replace(/\s+/g, "").replace(/w/gi, "d");
  const tokens = [];
  let diceCount = 0;
  for (let index = 0; index < text.length;){
    const rest = text.slice(index);
    const dice = rest.match(/^\d*d(?:\d+|%)(?:(?:kh|kl|dh|dl)\d+)?/i);
    const number = rest.match(/^\d+(?:\.\d+)?/);
    if (dice){
      const spec = parseDiceToken(dice[0]);
      diceCount += spec.count;
      tokens.push({ type: "dice", v: dice[0], spec });
      index += dice[0].length;
    } else if (number){
      if (!Number.isFinite(Number(number[0]))) throw new Error("Zahl außerhalb des erlaubten Bereichs.");
      tokens.push({ type: "num", v: number[0] });
      index += number[0].length;
    } else if ("+-*/()".includes(text[index])){
      tokens.push({ type: "op", v: text[index++] });
    } else {
      throw new Error(`Ungültiges Zeichen im Würfelausdruck: ${text[index]}`);
    }
    if (tokens.length > DICE_LIMITS.tokens) throw new Error(`Maximal ${DICE_LIMITS.tokens} Teile pro Ausdruck erlaubt.`);
    if (diceCount > DICE_LIMITS.dice) throw new Error(`Maximal ${DICE_LIMITS.dice} Würfel pro Ausdruck erlaubt.`);
  }
  const rpn = [];
  const operators = [];
  const precedence = { "+": 1, "-": 1, "*": 2, "/": 2 };
  let needsOperand = true;
  const invalid = () => { throw new Error("Ungültiger Würfelausdruck: Zahlen, Operatoren und Klammern prüfen."); };
  for (const token of tokens){
    if (token.type !== "op"){
      if (!needsOperand) invalid();
      rpn.push(token);
      needsOperand = false;
    } else if (token.v === "("){
      if (!needsOperand) invalid();
      operators.push(token.v);
    } else if (token.v === ")"){
      if (needsOperand) invalid();
      while (operators.length && operators.at(-1) !== "(") rpn.push({ type: "op", v: operators.pop() });
      if (operators.pop() !== "(") invalid();
      needsOperand = false;
    } else {
      if (needsOperand) invalid();
      while (operators.length && operators.at(-1) !== "(" && precedence[operators.at(-1)] >= precedence[token.v]) {
        rpn.push({ type: "op", v: operators.pop() });
      }
      operators.push(token.v);
      needsOperand = true;
    }
  }
  if (needsOperand || operators.includes("(")) invalid();
  while (operators.length) rpn.push({ type: "op", v: operators.pop() });
  return { tokens, rpn, diceCount };
}

function evaluateDiceRPN(rpn, diceValue){
  const stack = [];
  for (const token of rpn){
    if (token.type === "num") stack.push(Number(token.v));
    else if (token.type === "dice") stack.push(diceValue(token));
    else {
      const right = stack.pop();
      const left = stack.pop();
      if (token.v === "/" && right === 0) throw new Error("Division durch null ist nicht erlaubt.");
      const value = token.v === "+" ? left + right : token.v === "-" ? left - right : token.v === "*" ? left * right : left / right;
      if (!Number.isFinite(value)) throw new Error("Ergebnis außerhalb des erlaubten Zahlenbereichs.");
      stack.push(value);
    }
  }
  return stack[0];
}

export function rollDiceExpression(expression, { random = Math.random } = {}){
  // Validate the entire expression before drawing any dice or allocating rolls.
  const { rpn } = parseDiceExpression(expression);
  const breakdown = [];
  const total = evaluateDiceRPN(rpn, token => {
    const rolled = rollDice(token.spec, { random });
    const kept = token.spec.mode ? ` -> [${rolled.kept.join(",")}]` : "";
    breakdown.push(`${token.v.replace(/d/gi, "W")} = [${rolled.rolls.join(",")}]${kept} = ${rolled.sum}`);
    return rolled.sum;
  });
  return { total, breakdown };
}

function keptDiceCount(spec){
  if (!spec.mode) return spec.count;
  const amount = Math.min(spec.keepDropN, spec.count);
  return spec.mode.startsWith("k") ? amount : spec.count - amount;
}

function diceAverageCost(spec){
  const kept = keptDiceCount(spec);
  return kept === 0 || kept === spec.count || spec.sides === 1 ? 0 : Math.pow(spec.sides, spec.count);
}

function averageDice(spec){
  const kept = keptDiceCount(spec);
  if (kept === 0) return { average: 0, diceAverage: 0 };
  const diceAverage = spec.count * (spec.sides + 1) / 2;
  if (kept === spec.count) return { average: diceAverage, diceAverage };
  if (spec.sides === 1) return { average: kept, diceAverage };
  let total = 0;
  const rolls = Array(spec.count).fill(1);
  function walk(index){
    if (index === rolls.length){
      total += keepDice(rolls, spec.mode, spec.keepDropN).reduce((sum, value) => sum + value, 0);
      return;
    }
    for (let value = 1; value <= spec.sides; value++){
      rolls[index] = value;
      walk(index + 1);
    }
  }
  walk(0);
  return { average: total / Math.pow(spec.sides, spec.count), diceAverage };
}

export function expectedDiceExpression(expression){
  const { rpn } = parseDiceExpression(expression);
  const cost = rpn.filter(token => token.type === "dice").reduce((sum, token) => sum + diceAverageCost(token.spec), 0);
  if (cost > DICE_LIMITS.averageCombinations) throw new Error(`Keep/Drop-Berechnung zu groß (maximal ${DICE_LIMITS.averageCombinations} Kombinationen).`);
  let diceAverage = 0;
  const average = evaluateDiceRPN(rpn, token => {
    const result = averageDice(token.spec);
    diceAverage += result.diceAverage;
    return result.average;
  });
  return { average, diceAverage };
}

function randomInt(min, max, random = Math.random){
  const sample = random();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) throw new Error("Ungültiger Zufallswert.");
  return Math.floor(sample * (max - min + 1)) + min;
}

function formatTableValue(value){
  if (Array.isArray(value)){
    return value
      .map(part => formatTableValue(part).trim())
      .filter(Boolean)
      .reduce((out, part) => {
        if (!out) return part;
        return /^[,.;:!?)]/.test(part) || /^[-/]/.test(part) ? out + part : `${out} ${part}`;
      }, "");
  }

  if (value && typeof value === "object"){
    return Object.entries(value)
      .map(([key, entry]) => {
        const label = String(key).replaceAll("_", " ");
        return `${label}: ${formatTableValue(entry)}`;
      })
      .filter(Boolean)
      .join(" | ");
  }

  return repairText(String(value ?? ""));
}

const STRUCTURED_FIELD_LABELS = {
  id: "ID",
  tier: "Rang",
  vergehen: "Vergehen",
  beschreibung: "Beschreibung",
  zuletzt_gesehen: "Zuletzt gesehen",
  besonderer_hinweis: "Besonderer Hinweis",
  belohnung: "Belohnung",
  hinweis: "Hinweis",
  aushang: "Aushang",
  auftraggeber: "Auftraggeber",
  hook: "Aufhänger",
  briefing: "Briefing",
  objectives: "Ziele",
  complications: "Komplikationen",
  clues: "Hinweise",
  rewards: "Belohnungen",
  outcomes: "Ausgänge",
  success: "Erfolg",
  partial: "Teilerfolg",
  failure: "Fehlschlag"
};

const STRUCTURED_FIELD_ORDER = [
  "id",
  "tier",
  "vergehen",
  "beschreibung",
  "zuletzt_gesehen",
  "besonderer_hinweis",
  "belohnung",
  "hinweis",
  "aushang",
  "auftraggeber",
  "hook",
  "briefing",
  "objectives",
  "complications",
  "clues",
  "rewards",
  "outcomes"
];

function fieldLabel(key){
  return STRUCTURED_FIELD_LABELS[key] || repairText(String(key)).replaceAll("_", " ");
}

function renderStructuredFieldValue(value){
  if (Array.isArray(value)){
    return `<ul>${value.map(entry => `<li>${renderStructuredFieldValue(entry)}</li>`).join("")}</ul>`;
  }

  if (value && typeof value === "object"){
    return `
      <dl class="structured-subfields">
        ${Object.entries(value).map(([key, entry]) => `
          <div>
            <dt>${escapeHtml(fieldLabel(key))}</dt>
            <dd>${renderStructuredFieldValue(entry)}</dd>
          </div>
        `).join("")}
      </dl>
    `;
  }

  return linkifyRefs(value);
}

function renderStructuredTableValueHtml(value){
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return linkifyRefs(formatTableValue(value));
  }

  const title = value.titel || value.name || value.id || "Eintrag";
  const subtitle = [value.tier, value.belohnung, value.auftraggeber].filter(Boolean).map(formatTableValue).join(" • ");
  const hiddenTitleKeys = new Set(["titel", "name"]);
  const orderedKeys = [
    ...STRUCTURED_FIELD_ORDER.filter(key => Object.prototype.hasOwnProperty.call(value, key)),
    ...Object.keys(value).filter(key => !STRUCTURED_FIELD_ORDER.includes(key))
  ].filter(key => !hiddenTitleKeys.has(key));

  return `
    <article class="structured-entry">
      <div class="structured-entry-title">${escapeHtml(title)}</div>
      ${subtitle ? `<div class="structured-entry-subtitle">${escapeHtml(subtitle)}</div>` : ""}
      <dl class="structured-fields">
        ${orderedKeys.map(key => `
          <div class="structured-field">
            <dt>${escapeHtml(fieldLabel(key))}</dt>
            <dd>${renderStructuredFieldValue(value[key])}</dd>
          </div>
        `).join("")}
      </dl>
    </article>
  `;
}

function getTablePartCount(table){
  const headerCount = Array.isArray(table.header) ? table.header.length : 0;
  const entryCount = [...(table.rangeEntries || []), ...(table.entries || [])]
    .reduce((max, entry) => {
      const value = entry?.value ?? entry;
      return Array.isArray(value) ? Math.max(max, value.length) : max;
    }, 0);

  return Math.max(headerCount, entryCount, 1);
}

function getTablePartLabel(table, index){
  if (Array.isArray(table.header) && table.header[index] != null) {
    return repairText(String(table.header[index]));
  }
  if (!Array.isArray(table.header) && typeof table.header === "string" && index === 0) {
    return repairText(table.header);
  }
  return `Teil ${index + 1}`;
}

function rollTableValue(table, dice, random){
  if (table.rangeEntries.length){
    const max = Math.max(...table.rangeEntries.map(entry => entry.max));
    const roll = rollDice(dice ?? { count: 1, sides: max }, { random }).sum;
    const hit = table.rangeEntries.find(entry => roll >= entry.min && roll <= entry.max);
    if (!hit) throw new Error(`Kein Tabelleneintrag für Wurf ${roll}${table.dice ? ` (${table.dice})` : ""}.`);
    return { roll, value: hit.value };
  }

  if (table.entries.length){
    const roll = dice ? rollDice(dice, { random }).sum : null;
    const index = roll == null ? randomInt(0, table.entries.length - 1, random) : roll - 1;
    if (index >= table.entries.length) throw new Error(`Kein Tabelleneintrag für Wurf ${roll} (${table.dice}).`);
    return { roll, value: table.entries[index] };
  }

  return { roll: null, value: null };
}

function trimTrailingZeros(value){
  return String(value).replace(/\.0+$/,"").replace(/(\.\d*?)0+$/,"$1");
}

function formatPrice(price){
  if (price == null || price === "") return "";
  if (typeof price === "number") return trimTrailingZeros(price);
  if (typeof price === "string") return repairText(price).trim();
  if (typeof price !== "object") return String(price);

  const amount = price.amount != null ? trimTrailingZeros(price.amount) : "";
  const currency = repairText(price.currency ?? price.unit ?? "").trim();
  return [amount, currency].filter(Boolean).join(" ").trim();
}

function formatWeight(weight){
  if (weight == null || weight === "") return "";
  if (typeof weight === "number") return weight > 0 ? trimTrailingZeros(weight) : "";
  if (typeof weight === "string") return repairText(weight).trim();
  if (typeof weight !== "object") return String(weight);

  const rawAmount = weight.value != null ? weight.value : weight.amount;
  const numericAmount = Number(rawAmount);
  if (Number.isFinite(numericAmount) && numericAmount <= 0) return "";

  const amount = rawAmount != null ? trimTrailingZeros(rawAmount) : "";
  const unit = repairText(weight.unit ?? "").trim();
  return [amount, unit].filter(Boolean).join(" ").trim();
}

function weightValue(weight){
  if (weight == null || weight === "") return null;
  if (typeof weight === "number") return Number.isFinite(weight) ? weight : null;
  if (typeof weight === "string") {
    const match = repairText(weight).trim().match(/^-?\d+(?:[.,]\d+)?/);
    if (!match) return null;
    const parsed = Number(match[0].replace(",", "."));
    return Number.isFinite(parsed) ? parsed : null;
  }
  if (typeof weight !== "object") return null;

  const rawAmount = weight.value != null ? weight.value : weight.amount;
  const numericAmount = Number(rawAmount);
  return Number.isFinite(numericAmount) ? numericAmount : null;
}

function normalizeVendors(vendors){
  const source = Array.isArray(vendors)
    ? vendors
    : (vendors == null || vendors === "" ? [] : [vendors]);

  const names = {
    "ishmars-magical-sundries": "Ishmars magisches Allerlei", "wizards-tower": "Zaubererturm",
    "adventurers-shop": "Abenteurerladen", alchemist: "Alchemist", apothecary: "Apotheke",
    "dwarven-smith": "Zwergenschmied", blacksmith: "Schmied", jeweler: "Juwelier", carpenter: "Schreiner",
    tailor: "Schneider", "mount-dealer": "Reittierhändler", "tool-shop": "Werkzeugladen",
    "black-market": "Schwarzmarkt", fishmonger: "Fischhändler", tavern: "Taverne", "fine-arts": "Feine Künste",
    bookshop: "Bücherladen", leatherworker: "Lederer", temple: "Tempel", loot: "Beute"
  };
  return source
    .map(entry => repairText(String(entry ?? "")).trim())
    .map(name => names[slugify(name)] ?? name)
    .filter(Boolean);
}

function mapValue(value, entries){
  const raw = repairText(String(value ?? ""));
  const key = raw.trim().toLowerCase();
  return entries[key] ?? raw;
}

export function escapeHtml(s){
  return repairText(String(s ?? ""))
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;")
    .replaceAll('"',"&quot;")
    .replaceAll("'","&#39;");
}

const IS_LOCAL = ["localhost", "127.0.0.1"].includes(globalThis.location?.hostname);
const FETCH_CACHE = IS_LOCAL ? "no-cache" : "force-cache"; // ✅ fast on Pages, fresh on local dev
const JSON_REQUESTS = new Map();
const COLLECTION_REQUESTS = new Map();

function requestKey(url){
  const resolved = new URL(url, globalThis.document?.baseURI || globalThis.location?.href || "http://localhost/");
  resolved.hash = "";
  return resolved.href;
}

export async function fetchJson(url){
  const key = requestKey(url);
  if (!JSON_REQUESTS.has(key)) {
    const request = (async () => {
      const r = await fetch(url, { cache: FETCH_CACHE });
      if (!r.ok) throw new Error(`HTTP ${r.status} for ${url}`);
      return r.json();
    })().finally(() => JSON_REQUESTS.delete(key));
    JSON_REQUESTS.set(key, request);
  }
  // Keep only pending requests: later reads revalidate locally, and errors can retry.
  return JSON_REQUESTS.get(key);
}

export async function loadIndex(indexPath){
  const idx = await fetchJson(indexPath);
  return idx.files || [];
}

// parallel loader with concurrency limit (prevents 1000 fetches at once)
export async function loadMany(basePath, files, { concurrency = 12 } = {}){
  const key = JSON.stringify([requestKey(`${basePath}/`), files]);
  if (COLLECTION_REQUESTS.has(key)) return COLLECTION_REQUESTS.get(key);
  const request = loadBatch().finally(() => COLLECTION_REQUESTS.delete(key));
  COLLECTION_REQUESTS.set(key, request);
  return request;

  async function loadBatch(){
    const out = new Array(files.length);
    let i = 0;

    async function worker(){
      while (i < files.length){
        const my = i++;
        const f = files[my];
        try {
          const obj = await fetchJson(`${basePath}/${f}`);
          if (obj) out[my] = Array.isArray(obj) ? obj : { ...obj, sourceFile: f };
        } catch (e){
          console.warn("Failed to load", f, e);
        }
      }
    }

    const limit = Math.max(1, Math.floor(Number(concurrency) || 12));
    const workers = Array.from({ length: Math.min(limit, files.length) }, worker);
    await Promise.all(workers);
    return out.filter(Boolean);
  }
}

export async function loadCollection(basePath, { normalize = value => value, concurrency = 12 } = {}){
  const files = await loadIndex(`${basePath}/index.json`);
  return (await loadMany(basePath, files, { concurrency })).map(normalize);
}

export async function loadCollectionMetadata(basePath){
  const index = await fetchJson(`${basePath}/index.json`);
  const files = new Set(index.files || []);
  if (Array.isArray(index.entries)) {
    return index.entries.filter(entry => files.has(entry.file)).map(entry => ({ ...deepRepair(entry), sourceFile: entry.file }));
  }
  // Compatibility with older local indexes; regenerated indexes avoid this scan.
  return loadMany(basePath, [...files]);
}

export async function loadRecord(basePath, ref){
  const entries = await loadCollectionMetadata(basePath);
  const entry = findEntity(entries, ref);
  if (!entry?.sourceFile) return null;
  const record = await fetchJson(`${basePath}/${entry.sourceFile}`);
  return record ? { ...record, sourceFile: entry.sourceFile } : null;
}

export function normalizeTable(raw, fallbackLabel = ""){
  if (!raw || typeof raw !== "object") return null;

  const repaired = deepRepair(raw);
  const rangeEntries = Object.entries(repaired)
    .map(([key, value]) => {
      const range = parseTableKey(key);
      return range ? { ...range, value } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.min - b.min || a.max - b.max);

  const entries = Array.isArray(repaired.entries)
    ? repaired.entries.map(entry => deepRepair(entry))
    : rangeEntries.map(entry => entry.value);

  const name = repairText(
    repaired.name ??
    repaired.title ??
    repaired.titel ??
    fallbackLabel ??
    repaired.id ??
    "Tabelle"
  ).trim();

  return {
    ...repaired,
    name: name || "Tabelle",
    dice: normalizeTableDice(repaired.dice),
    entries,
    rangeEntries,
    header: deepRepair(repaired.header)
  };
}

export function renderTableHtml(rawTable, rollResult){
  const table = normalizeTable(rawTable);
  if (!table) return "";

  const entries = table.rangeEntries.length
    ? table.rangeEntries
    : table.entries.map((value, index) => ({ min: index + 1, max: index + 1, value }));
  if (!entries.length) return "";

  const rangeLabel = entry => entry.min === entry.max ? String(entry.min) : `${entry.min}-${entry.max}`;

  if (table.parts){
    const partCount = getTablePartCount(table);
    const parts = Array.isArray(rollResult?.parts) ? rollResult.parts : [];
    const headers = Array.from({ length: partCount }, (_, index) => getTablePartLabel(table, index));

    return `
      <div class="table-scroll">
        <table class="roll-table">
          <thead>
            <tr>
              <th>Wurf</th>
              ${headers.map(header => `<th>${escapeHtml(header)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>
            ${entries.map(entry => `
              <tr>
                <td class="mono">${escapeHtml(rangeLabel(entry))}</td>
                ${headers.map((_, index) => {
                  const value = Array.isArray(entry.value) ? (entry.value[index] ?? "") : entry.value;
                  const selected = parts.some(part => part.index === index && part.roll != null && part.roll >= entry.min && part.roll <= entry.max);
                  return `<td class="${selected ? "rolled-cell" : ""}">${renderStructuredTableValueHtml(value)}</td>`;
                }).join("")}
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
    `;
  }

  return `
    <div class="table-scroll">
      <table class="roll-table">
        <thead>
          <tr><th>Wurf</th><th>${escapeHtml(table.header || "Ergebnis")}</th></tr>
        </thead>
        <tbody>
          ${entries.map(entry => {
            const selected = rollResult?.roll != null && rollResult.roll >= entry.min && rollResult.roll <= entry.max;
            return `
              <tr class="${selected ? "rolled-row" : ""}">
                <td class="mono">${escapeHtml(rangeLabel(entry))}</td>
                <td>${renderStructuredTableValueHtml(entry.value)}</td>
              </tr>
            `;
          }).join("")}
        </tbody>
      </table>
    </div>
  `;
}

export function rollTableEntry(rawTable, { random = Math.random } = {}){
  const table = normalizeTable(rawTable);
  if (!table) return { roll: null, text: "(keine Tabelle)", value: null };
  const dice = table.dice ? parseDiceToken(table.dice, { allowKeep: false }) : null;
  const partCount = table.parts ? getTablePartCount(table) : 1;
  if (partCount > DICE_LIMITS.batchRolls || partCount * (dice?.count ?? 1) > DICE_LIMITS.batchDice) {
    throw new Error("Zu viele Würfe in der mehrteiligen Tabelle.");
  }

  if (table.parts){
    const parts = Array.from({ length: partCount }, (_, index) => {
      const rolled = rollTableValue(table, dice, random);
      const rawValue = Array.isArray(rolled.value)
        ? (rolled.value[index] ?? rolled.value[rolled.value.length - 1] ?? "")
        : rolled.value;

      return {
        index,
        label: getTablePartLabel(table, index),
        roll: rolled.roll,
        text: formatTableValue(rawValue),
        value: rawValue
      };
    });

    return {
      roll: null,
      text: formatTableValue(parts.map(part => part.text).filter(Boolean)),
      value: parts.map(part => part.value),
      parts
    };
  }

  const rolled = rollTableValue(table, dice, random);
  if (rolled.value != null) {
    return {
      roll: rolled.roll,
      text: formatTableValue(rolled.value),
      value: rolled.value
    };
  }

  return { roll: null, text: "(keine Einträge)", value: null };
}

export function mod(score){ return Math.floor((Number(score) - 10) / 2); }

const ROLL_ABILITIES = {
  str: ["strength", "stärke", "staerke"], dex: ["dexterity", "geschicklichkeit"],
  con: ["constitution", "konstitution"], int: ["intelligence", "intelligenz"],
  wis: ["wisdom", "weisheit"], cha: ["charisma"]
};
const ABILITY_PATTERN = Object.entries(ROLL_ABILITIES).flatMap(([key, names]) => [...names, key]).join("|");
const SAVE_PATTERN = `(${ABILITY_PATTERN})(?:\\s+saving throw|\\s*[-–]?\\s*(?:s-?)?rettungswurf)`;
const ROLL_TARGETS = {
  "armor class": "ac", "ac": "ac", "rüstungsklasse": "ac", "rk": "ac",
  "saving throws": "saving_throws", "rettungswürfe": "saving_throws", "rettungswuerfe": "saving_throws",
  "spell attack rolls": "spell_attack", "spell attack": "spell_attack", "zauberangriffswürfe": "spell_attack",
  "spell save dc": "spell_save_dc", "spell save dcs": "spell_save_dc", "zauberrettungswurf-sg": "spell_save_dc",
  "initiative": "initiative", "initiative rolls": "initiative", "initiativewürfe": "initiative"
};

export function rollAbility(value) {
  const name = String(value ?? "").trim().toLowerCase();
  return Object.keys(ROLL_ABILITIES).find(key => key === name || ROLL_ABILITIES[key].includes(name));
}

const SKILL_KEYS = {
  akrobatik: "acrobatics", "arkane-kunde": "arcana", athletik: "athletics", auftreten: "performance",
  einschuchtern: "intimidation", einschuechtern: "intimidation", fingerfertigkeit: "sleight-of-hand", geschichte: "history",
  heimlichkeit: "stealth", heilkunde: "medicine", medizin: "medicine", "mit-tieren-umgehen": "animal-handling",
  menschenkenntnis: "insight", "motiv-erkennen": "insight", nachforschung: "investigation", nachforschungen: "investigation",
  naturkunde: "nature", tauschen: "deception", tauschung: "deception",
  taeuschung: "deception", uberlebenskunst: "survival", ueberlebenskunst: "survival", uberzeugen: "persuasion",
  ueberzeugen: "persuasion", wahrnehmung: "perception"
};

export function rollSkill(value) {
  const key = slugify(value);
  return Object.hasOwn(SKILL_KEYS, key) ? SKILL_KEYS[key] : key;
}

const SKILL_LABELS = {
  acrobatics: "Akrobatik", "animal-handling": "Mit Tieren umgehen", arcana: "Arkane Kunde",
  athletics: "Athletik", deception: "Täuschen", history: "Geschichte", insight: "Motiv erkennen",
  intimidation: "Einschüchtern", investigation: "Nachforschungen", medicine: "Heilkunde", nature: "Naturkunde",
  perception: "Wahrnehmung", performance: "Auftreten", persuasion: "Überzeugen", religion: "Religion",
  "sleight-of-hand": "Fingerfertigkeit", stealth: "Heimlichkeit", survival: "Überlebenskunst"
};

export function skillLabel(value) {
  return SKILL_LABELS[rollSkill(value)] ?? value;
}

const DAMAGE_LABELS = {
  acid: "Säure", bludgeoning: "Wucht", cold: "Kälte", fire: "Feuer", force: "Energie",
  lightning: "Blitz", necrotic: "Nekrotisch", piercing: "Stich", poison: "Gift", psychic: "Psychisch",
  radiant: "Gleißend", slashing: "Hieb", thunder: "Schall"
};

export function damageTypeLabel(value) {
  return DAMAGE_LABELS[slugify(value)] ?? value;
}

function rulesText(record) {
  const description = record.description;
  const text = record.text || (typeof description === "string" ? description : description?.text || description?.html) || record.html ||
    (Array.isArray(record.entries) ? record.entries.map(entry => entry?.text).filter(Boolean).join("\n") : "");
  return repairText(text).replace(/<[^>]*>/g, " ").replace(/&nbsp;|\u00a0/g, " ").replace(/[‘’]/g, "'").replace(/−/g, "-");
}

export function creatureRuleText(record) {
  const text = record.text || (typeof record.value === "string" ? record.value : "");
  return rulesText({ ...record, text })
    .replace(/\[\[roll:([^|\]]+)(?:\|([^\]]+))?\]\]/gi, (_, formula, label) => /\b\d+[dw]\d+/i.test(label ?? "") ? label : formula)
    .replace(/[*_]+/g, "");
}

export function extractRolls(record, source) {
  if (Array.isArray(record.rolls) && record.rolls.length) return record.rolls;
  const text = source === "creature" ? creatureRuleText(record) : rulesText(record);
  const rolls = new Map();
  const add = entry => rolls.set(JSON.stringify(entry), entry);
  const fixed = new Set();
  const dcPattern = "(?:DC|SG)\\s*[:=–-]?\\s*([1-9]\\d?)\\b";
  for (const [pattern, reverse] of [
    [`\\b${dcPattern}(?:\\s+|\\s*[-–]\\s*)${SAVE_PATTERN}\\b`, true],
    [`\\b${SAVE_PATTERN}\\s*(?::|\\(|,|mit)?\\s*${dcPattern}`, false],
    [`\\b(?:Rettungswurf|Saving Throw)\\s*(?:auf|gegen|:)\\s*(${ABILITY_PATTERN})\\s*[:(,]?\\s*${dcPattern}`, false]
  ]) {
    for (const match of text.matchAll(new RegExp(pattern, "gi"))) {
      const ability = rollAbility(match[reverse ? 2 : 1]);
      const dc = Number(match[reverse ? 1 : 2]);
      add({ kind: "save", ability, dc });
      fixed.add(ability);
    }
  }
  if (source === "spell") {
    const casterSave = `(?:must (?:make|succeed on)|(?:then |also )?makes?|can make|to make|(?:fails?|succeeds? on)|on a failed|bezw[äi]ltigt|muss)\\s+(?:an?\\s+|einen?\\s+)?${SAVE_PATTERN}\\b`;
    for (const match of text.matchAll(new RegExp(casterSave, "gi"))) {
      const ability = rollAbility(match[1]);
      if (!fixed.has(ability)) add({ kind: "save", ability, dc_source: "caster" });
    }
    for (const [, range] of text.matchAll(/\bmake\s+(?:a|one|two|three|four)\s+(melee|ranged)\s+spell attacks?\b/gi)) {
      add({ kind: "attack", attack_type: "spell", range: range.toLowerCase(), bonus_source: "caster" });
    }
    for (const [, range] of text.matchAll(/\b(fern|nah)kampf[- ]?zauberangriff\b/gi)) {
      add({ kind: "attack", attack_type: "spell", range: range.toLowerCase() === "fern" ? "ranged" : "melee", bonus_source: "caster" });
    }
  }
  if (source === "item") {
    for (const [, spellName, dc] of text.matchAll(/\b(?:cast (?:the )?|(?:gain|gains|has) the effect of (?:the )?)([\p{L}][\p{L}\d' -]{1,65}?)(?: spell)?\s*\((?:spell )?save DC ([1-9]\d?)\)/giu)) {
      add({ kind: "save", spell_name: spellName.trim(), dc: Number(dc) });
    }
    const toolAbility = text.match(new RegExp(`\\bAbility:\\s*(${ABILITY_PATTERN})\\b`, "i"));
    for (const [, actions] of text.matchAll(/^\s*[-*]?\s*Utilize:\s*([^\n]+)/gim)) {
      for (const [, task, dc] of actions.matchAll(/(?:^|,\s*|\bor\s+)([^()]{2,100}?)\s*\((?:DC|SG)\s+([1-9]\d?)\)/gi)) {
        add({ kind: "check", label: task.trim().replace(/^or\s+/i, ""), ability: rollAbility(toolAbility?.[1]), dc: Number(dc) });
      }
    }
  }
  const checkPattern = new RegExp(`\\b${dcPattern}\\s+(${ABILITY_PATTERN})(?:\\s*\\(([^()]{2,32})\\))?\\s+check\\b`, "gi");
  for (const [, dc, ability, skill] of text.matchAll(checkPattern)) {
    add({ kind: "check", ability: rollAbility(ability), ...(skill ? { skill: rollSkill(skill) } : {}), dc: Number(dc) });
  }
  if (source === "creature") {
    for (const [, range, type, sign, bonus, condition] of text.matchAll(/\b(melee(?:\s+or\s+ranged)?|ranged)\s+(?:(weapon|spell)\s+)?attack(?:\s+roll)?\s*:\s*([+-])\s*(\d+)\b(?:\s*\(((?:with|has)\s+(?:dis)?advantage[^)]*)\))?/gi)) {
      const canonical = range.toLowerCase().replace(/\s+/g, " ");
      add({ kind: "attack", attack_type: type?.toLowerCase() || "other", range: canonical === "melee or ranged" ? "both" : canonical,
        bonus: Number(sign + bonus), ...(condition ? { condition } : {}) });
    }
    for (const [, range, type, sign, bonus] of text.matchAll(/\b(fern|nah)kampf(waffen|zauber)?angriff(?:swurf)?\s*:\s*([+-])\s*(\d+)\b/gi)) {
      add({ kind: "attack", attack_type: { waffen: "weapon", zauber: "spell" }[type?.toLowerCase()] ?? "other",
        range: range.toLowerCase() === "fern" ? "ranged" : "melee", bonus: Number(sign + bonus) });
    }
    for (const [, dc] of text.matchAll(/\bspell save DC\s+([1-9]\d?)\b/gi)) {
      add({ kind: "save", dc: Number(dc), label: "Spellcasting" });
    }
    for (const [, toHit, bonus] of text.matchAll(/([+-]\d+)\s+to hit with spell attacks\b|\bspell attack bonus[: ]+([+-]\d+)\b/gi)) {
      add({ kind: "attack", attack_type: "spell", bonus: Number(toHit ?? bonus) });
    }
    for (const [, dc] of text.matchAll(/\bescape DC\s+([1-9]\d?)\b/gi)) {
      add({ kind: "check", label: "Escape", dc: Number(dc) });
    }
  }
  return [...rolls.values()];
}

function modifierTargets(text, equipment) {
  const phrase = text.trim().toLowerCase().replace(/^the /, "");
  if (equipment && /^attack(?: rolls)? and damage rolls made with this (?:magic )?(?:weapon|sword|blade)$/.test(phrase)) {
    return [{ target: "weapon_attack", own_weapon: true }, { target: "weapon_damage", own_weapon: true }];
  }
  if (equipment && /^attack(?: rolls)? and damage rolls (?:made )?with your unarmed strikes$/.test(phrase)) {
    return [{ target: "weapon_attack", unarmed_attack: true }, { target: "weapon_damage", unarmed_attack: true }];
  }
  const scopedSpell = phrase.match(/^spell attack rolls and to the saving throw dcs of your ([a-z ]+) spells$/);
  if (scopedSpell) return ["spell_attack", "spell_save_dc"].map(target => ({ target, spellcasting_class: scopedSpell[1] }));
  if (/^attack rolls you make with ranged weapons$/.test(phrase)) return [{ target: "weapon_attack", ranged_weapon: true }];
  const parts = phrase.split(/\s+(?:and|und)\s+|,\s*/).filter(Boolean).map(part => part.replace(/^(?:to |the |and |und )+/g, ""));
  const targets = parts.map(part => {
    if (Object.hasOwn(ROLL_TARGETS, part)) return ROLL_TARGETS[part];
    const save = part.match(new RegExp(`^${SAVE_PATTERN}s?$`, "i"));
    const skill = part.match(new RegExp(`^(${ABILITY_PATTERN})\\s*\\(([^()]{2,32})\\)\\s+checks?$`, "i"));
    if (skill) return `skill_${rollSkill(skill[2])}`;
    return save ? `saving_throw_${rollAbility(save[1])}` : null;
  });
  return targets.every(Boolean) ? targets.map(target => ({ target })) : [];
}

export function extractRollModifiers(record, source) {
  const existing = Array.isArray(record.modifiers) ? record.modifiers : [];
  const text = rulesText(record);
  const equipment = source === "item";
  const modifiers = [];
  const add = (targets, value, condition = {}, formula) => {
    for (const { target, ...scope } of targets) {
      const candidate = { modifier_type: "bonus", target, ...(formula ? { formula } : { value }), condition: { ...condition, ...scope } };
      const same = modifier => modifier?.target === target && (formula ? modifier.formula === formula : modifier.value === value)
        && JSON.stringify(modifier.condition || {}) === JSON.stringify(candidate.condition);
      if (!existing.some(same) && !modifiers.some(same)) modifiers.push(candidate);
    }
  };
  const activation = equipment ? { while_equipped: true, ...(record.requires_attunement === true || record.attunement === true ? { while_attuned: true } : {}) } : {};
  if (equipment) {
    const weaponTargets = ["weapon_attack", "weapon_damage"].map(target => ({ target }));
    const ammo = text.match(/\b(\+\d+) bonus to attack and damage rolls made with this piece of magic ammunition\b/i);
    const infused = text.match(/\bThis magic weapon grants a (\+\d+) bonus to attack and damage rolls made with it( when it's used to make a ranged attack)?\b/i);
    const shield = text.match(/\bThe shield gives a (\+\d+) bonus to your armor class when it's worn\b/i);
    const climbing = text.match(/\bgain a (\+\d+) bonus to Strength \(Athletics\) checks made to climb or swim\b/i);
    const navigation = text.match(/\bgain a (\+\d+) bonus to Wisdom \(Survival\) checks you make to find your way in the place represented on it\b/i);
    const ram = text.match(/\bWhen doing so, you gain a (\+\d+) bonus to the Strength check\b/i);
    const stone = text.match(/\bcarry this polished agate with you, you will receive a (\+\d+) bonus on attribute and rescue throws\b/i);
    const specific = text.match(/\ball throws made in connection with this object have a (\+\d+) bonus\b/i);
    const axe = text.match(/\baxe feels very sticky, it gives a (\+\d+) bonus to attack and damage throws\b/i);
    if (ammo) add(weaponTargets, Number(ammo[1]), { using_ammunition: true });
    if (infused) add(weaponTargets, Number(infused[1]), { ...activation, own_weapon: true, ...(infused[2] ? { ranged_weapon: true } : {}) });
    if (axe) add(weaponTargets, Number(axe[1]), { ...activation, own_weapon: true });
    if (shield) add([{ target: "ac" }], Number(shield[1]), activation);
    if (climbing) add([{ target: "skill_athletics" }], Number(climbing[1]), { ...activation, activity: "climb-or-swim" });
    if (navigation) add([{ target: "skill_survival" }], Number(navigation[1]), { using_item: true, activity: "navigation" });
    if (ram && /\b(?:ram|ramming)\b/i.test(record.name || "")) add([{ target: "ability_check_str" }], Number(ram[1]), { using_item: true });
    if (stone) add([{ target: "ability_checks" }, { target: "saving_throws" }], Number(stone[1]), { while_carried: true, ...(activation.while_attuned ? { while_attuned: true } : {}) });
    if (specific) add([{ target: "item_rolls" }], Number(specific[1]), { using_item: true });
  }
  for (const sentence of text.split(/[.!?\n]+/).map(line => line.trim())) {
    const dueling = !equipment && sentence.match(/^When you're holding a Melee weapon in one hand and no other weapons, you gain a (\+\d+) bonus to damage rolls with that weapon$/i);
    const thrown = !equipment && sentence.match(/^When you hit with a ranged attack roll using a weapon that has the Thrown property, you gain a (\+\d+) bonus to the damage roll$/i);
    const bracers = equipment && sentence.match(/^While wearing these bracers, you have proficiency with the Longbow and Shortbow, and you gain a (\+\d+) bonus to damage rolls made with such weapons$/i);
    const book = equipment && sentence.match(/^Using a book on a relevant topic grants a (\+\d+) bonus to the applicable Arcana, History, Nature, or Religion check$/i);
    if (dueling || thrown || bracers || book) {
      if (dueling) add([{ target: "weapon_damage" }], Number(dueling[1]), { single_melee_weapon: true });
      if (thrown) add([{ target: "weapon_damage" }], Number(thrown[1]), { thrown_attack: true });
      if (bracers) add([{ target: "weapon_damage" }], Number(bracers[1]), { ...activation, bow_attack: true });
      if (book) add(["arcana", "history", "nature", "religion"].map(skill => ({ target: `skill_${skill}` })), Number(book[1]), { relevant_topic: true });
      continue;
    }
    const armor = !equipment && sentence.match(/^While you're wearing Light, Medium, or Heavy armor, you gain a (\+[1-9]\d?) bonus to Armor Class$/i);
    if (armor) {
      add([{ target: "ac" }], Number(armor[1]), { wearing_armor: true });
      continue;
    }
    const flat = sentence.match(/^(?:(?<prefix>While (?:you(?:'re| are) )?(?:wearing|holding|wielding) [^,]+),\s*)?You (?:have|gain) (?:a )?(?<value>\+[1-9]\d?) bonus to (?<targets>.+)$/i);
    const german = sentence.match(/^Du (?:erhältst|hast|bekommst) (?:einen )?Bonus von (?<value>\+[1-9]\d?) auf (?<targets>.+)$/i);
    if (!flat && !german) continue;
    const { prefix, value, targets } = (flat ?? german).groups;
    if (prefix && !equipment && !/\barmor\b/i.test(prefix)) continue;
    const subject = targets.replace(/,?\s+(?:in addition to the shield's normal bonus to ac|while (?:you (?:wear|hold|wield) (?:this \w+|it)|wearing (?:this \w+|it)|holding (?:this \w+|it)))$/i, "");
    const condition = !equipment && prefix ? { wearing_armor: true } : activation;
    add(modifierTargets(subject, equipment), Number(value), condition);
  }
  if (!equipment && /when you roll initiative, you can add your proficiency bonus to the roll\b/i.test(text)) {
    add([{ target: "initiative" }], null, {}, "proficiency_bonus");
  }
  return [...existing, ...modifiers];
}

function optionalNumber(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !/^[+-]?\d+$/.test(value.trim()))) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) ? number : null;
}

export function characterRollStats(raw, equipment = [], features = [], casting = null) {
  const character = raw.character ?? raw;
  const spellcasting = casting ?? character.spellcasting ?? {};
  const combat = character.combat ?? {};
  const level = optionalNumber(raw.level ?? character.identity?.class?.level) ??
    (Array.isArray(raw.class_levels) ? raw.class_levels : []).reduce((total, entry) => total + (optionalNumber(entry.level) ?? 0), 0);
  const proficiency = optionalNumber(character.proficiency_bonus ?? character.proficiency?.bonus) ??
    (level > 0 ? 2 + Math.floor((level - 1) / 4) : null);
  const scores = character.ability_scores ?? raw.abilities ?? raw.abilities_base ?? {};
  const saveProficiencies = character.proficiencies?.saving_throws ?? raw.saving_throw_proficiency_ids ?? [];
  const trained = new Set((Array.isArray(saveProficiencies) ? saveProficiencies : []).map(rollAbility).filter(Boolean));
  const spellClass = String(spellcasting.spellcasting_class ?? (casting === null ? character.identity?.class?.name ?? raw.class : "") ?? "").toLowerCase();
  const uniqueGear = new Map();
  for (const entry of equipment) {
    const item = entry.item;
    if (!item) continue;
    const key = item.id ?? item.name;
    const prior = uniqueGear.get(key);
    uniqueGear.set(key, { item, equipped: entry.equipped || prior?.equipped, attuned: entry.attuned || prior?.attuned });
  }
  const wearingArmor = [...uniqueGear.values()].some(entry => entry.equipped && (entry.item.equip_slot === "armor" || (entry.item.armor &&
    !/shield|schild/i.test([entry.item.armor.category, entry.item.armor.type, entry.item.name].join(" ")))));
  const sources = [...uniqueGear.values()].map(entry => ({ ...entry, carried: true, modifiers: extractRollModifiers(entry.item, "item") }))
    .concat(features.map(item => ({ item, modifiers: extractRollModifiers(item, "feature") })));

  function bonus(target, context = {}) {
    let total = 0;
    const formulas = new Set();
    for (const { item, equipped, attuned, carried, modifiers } of sources) {
      for (const modifier of modifiers) {
        if (modifier?.modifier_type !== "bonus" || modifier.target !== target) continue;
        const c = modifier.condition || {};
        if ((c.while_equipped && !equipped) || (c.while_attuned && !attuned) || (c.while_carried && !carried) || (c.wearing_armor && !wearingArmor) ||
            (c.spellcasting_class && c.spellcasting_class !== spellClass) || (c.ranged_weapon && !context.rangedWeapon) ||
            (c.own_weapon && (!context.itemId || context.itemId !== item.id)) || (c.bow_attack && !context.bowAttack) ||
            (c.thrown_attack && !context.thrownAttack) || (c.single_melee_weapon && !context.singleMeleeWeapon) || (c.unarmed_attack && !context.unarmedAttack)) continue;
        if (carried && !c.while_carried && !equipped && !attuned) continue;
        if (Object.entries(c).some(([key, value]) => (Array.isArray(value) ? value.length : value) &&
          !["while_equipped", "while_attuned", "while_carried", "wearing_armor", "spellcasting_class", "ranged_weapon", "own_weapon", "bow_attack", "thrown_attack", "single_melee_weapon", "unarmed_attack"].includes(key))) continue;
        if (modifier.formula === "proficiency_bonus" && proficiency !== null && !formulas.has(modifier.formula)) {
          total += proficiency;
          formulas.add(modifier.formula);
        } else if (!modifier.formula) total += optionalNumber(modifier.value) ?? 0;
      }
    }
    return total;
  }

  const abilityMods = {};
  const saves = {};
  const skills = {};
  for (const ability of Object.keys(ROLL_ABILITIES)) {
    const entry = scores[ability] ?? scores[ability.toUpperCase()];
    const score = optionalNumber(entry?.score ?? entry);
    const adjustment = score === null ? optionalNumber(entry?.mod) : mod(score);
    abilityMods[ability] = adjustment;
    const baseSave = optionalNumber(entry?.save) ?? (adjustment === null || (trained.has(ability) && proficiency === null)
      ? null : adjustment + (trained.has(ability) ? proficiency : 0));
    if (baseSave !== null) saves[ability] = baseSave + bonus("saving_throws") + bonus(`saving_throw_${ability}`);
  }
  for (const [skill, entry] of Object.entries(character.skills ?? {})) {
    const base = optionalNumber(entry?.bonus ?? entry?.total ?? entry);
    if (base === null) continue;
    const id = rollSkill(skill);
    if (id) skills[id] = { label: skill, bonus: base + bonus("ability_checks") + bonus(`skill_${id}`) };
  }
  const castingAbility = rollAbility(spellcasting.spellcasting_ability ?? spellcasting.ability);
  const castingModifier = abilityMods[castingAbility] ?? optionalNumber(spellcasting.spellcasting_ability_mod);
  const computedBonus = castingModifier !== null && proficiency !== null ? castingModifier + proficiency : null;
  const attack = optionalNumber(spellcasting.spell_attack_bonus ?? spellcasting.derived_spell_attack_bonus) ?? computedBonus;
  const dc = optionalNumber(spellcasting.spell_save_dc ?? spellcasting.derived_spell_save_dc) ?? (computedBonus === null ? null : 8 + computedBonus);
  const initiative = optionalNumber(combat.initiative?.bonus ?? combat.initiative ?? raw.initiative) ?? abilityMods.dex;
  const armor = optionalNumber(combat.armor_class ?? raw.ac);
  return {
    proficiency, level, abilityMods, saves, skills, bonus, castingModifier,
    initiative: initiative === null ? null : initiative + bonus("ability_checks") + bonus("initiative"),
    armor: armor === null ? null : armor + bonus("ac"),
    spellAttack: attack === null ? null : attack + bonus("spell_attack"),
    spellSaveDc: dc === null ? null : dc + bonus("spell_save_dc")
  };
}

export function fmtSigned(n){
  n = Number(n);
  if (Number.isNaN(n)) return "—";
  return n >= 0 ? `+${n}` : `${n}`;
}

export function slugify(value){
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFKD")
    .replace(/\u00df/g, "ss")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['"`´’]/g, "")
    .replace(/&/g, " und ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function refDisplayName(ref){
  if (!ref) return "";
  if (typeof ref === "string") return ref;
  return String(ref.name ?? ref.label ?? ref.id ?? "");
}

function cleanedLookupVariants(value){
  const raw = String(value ?? "").trim();
  if (!raw) return [];

  const variants = new Set([raw]);
  variants.add(raw.replace(/\*/g, " "));
  variants.add(raw.replace(/\([^)]*\)/g, " "));
  variants.add(raw.replace(/\[[^\]]*\]/g, " "));
  variants.add(raw.replace(/["“”„]/g, " "));
  variants.add(raw.replace(/[:;,./]+$/g, " "));

  return [...variants]
    .map(v => v.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function buildLookupIndex(entries, { includeAliases = true } = {}){
  const map = new Map();

  function add(key, value){
    const slug = slugify(key);
    if (slug && !map.has(slug)) map.set(slug, value);
  }

  // Canonical IDs take precedence over names and aliases, independent of fetch order.
  for (const entry of entries || []){
    if (entry?.id) add(entry.id, { id: String(entry.id), name: String(entry.name ?? entry.id) });
  }
  for (const entry of entries || []){
    if (!entry) continue;

    const hit = {
      id: String(entry.id ?? "").trim(),
      name: String(entry.name ?? entry.id ?? "").trim()
    };

    if (!hit.id && !hit.name) continue;

    add(hit.id, hit);
    add(hit.name, hit);
    if (entry.sourceFile) {
      add(String(entry.sourceFile).replace(/\.json$/i, ""), hit);
      add(String(entry.sourceFile).split("/").pop().replace(/\.json$/i, ""), hit);
    }

    if (includeAliases && Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) add(alias, hit);
    }
  }

  return map;
}

export function findEntity(entries, ref){
  const key = value => slugify(String(value ?? "").replace(/\.json$/i, ""));
  const requested = key(typeof ref === "object" ? ref?.id : ref);
  const name = key(typeof ref === "object" ? ref?.name : ref);
  if (!requested && !name) return null;
  return entries.find(entry => requested && key(entry.id) === requested)
    || entries.find(entry => requested && (
      key(entry.sourceFile) === requested
      || key(String(entry.sourceFile || "").split("/").pop()) === requested
      || (entry.aliases || []).some(alias => key(alias) === requested)))
    || entries.find(entry => name && (key(entry.name) === name
      || (entry.aliases || []).some(alias => key(alias) === name)))
    || null;
}

export function normalizeEntityRef(ref){
  if (!ref) return null;
  if (typeof ref === "string") {
    const value = ref.trim();
    return value ? { id: value, name: value } : null;
  }
  if (typeof ref !== "object") return null;

  const id = String(ref.id ?? "").trim();
  const name = String(ref.name ?? ref.label ?? ref.id ?? "").trim();
  if (!id && !name) return null;

  return { ...ref, id: id || slugify(name), name: name || id };
}

export function resolveEntityRef(ref, lookup){
  const normalized = normalizeEntityRef(ref);
  if (!normalized) return null;

  const originalText = typeof ref === "string"
    ? ref.trim()
    : String(ref?.name ?? ref?.label ?? ref?.id ?? "").trim();
  const hasExplicitName = !!originalText && originalText !== String(normalized.id ?? "").trim();

  for (const candidate of cleanedLookupVariants(refDisplayName(normalized))) {
    const hit = lookup?.get(slugify(candidate));
    if (hit) {
      return {
        ...normalized,
        id: hit.id,
        name: hasExplicitName ? normalized.name : (hit.name || normalized.name || hit.id)
      };
    }
  }

  if (normalized.id) {
    const hit = lookup?.get(slugify(normalized.id));
    if (hit) {
      return {
        ...normalized,
        id: hit.id,
        name: hasExplicitName ? normalized.name : (hit.name || normalized.name || hit.id)
      };
    }
  }

  return normalized;
}

export function entityHref(kind, id, { base = "./" } = {}){
  const cleanId = String(id ?? "").trim();
  if (!cleanId) return null;

  if (kind === "spell") return `${base}spell.html?id=${encodeURIComponent(cleanId)}`;
  if (kind === "monster") return `${base}monster.html?id=${encodeURIComponent(cleanId)}`;
  if (kind === "pc") return `${base}pc.html?id=${encodeURIComponent(cleanId)}`;
  if (kind === "npc") return `${base}npc.html?id=${encodeURIComponent(cleanId)}`;
  if (kind === "item") return `${base}item.html?id=${encodeURIComponent(cleanId)}`;
  if (kind === "table") return `${base}dice.html?table_file=${encodeURIComponent(cleanId)}`;
  if (kind === "class" || kind === "subclass" || kind === "background" || kind === "feat" || kind === "race") {
    return `${base}option.html?type=${encodeURIComponent(kind)}&id=${encodeURIComponent(cleanId)}`;
  }
  if (kind === "status") return `${base}index.html#content/rules/status-effects.md#${statusAnchorSlug(cleanId)}`;
  return null;
}

export function entityLinkHtml(kind, ref, { base = "./" } = {}){
  const normalized = normalizeEntityRef(ref);
  if (!normalized) return "";

  const label = escapeHtml(normalized.name || normalized.id).replaceAll("-", " ");
  const href = entityHref(kind, normalized.id, { base });
  return href ? `<a href="${href}" target="dnd-reference" rel="noopener">${label}</a>` : label;
}

export function normalizeSpellRef(x){
  if (!x) return null;
  if (typeof x === "string") return { id: x };
  if (typeof x === "object" && x.id) return { id: x.id, name: x.name };
  return null;
}

export function buildSpellIndex(spells){
  // returns Map<idLower, { id, name }>
  const map = new Map();
  for (const s of spells){
    const id = (s.id || "").trim() || ""; // prefer explicit id
    const name = s.name || id;
    if (id) map.set(id.toLowerCase(), { id, name });
    // also allow slug from name if no id
    if (!id && name) map.set(name.toLowerCase(), { id: name, name });
  }
  return map;
}

export function spellLinkHtml(ref, spellIndex){
  const r = normalizeSpellRef(ref);
  if (!r) return "";
  const key = (r.id || "").toLowerCase();
  const hit = spellIndex?.get(key);
  const label = escapeHtml(r.name || hit?.name || r.id);
  if (hit?.id) {
    return `<a href="./spell.html?id=${encodeURIComponent(hit.id)}">${label}</a>`;
  }
  // fallback: still link by id
  return `<a href="./spell.html?id=${encodeURIComponent(r.id)}">${label}</a>`;
}

// ----------------------------------------------------------------------------
// Rich text helpers (JSON and imported content are untrusted)
// ----------------------------------------------------------------------------

export function stripHtml(html){
  const s = String(html ?? "");
  return s
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<\/?[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const CONTENT_TAGS = new Set([
  "a", "abbr", "b", "blockquote", "br", "caption", "code", "col", "colgroup",
  "dd", "del", "div", "dl", "dt", "em", "h1", "h2", "h3", "h4", "h5", "h6",
  "hr", "i", "img", "li", "mark", "ol", "p", "pre", "s", "small", "span",
  "strong", "sub", "sup", "table", "tbody", "td", "tfoot", "th", "thead", "tr", "u", "ul"
]);
const DROP_CONTENT_TAGS = new Set([
  "applet", "audio", "base", "button", "canvas", "embed", "form", "frame", "frameset",
  "head", "iframe", "input", "link", "math", "meta", "noembed", "noframes", "noscript",
  "object", "option", "plaintext", "script", "select", "source", "style", "svg",
  "template", "textarea", "title", "track", "video", "xmp"
]);
const CONTENT_CLASSES = new Set(["table-scroll", "roll-table", "muted", "small", "mono"]);
const HTML_NAMESPACE = "http://www.w3.org/1999/xhtml";

export function safeContentUrl(url, { image = false } = {}){
  const value = String(url ?? "").trim();
  if (!value || /[\u0000-\u001f\u007f-\u009f]/.test(value)) return null;
  try {
    // A fixed HTTP base prevents the current page's base element from affecting policy.
    const protocol = new URL(value, "https://dnd.invalid/").protocol;
    return (protocol === "https:" || protocol === "http:" || (!image && protocol === "mailto:")) ? value : null;
  } catch { return null; }
}

/** Parse into inert template contents; reconstruct approved HTML instead of editing input.
 * Character references, malformed markup and unquoted attributes use the native HTML parser.
 * Never copy foreign namespaces, controls, inline CSS, identifiers or executable documents.
 */
export function sanitizeHtml(html, { document: parserDocument = globalThis.document } = {}){
  const source = String(html ?? "");
  if (!source) return "";
  // Non-browser consumers fail closed; there is no regex-based sanitization fallback.
  if (!parserDocument?.createElement) return escapeHtml(source);
  const input = parserDocument.createElement("template");
  const output = parserDocument.createElement("template");
  if (!input.content || !output.content) return escapeHtml(source);
  input.innerHTML = source;

  function copy(node, parent, depth = 0){
    if (depth > 128) return;
    if (node.nodeType === 3) {
      parent.appendChild(parserDocument.createTextNode(node.data));
      return;
    }
    if (node.nodeType !== 1 || node.namespaceURI !== HTML_NAMESPACE) return;
    const tag = node.localName;
    if (DROP_CONTENT_TAGS.has(tag)) return;
    if (!CONTENT_TAGS.has(tag)) {
      for (const child of node.childNodes) copy(child, parent, depth + 1);
      return;
    }
    const clean = parserDocument.createElement(tag);
    for (const { name, value } of node.attributes) {
      if (name === "title" || (name === "alt" && tag === "img")) clean.setAttribute(name, value);
      else if (name === "dir" && /^(ltr|rtl|auto)$/i.test(value)) clean.setAttribute(name, value);
      else if (name === "lang" && /^[a-z0-9-]{1,35}$/i.test(value)) clean.setAttribute(name, value);
      else if (name === "class") {
        const classes = value.split(/\s+/).filter(token => CONTENT_CLASSES.has(token));
        if (classes.length) clean.setAttribute(name, classes.join(" "));
      } else if ((name === "href" && tag === "a") || (name === "src" && tag === "img")) {
        const url = safeContentUrl(value, { image: tag === "img" });
        if (url) clean.setAttribute(name, url);
      } else if (name === "target" && tag === "a" && /^(?:_blank|_self|dnd-reference|dnd-dice)$/.test(value)) {
        clean.setAttribute(name, value);
      } else if (["td", "th"].includes(tag) && ["colspan", "rowspan"].includes(name) && /^[1-9]\d{0,2}$/.test(value)) {
        clean.setAttribute(name, value);
      } else if (tag === "th" && name === "scope" && /^(row|col|rowgroup|colgroup)$/.test(value)) {
        clean.setAttribute(name, value);
      } else if (tag === "col" && name === "span" && /^[1-9]\d{0,2}$/.test(value)) {
        clean.setAttribute(name, value);
      } else if (tag === "img" && ["width", "height"].includes(name) && /^[1-9]\d{0,3}$/.test(value)) {
        clean.setAttribute(name, value);
      } else if ((tag === "ol" && name === "start") || (tag === "li" && name === "value")) {
        if (/^-?\d{1,6}$/.test(value)) clean.setAttribute(name, value);
      }
    }
    if (tag === "a" && clean.hasAttribute("target")) clean.setAttribute("rel", "noopener noreferrer");
    if (tag === "img") {
      if (!clean.hasAttribute("src")) return;
      clean.setAttribute("loading", "lazy");
      clean.setAttribute("decoding", "async");
    }
    for (const child of node.childNodes) copy(child, clean, depth + 1);
    parent.appendChild(clean);
  }
  for (const node of input.content.childNodes) copy(node, output.content);
  return output.innerHTML;
}

// ----------------------------------------------------------------------------
// Normalizers (support multiple JSON schemas)
// ----------------------------------------------------------------------------

// Codex presentation helpers share the same sanitized rich-text policy as rules.
const CODEX_GLYPHS = {
  book: '<path d="M22 30q20-9 38 2v48q-18-11-38-2zm76 0q-20-9-38 2v48q18-11 38-2zM60 32v48M29 40l22-1m-22 11 22-1m18-9 22-1m-22 11 22-1"/>',
  shield: '<path d="M60 20 90 32v25c0 19-15 31-30 40-15-9-30-21-30-40V32zM60 34v44M43 54h34"/>',
  flame: '<path d="M65 19c4 26 29 30 24 55-3 15-13 24-29 24S30 87 30 72c0-17 16-28 18-41 4 9 5 17 3 24 16-9 18-21 14-36zM61 59c1 14 17 17 11 31-2 5-7 8-13 6-14-5-10-18 2-37z"/>',
  eye: '<path d="M18 60q42-47 84 0-42 47-84 0z"/><circle cx="60" cy="60" r="16"/><circle cx="60" cy="60" r="5"/><path d="M60 20v10m0 60v10M29 27l7 9m48 48 7 9M91 27l-7 9m-48 48-7 9"/>',
  star: '<path d="m60 19 9 28 30 13-30 10-9 31-11-31-29-10 29-13zM28 25l6 7m52 57 6 7M92 25l-6 7m-52 57-6 7"/><circle cx="60" cy="60" r="7"/>',
  moon: '<path d="M75 23a39 39 0 1 0 20 60A36 36 0 0 1 75 23zM82 38v16m-8-8h16M98 59v10m-5-5h10"/>',
  skull: '<path d="M35 69c-19-36 9-49 25-49s44 13 25 49l-6 8v19H41V77zM49 80v16m11-16v16m11-16v16m-15-24 4-7 4 7"/><circle cx="45" cy="55" r="8"/><circle cx="75" cy="55" r="8"/>',
  spiral: '<path d="M88 79C53 112 13 67 37 36c23-26 61-3 46 24-11 20-36 8-28-7 6-8 16 0 11 5M27 86l-8 13m73-72 9-9M47 16l-3-8m64 43 7-2"/>',
  wand: '<path d="m29 93 51-52 9 9-52 51zM81 23v-9m20 29h10M95 27l8-8M60 29l-7-7M95 66l8 7"/><path d="m81 31 4 10 11 4-11 4-4 11-4-11-11-4 11-4z"/>',
  sword: '<path d="m83 17 6 28-39 39-14-14zM29 64l27 27M38 81 21 98m-4-4 9 9M49 68l28-28"/>',
  armor: '<path d="m43 23 17 8 17-8 19 20-15 12v38H39V55L24 43zM43 23v24l17 13 17-13V23M60 60v33M39 77h42"/>',
  potion: '<path d="M47 20h26v12H47zm5 12v18c-27 19-30 48 8 48s35-29 8-48V32M38 76h44"/><circle cx="51" cy="66" r="3"/><circle cx="69" cy="84" r="3"/>',
  ring: '<circle cx="60" cy="70" r="28"/><circle cx="60" cy="70" r="19"/><path d="m43 27 8-10h18l8 10-17 19zM43 27h34M51 17l9 29 9-29"/>',
  chest: '<path d="M25 56V43q0-17 18-17h34q18 0 18 17v13zM25 56h70v40H25zM38 28v28m44-28v28M53 51h14v17H53zM32 80h15m26 0h15"/>',
  beast: '<path d="m31 52-8-25 24 10q13-5 26 0l24-10-8 25v21L60 98 31 73zM42 58l10 5m26-5-10 5M52 78l8 5 8-5M60 83v9"/>',
  dragon: '<path d="m24 88 12-23-9-28 22 10 13-23 7 17 19-9-6 22 17 8-17 14-20-2-5 21-14-7zM61 57l14 1M38 68l15-4M24 88l24 2M67 41l-5 12"/>'
};

export function codexGlyph(kind = "book"){
  return `<svg viewBox="0 0 120 120" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="60" cy="60" r="54" opacity=".22"/><circle cx="60" cy="60" r="48" stroke-dasharray="1 8" opacity=".45"/>${CODEX_GLYPHS[kind] || CODEX_GLYPHS.book}</svg>`;
}

const CODEX_CREATURE_ART = {
  "aarakocra": "assets/icons/monsters/aarakocra fighter.png",
  "aboleth": "assets/icons/monsters/Aboleth.png",
  "archer": "assets/icons/monsters/archer.png",
  "beholder": "assets/icons/monsters/beholder.png",
  "blink-dog": "assets/icons/monsters/blink dog.png",
  "centaur-scout": "assets/icons/monsters/centaur scout.png",
  "cerberus": "assets/icons/monsters/cerberus.png",
  "cultist": "assets/icons/monsters/cultist.png",
  "demilich": "assets/icons/monsters/demilich.png",
  "devourer": "assets/icons/monsters/devourer.png",
  "displacer-beast": "assets/icons/monsters/displacer beast.png",
  "frog": "assets/icons/monsters/frog.png",
  "gargoyle": "assets/icons/monsters/Gargoyle.png",
  "ghost": "assets/icons/monsters/ghost.png",
  "ghoul": "assets/icons/monsters/ghoul.png",
  "gnoll-hunter": "assets/icons/monsters/gnoll hunter.png",
  "green-hag": "assets/icons/monsters/green hag.png",
  "kraken": "assets/icons/monsters/kraken.png",
  "lion": "assets/icons/monsters/lion.png",
  "night-hag": "assets/icons/monsters/night hag.png",
  "ninja": "assets/icons/monsters/ninja.png",
  "octopus": "assets/icons/monsters/octopus.png",
  "orc-berserker": "assets/icons/monsters/orc berserker.png",
  "owlbear": "assets/icons/monsters/owlbear.png",
  "rat": "assets/icons/monsters/rat.png",
  "sahuagin": "assets/icons/monsters/Sahuagin.png",
  "scorpion": "assets/icons/monsters/scorpion.png",
  "sea-hag": "assets/icons/monsters/Sea hag.png",
  "shrieker": "assets/icons/monsters/shrieker.png",
  "skeleton-knight": "assets/icons/monsters/skeleton knight.png",
  "tortle": "assets/icons/monsters/tortle.png",
  "tortle-druid": "assets/icons/monsters/tortle druid.png",
  "treant": "assets/icons/monsters/treant.png",
  "warlord": "assets/icons/monsters/warlord.png"
};

export function renderEntityArtwork(entry, kind, { detail = false, base = "../../" } = {}){
  const school = slugify(entry?.school || "");
  const schoolGlyphs = { bannmagie:"shield", beschworung:"spiral", erkenntnismagie:"eye", verzauberung:"moon", hervorrufung:"flame", illusion:"moon", nekromantie:"skull", verwandlung:"star", abjuration:"shield", conjuration:"spiral", divination:"eye", enchantment:"moon", evocation:"flame", necromancy:"skull", transmutation:"star" };
  const category = `${entry?.item_category || ""} ${entry?.name || ""}`.toLowerCase();
  let glyph = kind === "spell" ? schoolGlyphs[school] || "wand" : kind === "monster" ? "beast" : "chest";
  if (kind === "item") {
    if (/waffe|weapon|schwert|axt|bogen/.test(category)) glyph = "sword";
    else if (/armor|rüstung|schild/.test(category)) glyph = "armor";
    else if (/potion|trank|gift|öl/.test(category)) glyph = "potion";
    else if (String(entry?.item_category || "").toLowerCase() === "ring" || /ring|amulet|kette/.test(String(entry?.name || "").toLowerCase())) glyph = "ring";
    else if (/wand|staff|stab|zepter/.test(category)) glyph = "wand";
  }
  if (kind === "monster" && /dragon|drache/.test(`${entry?.type?.type} ${entry?.name}`.toLowerCase())) glyph = "dragon";
  let imagePath = safeContentUrl(entry?.image || entry?.portrait || entry?.icon, { image:true });
  if (!imagePath && kind === "monster") {
    const keys = [entry?.id, entry?.sourceFile?.split("/").at(-1)?.replace(/\.json$/, ""), entry?.name].filter(Boolean).map(slugify);
    const art = keys.map(key => CODEX_CREATURE_ART[key]).find(Boolean);
    if (art) imagePath = base + art;
  }
  const label = kind === "spell" ? entry?.school || "Arkane Künste" : kind === "item" ? "Schatzkammer" : "Bestiarium";
  return `<div class="record-art art-${escapeHtml(kind)}${detail ? " detail-art" : ""}">${imagePath ? `<img src="${escapeHtml(imagePath)}" alt="${escapeHtml(entry?.name || label)}" loading="lazy" decoding="async"/>` : codexGlyph(glyph)}<small>${escapeHtml(label)}</small></div>`;
}

const CODEX_FIELD_LABELS = {
  id:"Kennung", name:"Name", type:"Typ", text:"Beschreibung", value:"Wert", amount:"Betrag", currency:"Währung", unit:"Einheit",
  source:"Quelle", source_url:"Quellenlink", source_page:"Quellenseite", rules_version:"Regelversion", original_name:"Originalname", aliases:"Weitere Namen", tags:"Schlagwörter",
  school:"Magieschule", level:"Zaubergrad", casting_time:"Wirkzeit", range:"Reichweite", components:"Komponenten", duration:"Dauer", concentration:"Konzentration", ritual:"Ritual", classes:"Klassen",
  requires_attunement:"Einstimmung erforderlich", attunement_text:"Einstimmung", consumable:"Verbrauchbar", equippable:"Ausrüstbar", equip_slot:"Ausrüstungsplatz", stackable:"Stapelbar", item_category:"Gegenstandsart", rarity:"Seltenheit", price:"Preis", weight:"Gewicht",
  weapon:"Waffeneigenschaften", armor:"Rüstungseigenschaften", charges:"Ladungen", uses:"Nutzungen", max:"Maximum", recharge:"Wiederaufladung", modifiers:"Modifikatoren", effects:"Effekte", use_cost:"Nutzungskosten", vendors:"Händler",
  granted_action_ids:"Gewährte Aktionen", granted_spell_ids:"Gewährte Zauber", contained_item_ids:"Enthaltene Gegenstände", damage:"Schaden", damage_type:"Schadensart", properties:"Eigenschaften", mastery:"Waffenmeisterschaft",
  size:"Größe", alignment:"Gesinnung", ac:"Rüstungsklasse", ac_note:"Rüstungshinweis", hp:"Trefferpunkte", average:"Durchschnitt", formula:"Würfelformel", speed:"Bewegung", speeds:"Bewegung", walk:"Laufen", fly:"Fliegen", swim:"Schwimmen", climb:"Klettern", burrow:"Graben", hover:"Schweben",
  abilities:"Attribute", str:"Stärke", dex:"Geschicklichkeit", con:"Konstitution", int:"Intelligenz", wis:"Weisheit", cha:"Charisma", challenge:"Herausforderung", cr:"Herausforderungsgrad", xp:"Erfahrungspunkte", proficiency_bonus:"Übungsbonus",
  actions:"Aktionen", bonus_actions:"Bonusaktionen", reactions:"Reaktionen", traits:"Eigenschaften", legendary_actions:"Legendäre Aktionen", legendary_actions_intro:"Legendäre Aktionen – Regeln", legendary_actions_per_round:"Legendäre Aktionen pro Runde", lair_actions:"Hortaktionen", regional_effects:"Regionale Effekte", mythic_actions:"Mythische Aktionen", legendary_description:"Legendäre Beschreibung", cost:"Kosten",
  saving_throws:"Rettungswürfe", skills:"Fertigkeiten", senses:"Sinne", languages:"Sprachen", spellcasting:"Zauberwirken", spells:"Zauber", inventory:"Inventar", background:"Hintergrund", personality:"Persönlichkeit", notes:"Notizen", public_text:"Öffentliches Wissen",
  damage_resistances:"Schadensresistenzen", damage_immunities:"Schadensimmunitäten", damage_vulnerabilities:"Schadensanfälligkeiten", condition_immunities:"Zustandsimmunitäten", darkvision:"Dunkelsicht", blindsight:"Blindsicht", truesight:"Wahrsicht", passive_perception:"Passive Wahrnehmung",
  description:"Beschreibung", summary:"Überblick", entries:"Regeldetails", prerequisites:"Voraussetzungen", choice_sets:"Auswahlmöglichkeiten", license:"Lizenz", translation_note:"Übersetzungshinweis", levels:"Klassenstufen", starting_equipment:"Startausrüstung", ability_scores:"Attributswerte", ability_score_choices:"Attributsauswahl", skill_proficiencies:"Fertigkeiten", tool_proficiencies:"Werkzeuge", language_choices:"Sprachauswahl", spellcasting_overrides:"Zauberregeln", multiclass_requirements:"Mehrklassen-Voraussetzungen",
  stat_block_name:"Wertekasten", habitat:"Lebensraum", treasure:"Schätze", gear:"Ausrüstung", source_page_number:"Quellenseite", speed_note:"Hinweis zur Bewegungsrate",
  rolls:"Würfe", healing:"Heilung", dice:"Würfel", timing:"Zeitpunkt", on_success:"Bei Erfolg", alternative:"Alternative", ability:"Attribut", skill:"Fertigkeit", dc:"Schwierigkeitsgrad", kind:"Art", label:"Bezeichnung", attack_type:"Angriffsart", bonus:"Bonus", targets:"Ziele", type_choices:"Arten zur Auswahl",
  hands_required:"Benötigte Hände", damage_dice:"Schadenswürfel", versatile_damage_dice:"Vielseitiger Schadenswürfel", regional_effects_intro:"Regionale Effekte", lair_actions_intro:"Hortaktionen"
};

const INTERNAL_RECORD_FIELDS = new Set(["sourceFile", "aliases", "public_aliases", "original_name", "original_text", "rules_language", "resource_key", "inferred_from_text", "inferred_tags", "inferred_equipment"]);
const ITEM_KINDS = {
  "wondrous-item":"Wundersamer Gegenstand", "adventuring-gear":"Abenteuerausrüstung", weapon:"Waffe", armor:"Rüstung",
  wand:"Zauberstab", potion:"Trank", ammunition:"Munition", scroll:"Schriftrolle", ring:"Ring", staff:"Magischer Stab", rod:"Zepter",
  item:"Gegenstand", instrument:"Instrument", clothing:"Kleidung", container:"Behälter", tool:"Werkzeug", jewelry:"Schmuck",
  "spellcasting-focus":"Zauberfokus", "equipment-modification":"Ausrüstungsverbesserung", "mount-gear":"Reitzubehör", "holy-symbol":"Heiliges Symbol",
  modification:"Verbesserung", service:"Dienstleistung", pack:"Ausrüstungspaket", camping:"Lagerausrüstung", "magic-item":"Magischer Gegenstand"
};
const RARITY_LABELS = { mundane:"Alltäglich", common:"Gewöhnlich", uncommon:"Ungewöhnlich", rare:"Selten", "very-rare":"Sehr selten", legendary:"Legendär", varies:"Variiert", artifact:"Artefakt" };
const MASTERY_LABELS = { cleave:"Spalten", graze:"Streifen", nick:"Einkerben", push:"Stoßen", sap:"Auslaugen", slow:"Verlangsamen", topple:"Umstoßen", vex:"Plagen" };
const CLASS_LABELS = {
  artificer:"Artifizient", barbarian:"Barbar", bard:"Barde", cleric:"Kleriker", druid:"Druide", fighter:"Kämpfer",
  monk:"Mönch", paladin:"Paladin", ranger:"Waldläufer", rogue:"Schurke", sorcerer:"Zauberer", warlock:"Hexenmeister", wizard:"Magier"
};

export function characterClassLabel(value) {
  return CLASS_LABELS[slugify(value)] ?? value;
}
const RULE_TERMS = {
  magic:"Magie", equippable:"Ausrüstbar", adventuring:"Abenteuer", consumable:"Verbrauchbar", consumed:"Verbrauchbar",
  utility:"Nützlich", combat:"Kampf", attunement:"Einstimmung", action:"Aktion", defense:"Verteidigung", loads:"Ladungen",
  bonuses:"Boni", liquid:"Flüssig", travel:"Reise", light:"Licht", movement:"Bewegung", damage:"Schaden", healing:"Heilung",
  melee:"Nahkampf", ranged:"Fernkampf", both:"Nah- und Fernkampf", concentration:"Konzentration", "saving-throw":"Rettungswurf",
  "attack-roll":"Angriffswurf", attack:"Angriff", save:"Rettungswurf", check:"Attributswurf", spell:"Zauber", other:"Sonstiger",
  cantrip:"Zaubertrick", "leveled-spell":"Zauber mit Grad", scaling:"Skalierung", area:"Wirkungsbereich", condition:"Zustand",
  "bonus-action":"Bonusaktion", reaction:"Reaktion", "on-hit":"Bei einem Treffer", "on-miss":"Bei einem Fehlschlag",
  "failed-save":"Rettungswurf misslungen", "successful-save":"Rettungswurf gelungen", half:"Halber Schaden",
  "two-handed":"Zweihändig", finesse:"Finesse", heavy:"Schwer", loading:"Laden", thrown:"Wurfwaffe", versatile:"Vielseitig",
  reach:"Reichweite", special:"Speziell", armor:"Rüstung", shield:"Schild", hand:"Hand", hands:"Hände",
  head:"Kopf", eyes:"Augen", neck:"Hals", chest:"Brust", cloak:"Umhang", wrists:"Handgelenke", feet:"Füße", waist:"Taille", back:"Rücken", body:"Körper",
  ally:"Verbündeter", antagonist:"Gegenspieler", merchant:"Händler", "supporting-character":"Nebenfigur", creature:"Kreatur",
  feat:"Talent", subclass:"Unterklasse", class:"Klasse", species:"Spezies", race:"Spezies", background:"Hintergrund"
};

export function ruleTermLabel(value) {
  const key = slugify(value);
  const save = key.match(/^save-(str|dex|con|int|wis|cha)$/);
  if (save) return `${CODEX_FIELD_LABELS[save[1]]}-Rettungswurf`;
  const damage = key.match(/^damage-(.+)$/);
  if (damage && DAMAGE_LABELS[damage[1]]) return `Schaden · ${DAMAGE_LABELS[damage[1]]}`;
  const slot = key.match(/^slot-(.+)$/);
  if (slot && RULE_TERMS[slot[1]]) return `Ausrüstungsplatz · ${RULE_TERMS[slot[1]]}`;
  return RULE_TERMS[key] ?? ITEM_KINDS[key] ?? DAMAGE_LABELS[key] ?? value;
}

export function rulesSourceLabel(value) {
  if (typeof value !== "string") return "Hausregeln";
  return value
    .replace(/\bPlayer['’]s Handbook\b/gi, "Spielerhandbuch")
    .replace(/\bDungeon Master['’]s Guide\b/gi, "Spielleiterhandbuch")
    .replace(/\bMonster Manual\b/gi, "Monsterhandbuch")
    .replace(/^Homebrew$/i, "Hausregeln");
}

const localizedFieldValues = {
  rarity: value => RARITY_LABELS[slugify(value)] ?? value,
  classes: characterClassLabel, item_category: ruleTermLabel, timing: ruleTermLabel, kind: ruleTermLabel, type: ruleTermLabel, range: ruleTermLabel, attack_type: ruleTermLabel, on_success: ruleTermLabel,
  tags: ruleTermLabel, properties: value => slugify(value) === "light" ? "Leicht" : ruleTermLabel(value), equip_slot: ruleTermLabel, damage_type: damageTypeLabel, type_choices: damageTypeLabel,
  source: rulesSourceLabel, mastery: value => MASTERY_LABELS[slugify(value)] ?? value,
  skill: skillLabel, ability: value => CODEX_FIELD_LABELS[rollAbility(value)] ?? value
};

export function renderRecordValue(value, { lookups = {}, key = "" } = {}){
  if (value == null || value === "") return '<span class="muted">—</span>';
  if (typeof value === "boolean") return value ? "Ja" : "Nein";
  if (Array.isArray(value)) {
    if (!value.length) return '<span class="muted">—</span>';
    const refKind = key === "granted_spell_ids" ? "spell" : key === "contained_item_ids" ? "item" : "";
    const tokens = ["tags","aliases","classes","languages","vendors","properties","primary_abilities"].includes(key) && value.every(entry => typeof entry === "string" && !entry.includes("\n"));
    return `<ul class="record-list${tokens ? " record-tokens" : ""}">${value.map(entry => `<li>${refKind && typeof entry === "string" ? renderRichText(`[[${refKind}:${entry}]]`, { lookups, inlineOnly:true }) : renderRecordValue(entry, { lookups, key })}</li>`).join("")}</ul>`;
  }
  if (typeof value === "object") return renderRecordFields(value, { lookups });
  if (/_url$/.test(key)) {
    const href = safeContentUrl(String(value));
    if (href) return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(value)}</a>`;
  }
  return renderRichText(String(localizedFieldValues[key]?.(value) ?? value), { lookups });
}

export function renderRecordFields(record, { omit = [], lookups = {}, includeEmpty = true } = {}){
  const meaningful = value => value != null && value !== "" && (Array.isArray(value) ? value.some(meaningful) : typeof value === "object" ? Object.values(value).some(meaningful) : true);
  const fields = Object.entries(record || {}).filter(([key,value]) => !omit.includes(key) && !INTERNAL_RECORD_FIELDS.has(key) && (includeEmpty || meaningful(value)));
  return `<dl class="record-fields">${fields.map(([key,value]) => `<div class="record-field"><dt>${escapeHtml(CODEX_FIELD_LABELS[key] || key.replaceAll("_", " ").replaceAll("-", " "))}</dt><dd>${renderRecordValue(value, { lookups, key })}</dd></div>`).join("")}</dl>`;
}

export function renderCompleteRecord(record, { lookups = {} } = {}){
  return `<details class="record-details"><summary>Vollständiger Eintrag</summary>${renderRecordFields(record, { lookups })}</details>`;
}

export function itemKindLabel(entry){
  const type = String(entry.type || "").trim();
  const category = String(entry.item_category || "").trim();
  const translated = value => ITEM_KINDS[slugify(value)] || value;
  if (!type || type.toLowerCase() === "item") return translated(category) || "Gegenstand";
  if (!category || category.toLowerCase() === type.toLowerCase()) return translated(type);
  return `${translated(type)} · ${translated(category)}`;
}

export function setupCatalog({ grid, filters, total, label, description, onChange }){
  const content = grid.closest(".content");
  const intro = document.createElement("div");
  intro.className = "collection-intro";
  intro.innerHTML = `<div><span class="section-eyebrow">Die Sammlungen des Abenteuerkodex</span><h1>${escapeHtml(label)}</h1><p>${escapeHtml(description)}</p></div><span class="collection-mark" aria-hidden="true">✧</span>`;
  if (!content.querySelector(".collection-intro")) content.prepend(intro);
  const panel = filters[0]?.parentElement;
  if (panel) panel.classList.add("filter-panel");
  for (const filter of filters) {
    const label = document.createElement("label");
    label.className = "filter-label";
    label.htmlFor = filter.id;
    const text = document.createElement("span");
    text.textContent = ({ level:"Zaubergrad", class:"Klasse", type:"Typ", rarity:"Seltenheit", vendor:"Händler", cr:"Herausforderungsgrad", size:"Größe" })[filter.id] || filter.getAttribute("aria-label") || "Filter";
    filter.before(label);
    label.append(text, filter);
    if (filter.hidden) label.hidden = true;
  }
  const toolbar = document.createElement("div");
  toolbar.className = "catalog-toolbar";
  toolbar.innerHTML = '<p class="result-count" role="status" aria-live="polite"></p><div class="catalog-actions"><select class="select" aria-label="Sortierung"><option value="name">Name A–Z</option><option value="reverse">Name Z–A</option></select><button type="button" class="select" data-compact aria-pressed="false">Kompaktansicht</button><button type="button" class="select" data-reset>Filter zurücksetzen</button></div>';
  grid.before(toolbar);
  const sort = toolbar.querySelector("select");
  sort.addEventListener("change", onChange);
  toolbar.querySelector("[data-compact]").addEventListener("click", event => {
    const compact = grid.classList.toggle("catalog-compact");
    event.currentTarget.setAttribute("aria-pressed", String(compact));
    event.currentTarget.textContent = compact ? "Detailansicht" : "Kompaktansicht";
  });
  toolbar.querySelector("[data-reset]").addEventListener("click", () => {
    filters.forEach(filter => { filter.value = ""; });
    const search = document.getElementById("q");
    if (search) search.value = "";
    sort.value = "name";
    onChange();
  });
  return {
    prepare(entries) {
      toolbar.querySelector(".result-count").textContent = `${entries.length.toLocaleString("de-DE")} von ${total.toLocaleString("de-DE")} Einträgen`;
      return [...entries].sort((a,b) => String(a.name).localeCompare(String(b.name), "de", { numeric:true }) * (sort.value === "reverse" ? -1 : 1));
    }
  };
}

export function normalizeSpell(raw){
  if (!raw || typeof raw !== "object") return raw;
  raw = deepRepair(raw);

  const d = (raw.description && typeof raw.description === "object") ? raw.description : null;

  const html = raw.html ?? raw.description_html ?? d?.html ?? (typeof raw.description === "string" ? raw.description : "");
  const text =
    raw.text ??
    d?.text ??
    d?.["text-full"] ??
    (html ? stripHtml(html) : "");

  const level = raw.level != null ? Number(raw.level) : 0;
  const cleanHtml = sanitizeHtml(html);

  return {
    ...raw,
    level: Number.isFinite(level) ? level : 0,
    casting_time: raw.casting_time ?? raw.time ?? raw.castingTime ?? raw.cast ?? "",
    text,
    html: cleanHtml,
    description_html: cleanHtml
  };
}

export function normalizeItem(raw){
  if (!raw || typeof raw !== "object") return raw;
  raw = deepRepair(raw);

  const d = (raw.description && typeof raw.description === "object") ? raw.description : null;
  const html = raw.html ?? raw.description_html ?? d?.html ?? (typeof raw.description === "string" ? raw.description : "");
  const text =
    raw.text ??
    d?.text ??
    d?.["text-full"] ??
    (html ? stripHtml(html) : "");

  const attText = (typeof raw.attunement === "string" ? raw.attunement : (raw.attunement_text ?? ""));
  const attBool = (typeof raw.attunement === "boolean") ? raw.attunement : !!String(attText ?? "").trim();
  const cleanHtml = sanitizeHtml(html);

  return {
    ...raw,
    text,
    html: cleanHtml,
    description_html: cleanHtml,
    attunement_text: attText,
    attunement: attBool,
    rarity: RARITY_LABELS[slugify(raw.rarity)] ?? raw.rarity,
    price: formatPrice(raw.price),
    weight: formatWeight(raw.weight),
    weight_value: weightValue(raw.weight),
    vendors: normalizeVendors(raw.vendors ?? raw.vendor)
  };
}

function normalizeMonsterSize(size){
  return mapValue(repairText(size ?? "").trim(), {
    tiny: "Winzig",
    winzig: "Winzig",
    small: "Klein",
    klein: "Klein",
    medium: "Mittel",
    mittel: "Mittel",
    "mittelgroß": "Mittel",
    mittelgross: "Mittel",
    large: "Groß",
    "groß": "Groß",
    gross: "Groß",
    huge: "Riesig",
    riesig: "Riesig",
    gargantuan: "Gigantisch",
    gigantisch: "Gigantisch"
  });
}

export function monsterSizeLabels(monster){
  const options = monster?.size_options;
  const sizes = Array.isArray(options) && options.length ? options : [monster?.size];
  return [...new Set(sizes.map(normalizeMonsterSize).filter(Boolean))];
}

function normalizeMonsterType(type){
  return mapValue(repairText(type ?? "").trim(), {
    aberration: "Aberration",
    tier: "Tier",
    beast: "Tier",
    himmelswesen: "Himmelswesen",
    celestial: "Himmelswesen",
    konstrukt: "Konstrukt",
    construct: "Konstrukt",
    drache: "Drache",
    dragon: "Drache",
    elementar: "Elementar",
    elemental: "Elementar",
    fee: "Feenwesen",
    fey: "Feenwesen",
    feenwesen: "Feenwesen",
    unhold: "Unhold",
    fiend: "Unhold",
    teufel: "Unhold",
    riese: "Riese",
    giant: "Riese",
    humanoid: "Humanoid",
    "monstrosität": "Monstrosität",
    monstrosity: "Monstrosität",
    schlick: "Schleim",
    ooze: "Schleim",
    swarm: "Schwarm",
    schwarm: "Schwarm",
    pflanze: "Pflanze",
    plant: "Pflanze",
    untoter: "Untot",
    untot: "Untot",
    undead: "Untot"
  });
}

function normalizeMonsterChallenge(challenge){
  const fields = challenge && typeof challenge === "object" ? challenge : {};
  const cr = repairText(String(fields.cr ?? (typeof challenge === "object" ? "" : challenge) ?? "")).trim();
  return { ...fields, cr: /^[-–—]+$/.test(cr) ? "—" : cr };
}

function normalizeMonsterAlignment(al){
  const value = typeof al === "string" ? al.replaceAll("-", " ") : al;
  return mapValue(value, {
    "lawful good": "rechtschaffen gut",
    "gesetzestreu gut": "rechtschaffen gut",
    "gesetztreu gut": "rechtschaffen gut",
    "neutral good": "neutral gut",
    "chaotic good": "chaotisch gut",
    "lawful neutral": "rechtschaffen neutral",
    "gesetzestreu neutral": "rechtschaffen neutral",
    "gesetztreu neutral": "rechtschaffen neutral",
    neutral: "neutral",
    "chaotic neutral": "chaotisch neutral",
    "lawful evil": "rechtschaffen böse",
    "gesetzestreu böse": "rechtschaffen böse",
    "gesetztreu böse": "rechtschaffen böse",
    "neutral evil": "neutral böse",
    "chaotic evil": "chaotisch böse",
    unaligned: "gesinnungslos",
    gesinnungslos: "gesinnungslos"
  });
}

function proficiencyBonusFromCR(cr){
  const n = Number(cr);
  if (!Number.isFinite(n)) return null;
  if (n <= 4) return 2;
  if (n <= 8) return 3;
  if (n <= 12) return 4;
  if (n <= 16) return 5;
  if (n <= 20) return 6;
  if (n <= 24) return 7;
  if (n <= 28) return 8;
  return 9; // 29-30
}

// SRD DE uses meters; 1.5 m ≈ 5 ft in 5e conversions
function metersToFeetRounded(meters){
  const ft = (meters * 10) / 3;
  return Math.round(ft / 5) * 5;
}

function parseDistanceToFeet(x){
  if (x == null) return null;
  if (typeof x === "number") return x;
  const s = String(x).trim().toLowerCase();
  const m = s.match(/([\d.,]+)\s*m\b/);
  if (m){
    const meters = parseFloat(m[1].replace(",", "."));
    return Number.isFinite(meters) ? metersToFeetRounded(meters) : null;
  }
  const f = s.match(/([\d.,]+)\s*ft\b/);
  if (f){
    const ft = parseFloat(f[1].replace(",", "."));
    return Number.isFinite(ft) ? ft : null;
  }
  const num = parseFloat(s.replace(",", "."));
  return Number.isFinite(num) ? num : null;
}

function parseAbilitiesFromAttributesArray(arr){
  const ab = {};
  if (!Array.isArray(arr)) return ab;
  for (const it of arr){
    const k = String(it?.class ?? "").trim().toLowerCase();
    const v = Number(it?.value);
    if (!["str","dex","con","int","wis","cha"].includes(k)) continue;
    if (!Number.isFinite(v)) continue;
    ab[k] = v;
  }
  return ab;
}

export const creatureActionGroups = ["traits", "actions", "bonus_actions", "reactions", "legendary_actions", "lair_actions", "mythic_actions"];

function creatureActionFields(record) {
  const fields = {};
  for (const key of creatureActionGroups) {
    const list = record[key] ?? record[key.replaceAll("_", "-")];
    if (Array.isArray(list)) {
      fields[key] = list.map(entry => entry && typeof entry === "object"
        ? { ...entry, text: entry.text ?? entry.value ?? entry.type ?? "" }
        : entry);
    }
  }
  return fields;
}

export function normalizeMonster(raw){
  if (!raw || typeof raw !== "object") return raw;
  raw = deepRepair(raw);
  const rawType = raw.type_data ?? raw.type;
  const id = raw.id || raw.slug || raw.sourceFile?.split("/").at(-1)?.replace(/\.json$/i, "");

  // If it already looks like the site schema, keep it.
  if (raw.abilities && raw.hp && raw.speed && raw.ac != null) {
    return {
      ...raw,
      ...(id ? { id } : {}),
      ...creatureActionFields(raw),
      size: normalizeMonsterSize(raw.size),
      type: rawType && typeof rawType === "object"
        ? { ...rawType, type: normalizeMonsterType(rawType.type) }
        : { type: normalizeMonsterType(rawType), tags: [] },
      alignment: normalizeMonsterAlignment(raw.alignment),
      challenge: normalizeMonsterChallenge(raw.challenge ?? raw.challenge_rating),
      xp: raw.xp ?? raw.challenge?.xp ?? ""
    };
  }

  const acObj = raw["armor-class"];
  const ac = (acObj && typeof acObj === "object") ? String(acObj.value ?? "") : String(raw.ac ?? "");
  const ac_note = (acObj && typeof acObj === "object") ? String(acObj.info ?? "").replace(/^\(|\)$/g,"").trim() : String(raw.ac_note ?? "");

  const hpObj = raw["hit-points"];
  const hp = {
    average: (hpObj && typeof hpObj === "object") ? String(hpObj.value ?? "") : String(raw.hp?.average ?? raw.hp ?? ""),
    formula: (hpObj && typeof hpObj === "object") ? String(hpObj.formula ?? "") : String(raw.hp?.formula ?? "")
  };

  const sp = raw.speeds ?? raw.speed ?? {};
  const speed = {};
  if (sp && typeof sp === "object"){
    if (sp.walk != null) speed.walk = parseDistanceToFeet(sp.walk) ?? sp.walk;
    if (sp.fly != null) speed.fly = parseDistanceToFeet(sp.fly) ?? sp.fly;
    if (sp.swim != null) speed.swim = parseDistanceToFeet(sp.swim) ?? sp.swim;
    if (sp.climb != null) speed.climb = parseDistanceToFeet(sp.climb) ?? sp.climb;
    if (sp.burrow != null) speed.burrow = parseDistanceToFeet(sp.burrow) ?? sp.burrow;
  }

  const abilities = parseAbilitiesFromAttributesArray(raw.attributes);

  const size = normalizeMonsterSize(raw.size);
  const type = rawType && typeof rawType === "object"
    ? { ...rawType, type: normalizeMonsterType(rawType.type) }
    : { type: normalizeMonsterType(rawType ?? raw.creature_type), tags: [] };
  const alignment = normalizeMonsterAlignment(raw.alignment);

  const saving_throws = Array.isArray(raw["saving-throws"]) ? raw["saving-throws"].join(", ") : (raw.saving_throws ?? "");
  const skills = Array.isArray(raw.skills) ? raw.skills.join(", ") : (raw.skills ?? "");

  const damage_immunities =
    raw.damage_immunities ??
    raw["damage-immunities"] ??
    raw["damage-immunitys"] ??
    [];

  const senses = Array.isArray(raw.senses) ? raw.senses.join(", ") : (raw.senses ?? "");
  const languages = Array.isArray(raw.languages) ? raw.languages : (raw.languages ? [String(raw.languages)] : []);

  const challenge = normalizeMonsterChallenge(raw.challenge ?? raw.challenge_rating);
  if (challenge.proficiency_bonus == null) challenge.proficiency_bonus = proficiencyBonusFromCR(challenge.cr);

  return {
    ...raw,
    ...(id ? { id } : {}),
    size,
    type,
    alignment,
    ac,
    ac_note,
    hp,
    speed,
    abilities,
    saving_throws,
    skills,
    damage_immunities,
    senses,
    languages,
    challenge,
    xp: raw.xp ?? raw.challenge?.xp ?? "",
    ...creatureActionFields(raw),
  };
}


function lowerAbilityMap(scores){
  const out = {};
  const keys = [["STR", "str"], ["DEX", "dex"], ["CON", "con"], ["INT", "int"], ["WIS", "wis"], ["CHA", "cha"]];
  for (const [src, dest] of keys){
    const score = Number(scores?.[src]?.score);
    if (Number.isFinite(score)) out[dest] = score;
  }
  return out;
}

const distanceNumber = new Intl.NumberFormat("de-DE", { maximumFractionDigits: 2 });

export function formatDistanceInMetres(value, unit = "ft") {
  if (value == null || value === "") return "";
  const text = repairText(String(value)).trim();
  const distance = text.match(/^(-?\d+(?:[.,]\d+)?)\s*(m|ft\.?|feet|Fuß)?(\s*\([^)]+\))?$/i);
  if (!distance) return text;
  const number = Number(distance[1].replace(",", "."));
  const inMetres = (distance[2] ?? unit).toLowerCase() === "m";
  const qualifier = (distance[3] || "").replace(/\(hover\)/i, "(Schweben)");
  return `${distanceNumber.format(inMetres ? number : number * 0.3)} m${qualifier}`;
}

export function formatSpeedList(speed, unit = "m"){
  if (!speed) return "";
  if (typeof speed === "string" || typeof speed === "number") return formatDistanceInMetres(speed, unit);
  if (typeof speed !== "object") return "";

  const order = ["walk", "fly", "swim", "climb", "burrow"];
  const labels = {
    walk: "Gehen",
    fly: "Fliegen",
    swim: "Schwimmen",
    climb: "Klettern",
    burrow: "Graben"
  };

  return order
    .map(key => {
      const text = formatDistanceInMetres(speed[key], unit);
      return text ? `${labels[key]} ${text}` : "";
    })
    .filter(Boolean)
    .join(", ");
}

function normalizeRefList(list){
  return (Array.isArray(list) ? list : [])
    .map(normalizeEntityRef)
    .filter(Boolean);
}

function uniqueRefs(list){
  const seen = new Set();
  const out = [];

  for (const ref of normalizeRefList(list)){
    const key = String(ref.id || ref.name || "").toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push(ref);
  }

  return out;
}

export function normalizeNpc(raw){
  if (!raw || typeof raw !== "object") return raw;
  raw = deepRepair(raw);

  if (raw.kind === "monster" || raw.npc) {
    const abilities = {};
    for (const key of ["str", "dex", "con", "int", "wis", "cha"]) {
      const value = raw.abilities?.[key];
      const score = typeof value === "object" ? Number(value?.score) : Number(value);
      if (Number.isFinite(score)) abilities[key] = score;
    }

    const languages = raw.languages && typeof raw.languages === "object" && !Array.isArray(raw.languages)
      ? [...(raw.languages.speaks || []), ...(raw.languages.understands || []).map(x => `versteht ${x}`)]
      : (Array.isArray(raw.languages) ? raw.languages : (raw.languages ? [String(raw.languages)] : []));

    return {
      ...raw,
      id: raw.id || slugify(raw.name),
      name: raw.name || "NSC",
      race: raw.subtype || raw.creature_type || "",
      role: raw.role || "",
      faction: raw.faction || "",
      size: raw.size || "",
      type: raw.creature_type || raw.type || "",
      alignment: raw.alignment || "",
      ac: raw.armor_class?.value ?? raw.ac ?? null,
      ac_note: raw.armor_class?.display ?? raw.ac_note ?? "",
      hp: raw.hit_points?.average ?? raw.hp?.average ?? raw.hp ?? null,
      hp_formula: raw.hit_points?.formula ?? raw.hp?.formula ?? "",
      speed: raw.speed || {},
      abilities,
      saving_throws: raw.saving_throws || {},
      skills: raw.skills || {},
      senses: raw.senses || {},
      languages,
      challenge: {
        cr: String(raw.challenge_rating ?? raw.challenge?.cr ?? raw.challenge ?? ""),
        proficiency_bonus: raw.proficiency_bonus ?? raw.challenge?.proficiency_bonus ?? null
      },
      xp: raw.xp ?? "",
      notes: raw.notes || "",
      traits: [],
      actions: [],
      bonus_actions: [],
      reactions: [],
      legendary_actions: [],
      ...creatureActionFields(raw),
      spellcasting: Array.isArray(raw.spellcasting) ? raw.spellcasting : []
    };
  }

  const normalized = normalizeMonster(raw);
  return {
    ...normalized,
    id: normalized.id || slugify(normalized.name),
    name: normalized.name || "NSC",
    race: raw.race || "",
    role: raw.role || "",
    faction: raw.faction || "",
    hp_formula: normalized.hp?.formula ?? "",
    notes: raw.notes || "",
    bonus_actions: Array.isArray(normalized.bonus_actions) ? normalized.bonus_actions : [],
    reactions: Array.isArray(normalized.reactions) ? normalized.reactions : [],
    spellcasting: Array.isArray(normalized.spellcasting) ? normalized.spellcasting : []
  };
}

export function normalizePc(raw){
  if (!raw || typeof raw !== "object") return raw;
  raw = deepRepair(raw);

  if (!raw.character) {
    const spellSections = Array.isArray(raw.spell_sections) ? raw.spell_sections : [];
    const itemSections = Array.isArray(raw.item_sections) ? raw.item_sections : [];
    return {
      ...raw,
      spell_sections: spellSections,
      item_sections: itemSections,
      spells: uniqueRefs(raw.spells || spellSections.flatMap(s => s?.refs || [])),
      items: uniqueRefs(raw.items || itemSections.flatMap(s => s?.refs || []))
    };
  }

  const c = raw.character;
  const identity = c.identity || {};
  const klass = identity.class || {};
  const combat = c.combat || {};
  const equipment = c.equipment || {};
  const features = c.features || {};
  const spellcasting = c.spellcasting || {};

  const spellSections = [];
  const cantrips = normalizeRefList(spellcasting.cantrips);
  if (cantrips.length) spellSections.push({ label: "Zaubertricks", refs: cantrips });

  for (const [key, value] of Object.entries(spellcasting)) {
    const m = key.match(/^level_(\d+)_spells_listed$/);
    if (!m) continue;
    const refs = normalizeRefList(value);
    if (refs.length) spellSections.push({ label: `Grad ${m[1]}`, refs });
  }

  for (const entry of spellcasting.always_prepared || []) {
    const refs = normalizeRefList(entry?.spells);
    if (refs.length) spellSections.push({ label: entry.source || "Immer vorbereitet", refs, notes: entry.notes || [] });
  }

  for (const entry of spellcasting.special_sources || []) {
    const refs = normalizeRefList(entry?.spells);
    if (refs.length) spellSections.push({ label: entry.source || "Besondere Quelle", refs, notes: entry.notes || [] });
  }

  const itemSections = [];
  const carriedItems = uniqueRefs((equipment.items || []).map(item => item?.item_ref || item?.ref || (item?.id || item?.name ? { id: item?.id, name: item?.name } : null)));
  if (carriedItems.length) itemSections.push({ label: "Ausrüstung", refs: carriedItems });

  const attunedItems = uniqueRefs((equipment.attuned_magic_items_listed || []).map(item => item?.item_ref || item?.ref || (item?.id || item?.name ? { id: item?.id, name: item?.name } : null)));
  if (attunedItems.length) itemSections.push({ label: "Eingestimmt", refs: attunedItems });

  const featureItems = uniqueRefs([
    ...(features.talents_and_magic_items_text || []).map(item => item?.item_ref),
    ...(features.attuned_magic_items_text || []).map(item => item?.item_ref)
  ]);
  if (featureItems.length) itemSections.push({ label: "Genannte Gegenstände", refs: featureItems });

  return {
    ...raw,
    id: raw.id || slugify(identity.name),
    name: identity.name || raw.name || "SC",
    player: identity.player_name || raw.player || "",
    race: identity.race || raw.race || "",
    class: klass.name || raw.class || "",
    subclass: klass.subclass || raw.subclass || "",
    level: klass.level ?? raw.level ?? "",
    portrait: identity.appearance?.img || raw.portrait || "",
    ac: combat.armor_class ?? raw.ac ?? null,
    hp: combat.hp?.max ?? raw.hp ?? null,
    hit_dice: combat.hp?.hit_dice ?? raw.hit_dice ?? raw.hitDice ?? "",
    speed: formatSpeedList(combat.speeds || raw.speeds || raw.speed),
    abilities: lowerAbilityMap(c.ability_scores || {}),
    spell_sections: spellSections,
    item_sections: itemSections,
    spells: uniqueRefs(spellSections.flatMap(section => section.refs || [])),
    items: uniqueRefs(itemSections.flatMap(section => section.refs || [])),
    notes: raw.notes || ""
  };
}

function prettifyEntityId(id){
  return repairText(String(id ?? ""))
    .replace(/\.(json|html?)$/i, "")
    .replaceAll("_", " ")
    .replaceAll("-", " ")
    .trim()
    .replace(/\b\S/g, ch => ch.toLocaleUpperCase("de-DE"));
}

function lookupEntityName(kind, id, lookups){
  const lookup = lookups?.[kind];
  if (!lookup) return "";

  const candidates = [
    String(id ?? "").trim(),
    slugify(id),
    String(id ?? "").trim().toLowerCase()
  ].filter(Boolean);

  for (const key of candidates){
    const hit = lookup instanceof Map
      ? (lookup.get(key) || lookup.get(key.toLowerCase()) || lookup.get(slugify(key)))
      : lookup[key];
    if (hit) return String(hit.name ?? hit.title ?? hit.label ?? hit.id ?? hit);
  }

  return "";
}

function normalizeRollExpression(expr){
  return repairText(String(expr ?? ""))
    .trim()
    .replace(/\s+/g, "")
    .replace(/w/gi, "d");
}

function formatRollExpression(expr){
  return normalizeRollExpression(expr).replace(/d/gi, "W");
}

function rollHref(expr){
  const normalized = normalizeRollExpression(expr);
  if (!normalized) return null;

  const encoded = encodeURIComponent(normalized);
  const path = typeof location !== "undefined" ? location.pathname.replace(/\\/g, "/") : "";
  const inPages = path.includes("/pages/");
  const inTools = path.includes("/pages/werkzeuge/");
  const prefix = inPages ? (inTools ? "./" : "../werkzeuge/") : "./pages/werkzeuge/";

  return `${prefix}dice.html?expr=${encoded}&auto=1`;
}

export function renderRollExpressionHtml(expr, label = null){
  const normalized = normalizeRollExpression(expr);
  const display = label == null || label === "" ? formatRollExpression(expr) : repairText(String(label));
  if (!normalized) return escapeHtml(display);

  const href = rollHref(normalized);
  return href
    ? `<a href="${href}" target="dnd-dice" rel="noopener">${escapeHtml(display)}</a>`
    : escapeHtml(display);
}

export function renderRuleRolls(record, source) {
  const names = { str: "Stärke", dex: "Geschicklichkeit", con: "Konstitution", int: "Intelligenz", wis: "Weisheit", cha: "Charisma" };
  const parts = extractRolls(record, source).map(roll => {
    if (roll.kind === "check" && Number.isSafeInteger(roll.dc)) {
      const subject = roll.label || (roll.skill ? skillLabel(roll.skill) : names[rollAbility(roll.ability)]);
      return escapeHtml([subject, `Attributswurf · SG ${roll.dc}`].filter(Boolean).join(" · "));
    }
    if (roll.kind === "save" && (rollAbility(roll.ability) || Number.isSafeInteger(roll.dc))) {
      const dc = Number.isSafeInteger(roll.dc) ? `SG ${roll.dc}` : roll.dc_source === "caster" ? "SG des Zaubernden" : "";
      const ability = names[rollAbility(roll.ability)];
      return escapeHtml([roll.spell_name ?? roll.label, ability ? `${ability}-Rettungswurf` : "Rettungswurf", dc].filter(Boolean).join(" · "));
    }
    if (roll.kind === "attack") {
      const label = roll.attack_type === "spell" ? "Zauberangriff" : "Angriff";
      return Number.isSafeInteger(roll.bonus) ? renderRollExpressionHtml(`1d20${fmtSigned(roll.bonus)}`, `${label} ${fmtSigned(roll.bonus)}`) : escapeHtml(label);
    }
    return "";
  }).filter(Boolean);
  if (source === "creature" && Array.isArray(record.damage)) {
    const timings = { "on-hit": "Treffer", "on-miss": "Fehlschlag", "failed-save": "Rettungswurf misslungen", "successful-save": "Rettungswurf gelungen" };
    const damageName = type => ({ necrotic: "Nekrotischer Schaden", psychic: "Psychischer Schaden", radiant: "Gleißender Schaden" })[type]
      ?? (DAMAGE_LABELS[type] ? `${DAMAGE_LABELS[type]}schaden` : type && type !== "varies" ? `${type} · Schaden` : "Schaden");
    for (const damage of record.damage) {
      const value = damage.dice || (Number.isSafeInteger(damage.amount) ? String(damage.amount) : "");
      if (!value) continue;
      const type = damage.type === "ability-score" ? ["Attributsschaden", names[rollAbility(damage.ability)]].filter(Boolean).join(" · ")
        : damage.type_choices?.map(damageName).join(" / ") || damageName(damage.type);
      const label = [damage.dice ? formatRollExpression(value) : value, type, timings[damage.timing],
        damage.on_success === "half" ? "halbiert bei Erfolg" : "", damage.alternative ? "alternativ" : ""].filter(Boolean).join(" ");
      parts.push(damage.dice ? renderRollExpressionHtml(damage.dice, label) : escapeHtml(label));
    }
  }
  return parts.length ? `<span class="muted">${parts.join(" · ")}</span>` : "";
}

function normalizeInlineKind(kind){
  const value = repairText(String(kind ?? "")).trim().toLowerCase();
  if (value === "spell" || value === "zauber") return "spell";
  if (value === "monster") return "monster";
  if (value === "npc" || value === "nsc") return "npc";
  if (value === "pc" || value === "charakter") return "pc";
  if (value === "item" || value === "gegenstand") return "item";
  if (value === "class" || value === "klasse") return "class";
  if (value === "subclass" || value === "subklasse" || value === "unterklasse") return "subclass";
  if (value === "background" || value === "hintergrund") return "background";
  if (value === "feat" || value === "talent") return "feat";
  if (value === "race" || value === "volk") return "race";
  if (value === "status" || value === "zustand" || value === "condition" || value === "effect" || value === "effekt") return "status";
  if (value === "table" || value === "tabelle") return "table";
  if (value === "roll" || value === "wurf" || value === "wuerfel") return "roll";
  return value;
}

function statusAnchorSlug(value){
  const slug = slugify(value);
  const aliases = {
    blind: "blind",
    blinded: "blind",
    bezaubert: "bezaubert",
    charmed: "bezaubert",
    betaubt: "betaubt",
    stunned: "betaubt",
    bewusstlos: "bewusstlos",
    unconscious: "bewusstlos",
    festgesetzt: "festgesetzt",
    restrained: "festgesetzt",
    gelahmt: "gelahmt",
    paralyzed: "gelahmt",
    gepackt: "gepackt",
    grappled: "gepackt",
    liegend: "liegend",
    prone: "liegend",
    taub: "taub",
    deafened: "taub",
    unsichtbar: "unsichtbar",
    invisible: "unsichtbar",
    vergiftet: "vergiftet",
    poisoned: "vergiftet",
    verangstigt: "verangstigt",
    frightened: "verangstigt",
    versteinert: "versteinert",
    petrified: "versteinert"
  };
  return aliases[slug] || slug;
}

function pageRelativeEntityHref(kind, id){
  const cleanId = String(id ?? "").trim();
  if (!cleanId) return null;

  const encoded = encodeURIComponent(cleanId);
  const path = typeof location !== "undefined" ? location.pathname.replace(/\\/g, "/") : "";
  const inPages = path.includes("/pages/");
  const inBestiary = path.includes("/pages/bestiarium/");
  const inItems = path.includes("/pages/items/");
  const inPlayer = path.includes("/pages/spieler/");
  const inTools = path.includes("/pages/werkzeuge/");
  const inSpells = path.includes("/pages/zauber/");

  const fromRoot = {
    spell: `./pages/zauber/spell.html?id=${encoded}`,
    monster: `./pages/bestiarium/monster.html?id=${encoded}`,
    npc: `./pages/bestiarium/npc.html?id=${encoded}`,
    pc: `./pages/spieler/pc.html?id=${encoded}`,
    item: `./pages/items/item.html?id=${encoded}`,
    class: `./pages/charakteroptionen/option.html?type=class&id=${encoded}`,
    subclass: `./pages/charakteroptionen/option.html?type=subclass&id=${encoded}`,
    background: `./pages/charakteroptionen/option.html?type=background&id=${encoded}`,
    feat: `./pages/charakteroptionen/option.html?type=feat&id=${encoded}`,
    race: `./pages/charakteroptionen/option.html?type=race&id=${encoded}`,
    status: `./index.html#content/rules/status-effects.md#${statusAnchorSlug(cleanId)}`,
    table: `./pages/werkzeuge/dice.html?table_file=${encoded}`
  };

  if (!inPages) return fromRoot[kind] || null;

  const routes = {
    spell: `${inSpells ? "./" : "../zauber/"}spell.html?id=${encoded}`,
    monster: `${inBestiary ? "./" : "../bestiarium/"}monster.html?id=${encoded}`,
    npc: `${inBestiary ? "./" : "../bestiarium/"}npc.html?id=${encoded}`,
    pc: `${inPlayer ? "./" : "../spieler/"}pc.html?id=${encoded}`,
    item: `${inItems ? "./" : "../items/"}item.html?id=${encoded}`,
    class: `../charakteroptionen/option.html?type=class&id=${encoded}`,
    subclass: `../charakteroptionen/option.html?type=subclass&id=${encoded}`,
    background: `../charakteroptionen/option.html?type=background&id=${encoded}`,
    feat: `../charakteroptionen/option.html?type=feat&id=${encoded}`,
    race: `../charakteroptionen/option.html?type=race&id=${encoded}`,
    status: `../../index.html#content/rules/status-effects.md#${statusAnchorSlug(cleanId)}`,
    table: `${inTools ? "./" : "../werkzeuge/"}dice.html?table_file=${encoded}`
  };

  return routes[kind] || null;
}

export function linkifyRefs(text, { base = null, lookups = {}, routes = null } = {}) {
  const s = String(text ?? "");
  const re = /\[\[([a-z]+):([^|\]]+)(?:\|([^\]]+))?\]\]/gi;

  let out = "";
  let last = 0;
  const renderInlineSlice = (value) => applyInlineMarkdown(escapeHtml(value)).replaceAll("\n", "<br/>");

  for (const m of s.matchAll(re)) {
    const kind = normalizeInlineKind(m[1]);
    const id = String(m[2]).trim();
    const customLabel = String(m[3] ?? "").trim();
    const start = m.index ?? 0;

    out += renderInlineSlice(s.slice(last, start));

    const label = renderInlineSlice(customLabel || (kind === "roll" ? formatRollExpression(id) : lookupEntityName(kind, id, lookups) || prettifyEntityId(id)));
    const route = routes?.[kind];
    let href = typeof route === "function"
      ? route(id)
      : (typeof route === "string" ? `${route}${encodeURIComponent(id)}` : null);
    if (!href) href = kind === "roll"
      ? rollHref(id)
      : (base == null ? pageRelativeEntityHref(kind, id) : entityHref(kind, id, { base }));

    const attrs = kind === "roll"
      ? ' target="dnd-dice" rel="noopener"'
      : ' target="dnd-reference" rel="noopener"';
    href = safeContentUrl(href);
    out += href ? `<a href="${escapeHtml(href)}"${attrs}>${label}</a>` : label;
    last = start + String(m[0]).length;
  }

  out += renderInlineSlice(s.slice(last));
  return out;
}

function sanitizeMarkdownHref(url){
  return safeContentUrl(url);
}

function applyInlineMarkdown(text){
  let out = String(text ?? "");

  out = out.replace(/\[([^\]\n]+)\]\(([^)\n]+)\)/g, (_, label, url) => {
    const href = sanitizeMarkdownHref(url);
    if (!href) return label;
    const attrs = href.startsWith("#")
      ? ""
      : ' target="_blank" rel="noopener noreferrer"';
    return `<a href="${escapeHtml(href)}"${attrs}>${label}</a>`;
  });

  out = out.replace(/\+\+([^\n+](?:.*?[^\n+])?)\+\+/g, "<u>$1</u>");
  out = out.replace(/\*\*\*([^\n*](?:.*?[^\n*])?)\*\*\*/g, "<strong><em>$1</em></strong>");
  out = out.replace(/___([^\n_](?:.*?[^\n_])?)___/g, "<strong><em>$1</em></strong>");
  out = out.replace(/\*\*([^\n*](?:.*?[^\n*])?)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/__([^\n_](?:.*?[^\n_])?)__/g, "<strong>$1</strong>");
  out = out.replace(/(^|[^\*])\*([^*\n][^*\n]*?)\*(?!\*)/g, "$1<em>$2</em>");
  out = out.replace(/(^|[^_])_([^_\n][^_\n]*?)_(?!_)/g, "$1<em>$2</em>");

  return out;
}

export function renderRichText(text, { base = null, lookups = {}, routes = null, inlineOnly = false } = {}) {
  const htmlTokens = [];
  const reserveHtml = (html) => {
    const token = `%%HTMLTOKEN${htmlTokens.length}%%`;
    htmlTokens.push(String(html ?? ""));
    return token;
  };
  const restoreHtml = (value) => String(value ?? "").replace(/%%HTMLTOKEN(\d+)%%/g, (_, index) => htmlTokens[Number(index)] ?? "");

  let source = String(text ?? "").replace(/\r\n?/g, "\n");

  source = source.replace(/`([^`\n]+)`/g, (_, code) => reserveHtml(`<code>${escapeHtml(code)}</code>`));
  source = source.replace(/<\/?(?:i|em|b|strong|u|br)\s*\/?>/gi, (tag) => {
    const normalized = tag
      .replace(/\s+/g, "")
      .replace(/^<i\/?>$/i, "<em>")
      .replace(/^<\/i>$/i, "</em>")
      .replace(/^<b\/?>$/i, "<strong>")
      .replace(/^<\/b>$/i, "</strong>");
    return reserveHtml(normalized);
  });
  source = source.replace(/\[\[([a-z]+):([^|\]]+)(?:\|([^\]]+))?\]\]/gi, (match) => reserveHtml(linkifyRefs(match, { base, lookups, routes })));
  source = escapeHtml(source);
  source = applyInlineMarkdown(source);

  if (inlineOnly) {
    return restoreHtml(source.replace(/\n/g, "<br/>"));
  }

  source = source.replace(/^### (.*)$/gm, "<h3>$1</h3>");
  source = source.replace(/^## (.*)$/gm, "<h2>$1</h2>");
  source = source.replace(/^# (.*)$/gm, "<h1>$1</h1>");
  source = source.replace(/^> (.*)$/gm, "<blockquote>$1</blockquote>");
  source = source.replace(/^\s*-\s+(.*)$/gm, "<li>$1</li>");
  source = source.replace(/(<li>[\s\S]*?<\/li>\n?)+/g, (list) => `<ul>${list}</ul>`);

  source = source
    .split(/\n{2,}/)
    .map((block) => {
      const trimmed = block.trim();
      if (!trimmed) return "";
      if (trimmed.startsWith("<h") || trimmed.startsWith("<ul>") || trimmed.startsWith("<blockquote>")) return trimmed;
      if (trimmed.startsWith("<")) return trimmed;
      return `<p>${trimmed.replace(/\n/g, "<br/>")}</p>`;
    })
    .join("\n");

  return restoreHtml(source);
}
