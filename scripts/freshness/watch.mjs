// Looks at the sources behind our civic records and lists what a person should check.
// It never edits a record by itself. See docs/operations/DATA_FRESHNESS.md.
// By hand: bun run freshness [--only=food,links] [--write=src/data/civic/records.json]
import { createHash } from "node:crypto";
import { lookup } from "node:dns/promises";
import { readFileSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const AGENT = "Mozilla/5.0 (compatible; civic-data-freshness-check/1.0)";
const DAY = 86_400_000;
const LINKS_PER_SITE = 5; // links tried per site and week, however many we cite
export const net = { fetch: (...args) => fetch(...args), lookup, gap: 1500 }; // tests replace these

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
const hash = (value) => createHash("sha256").update(value).digest("hex");
const groupBy = (list, by) => list.reduce((map, x) => map.set(by(x), [...(map.get(by(x)) ?? []), x]), new Map());
// Text from other sites ends up in a GitHub issue. Plain characters only: no mentions, no markup.
export const plain = (text) => String(text).replace(/[^\p{L}\p{N} .,:()/_+-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 120);
const manilaDate = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(new Date());
const daysUntil = (date, today) => Math.round((Date.parse(date) - Date.parse(today)) / DAY);
const written = (date) => new Intl.DateTimeFormat("en-US", { timeZone: "UTC", year: "numeric", month: "long", ...(date.length > 7 && { day: "numeric" }) }).format(new Date(date));
const named = (record) => `"${record.label}" (\`${record.id}\`)`;
const listed = (values, most) => values.slice(0, most).join("; ") + (values.length > most ? ` and ${values.length - most} more` : "");
const NOT_SHOWN = { saw: "we do not show this now", items: [] };

/** The site refused, was down, or asks robots to stay away. That says nothing about the fact, so it stays silent. */
export class CannotTell extends Error {}

export function robotsAllows(text, path) {
  let applies = false, inRules = false, best = { length: -1, allow: true };
  for (const line of text.split(/\r?\n/)) {
    const [, field, raw] = line.replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i) ?? [];
    if (!field) continue;
    if (/^user-agent$/i.test(field)) { applies = raw === "*" || (applies && !inRules); inRules = false; continue; }
    if (!/^(dis)?allow$/i.test(field)) continue;
    inRules = true;
    if (!applies || !raw) continue;
    const pattern = new RegExp("^" + raw.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
    const allow = /^allow$/i.test(field);
    if (pattern.test(path) && (raw.length > best.length || (raw.length === best.length && allow))) best = { length: raw.length, allow };
  }
  return best.allow;
}

const robots = new Map(), nextVisit = new Map();
async function get(url, { anyStatus = false, ...options } = {}) {
  const target = new URL(url);
  if (!robots.has(target.host)) {
    robots.set(target.host, net.fetch(`${target.origin}/robots.txt`, { headers: { "user-agent": AGENT }, signal: AbortSignal.timeout(20_000) })
      .then((r) => (r.ok && !/html/i.test(r.headers.get("content-type") ?? "") ? r.text() : ""), () => ""));
  }
  if (!robotsAllows(await robots.get(target.host), target.pathname + target.search)) throw new CannotTell("asks automatic visitors to stay away");
  const start = Math.max(Date.now(), nextVisit.get(target.host) ?? 0); // spaced visits to each site
  nextVisit.set(target.host, start + net.gap);
  if (start > Date.now()) await sleep(start - Date.now());
  let response;
  try {
    response = await net.fetch(url, { signal: AbortSignal.timeout(60_000), ...options, headers: { "user-agent": AGENT, ...options.headers } });
  } catch (error) {
    throw new CannotTell(`gave no answer (${error.cause?.code ?? error.name})`);
  }
  if (!anyStatus && !response.ok) throw new CannotTell(`answered ${response.status}`);
  return response;
}
async function getJson(url, options) {
  const text = await (await get(url, options)).text();
  let body;
  try { body = JSON.parse(text); } catch { throw new CannotTell("sent a page instead of data"); } // often a "prove you are human" page
  if (body?.error) throw new CannotTell(`answered with an error: ${plain(body.error.message ?? body.error)}`);
  return body;
}

// ---------- The checks. Each returns { saw, items: [{ key, what, todo, url? }] } ----------

function reviewDates({ records, today }) {
  const soon = groupBy(records.filter((r) => daysUntil(r.nextReviewOn, today) <= 14), (r) => r.nextReviewOn);
  const items = [...soon].sort().map(([date, list]) => {
    const late = date < today;
    return {
      key: `${late ? "late" : "due"}-${date}`,
      what: late ? `The review date ${written(date)} has passed` : `Review by ${written(date)}`,
      todo: `${late ? "No other change can be merged until this is done. " : ""}Find each of these on the site's Sources page, open its sources, and see if they still say the same. If yes, a maintainer moves the review date. If not, it is corrected or taken down: ${list.map(named).join("; ")}.`,
    };
  });
  return { saw: `${records.length} records, next review ${written(records.map((r) => r.nextReviewOn).sort()[0])}`, items };
}

// Dates that were still ahead when a record was last checked, such as the end of an accreditation.
function datesRunningOut({ records, today }) {
  const items = [];
  for (const record of records) {
    if (daysUntil(record.nextReviewOn, today) <= 14) continue; // already listed for review
    const ahead = new Set();
    const walk = (value) => {
      if (value && typeof value === "object") Object.values(value).forEach(walk);
      else if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) && value > record.lastVerified) ahead.add(value);
    };
    walk(record.data);
    const dates = [...ahead].sort();
    for (const date of dates.length > 3 ? dates.slice(-1) : dates) { // a calendar only matters when it runs out
      const left = daysUntil(date, today);
      if (left <= 14 && left >= -14) items.push({ key: `date-${record.id}-${date}`, what: `${named(record)} has a date that ${left < 0 ? "passed" : "comes up"} on ${written(date)}`, todo: "Read that part of the site as if it were the day after. If it would be wrong, prepare the new text." });
    }
  }
  return { saw: `${items.length} within two weeks`, items };
}

async function electricity({ records, sources }) {
  const record = records.find((r) => r.id === "quirelco-residential-rate-2022-2026");
  if (!record?.data.latest) return NOT_SHOWN;
  const files = await getJson("https://quirelco.com/wp-json/wp/v2/media?parent=2780&per_page=10&_fields=id,date,source_url");
  if (!Array.isArray(files) || !files.length) throw new Error("the rate page lists no sheets any more");
  const original = (url) => url.replace(/-(scaled|rotated|\d+x\d+)(?=\.\w+$)/, "");
  const ours = new Set(sources.filter((s) => s.url).map((s) => original(s.url)));
  const day = (f) => f.date.slice(0, 10), newest = day(files[0]);
  const cited = files.filter((f) => ours.has(original(f.source_url))).map(day).sort().at(-1) ?? "";
  const fresh = files.filter((f) => day(f) > cited && new URL(f.source_url).host === "quirelco.com");
  return {
    saw: `newest sheet posted ${written(newest)}, ${fresh.length ? "newer than ours" : "none newer than ours"}`,
    items: fresh.length ? [{
      key: `rate-${Number(fresh[0].id)}`, url: "https://quirelco.com/computation-of-generation-charge/",
      what: `Quirelco posted a new electricity rate sheet on ${written(newest)}`,
      todo: `We show ${written(record.data.latest.month)}. Open the newest sheet, find TOTAL RATE/KWH under Residential, and give the number and the sheet's link to a maintainer. Files: ${fresh.map((f) => plain(f.source_url.split("/").pop())).join(", ")}. Record \`${record.id}\`.`,
    }] : [],
  };
}

const FOOD = [
  ["0042M4ARN01.px", { "RICE, REGULAR-MILLED, 1 KG": "regularMilledRiceKg", "RICE, WELL-MILLED, 1 KG": "wellMilledRiceKg" }],
  ["0042M4ARN09.px", { "FRESH PORK, KASIM, 1 KG": "porkKasimKg" }],
  ["0042M4ARN10.px", { "FRESH CHICKEN, FULLY DRESSED, BROILER, 1 KG": "dressedChickenKg", "FRESH EGG, CHICKEN, MEDIUM, 1 PC": "mediumEggPiece" }],
  ["0042M4ARN11.px", { "FRESH FISH, TILAPIA, MEDIUM, 1 KG": "tilapiaKg" }],
];
const FOODS = FOOD.flatMap(([, fields]) => Object.values(fields)).length;
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

async function food({ records }) {
  const record = records.find((r) => r.id === "quirino-retail-food-prices-2018-2026");
  if (!record?.data.monthly?.length || !record.data.annual?.length) return NOT_SHOWN;
  const theirs = new Map(); // "2026-11" or "2025" -> { food: price }
  for (const [table, fields] of FOOD) {
    const url = `https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/2M/2018NEW/${table}`;
    const meta = await getJson(url), of = (code) => meta.variables.find((v) => v.code === code);
    const commodity = of("Commodity"), year = of("Year"), period = of("Period");
    const picks = Object.keys(fields).map((name) => {
      const at = commodity.valueTexts.indexOf(name);
      if (at < 0) throw new Error(`table ${table} no longer lists ${name}`);
      return commodity.values[at];
    });
    const only = (code, values) => ({ code, selection: { filter: "item", values } });
    const answer = await getJson(url, {
      method: "POST", headers: { "content-type": "application/json" },
      body: JSON.stringify({ query: [only("Geolocation", ["025700000"]), only("Commodity", picks), only("Year", year.values.slice(-2))], response: { format: "json" } }),
    });
    const label = (variable, value) => variable.valueTexts[variable.values.indexOf(value)];
    for (const { key: [, c, y, p], values: [price] } of answer.data) {
      if (!(Number(price) > 0)) continue; // ".." means not published
      const month = MONTHS.indexOf(label(period, p)) + 1, when = label(year, y) + (month ? `-${String(month).padStart(2, "0")}` : "");
      theirs.set(when, { ...theirs.get(when), [fields[label(commodity, c)]]: Number(price) });
    }
  }
  const { monthly, annual } = record.data;
  const ours = new Map([...annual.map((a) => [String(a.year), a]), ...monthly.map((m) => [m.month, m])]);
  const lastMonth = monthly.at(-1).month, lastYear = String(annual.at(-1).year), added = [], changed = [];
  let compared = 0;
  for (const [when, prices] of [...theirs].sort()) {
    if (ours.has(when)) {
      for (const [name, price] of Object.entries(prices)) { compared++; if (ours.get(when)[name] !== price) changed.push([when, name, ours.get(when)[name], price]); }
    } else if (Object.keys(prices).length === FOODS && (when.length === 7 ? when > lastMonth : when > lastYear && theirs.has(`${when}-12`))) added.push([when, prices]); // complete periods only
  }
  const items = [], base = { url: "https://openstat.psa.gov.ph/", record: record.id };
  const redo = "A maintainer runs `bun run freshness --only=food --write=src/data/civic/records.json`, compares a few prices with the PSA table, and sends the change for review.";
  if (added.length) items.push({
    ...base, key: `food-new-${added.at(-1)[0]}`, what: `The PSA published newer food prices, up to ${written(added.map(([when]) => when).filter((w) => w.length === 7).at(-1) ?? added.at(-1)[0])}`, todo: `We show prices up to ${written(lastMonth)}. ${redo} Record \`${record.id}\`.`,
    propose: (draft) => {
      for (const [when, prices] of added) {
        const rows = when.length === 7 ? draft.data.monthly : draft.data.annual;
        rows.push(Object.fromEntries(Object.keys(rows.at(-1)).map((k) => [k, k === "month" ? when : k === "year" ? Number(when) : prices[k]])));
      }
      const [y, m] = draft.data.monthly.at(-1).month.split("-");
      draft.effectiveTo = new Date(Date.UTC(+y, +m, 0)).toISOString().slice(0, 10);
    },
  });
  if (changed.length) items.push({
    ...base, key: `food-changed-${hash(JSON.stringify(changed)).slice(0, 8)}`, what: `The PSA corrected food prices we already show (${changed.length})`, todo: `${changed.slice(0, 5).map(([w, f, a, b]) => `${written(w)}, ${f}: ${a} is now ${b}`).join("; ")}. ${redo}`,
    propose: (draft) => { for (const [when, name, , price] of changed) [...draft.data.monthly, ...draft.data.annual].find((row) => (row.month ?? String(row.year)) === when)[name] = price; },
  });
  return { saw: `${compared} prices compared, ${changed.length} different, ${added.length} new`, items };
}

// Every other PSA OpenSTAT table we cite: was it updated after our last check?
async function psaTables({ records, sources }) {
  const start = "https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB/", newer = [];
  const cited = sources.filter((s) => s.sourceState === "active" && s.url?.startsWith(start) && !FOOD.some(([table]) => s.url.endsWith(table)));
  for (const [folder, list] of groupBy(cited, (s) => s.url.slice(0, s.url.lastIndexOf("/") + 1))) {
    const tables = await getJson(folder);
    for (const source of list) {
      const updated = tables.find((t) => source.url.endsWith(`/${t.id}`))?.updated.slice(0, 10) ?? "";
      if (!updated || updated > source.verifiedAt) newer.push({ source, updated });
    }
  }
  return {
    saw: `${cited.length} tables, ${newer.length} updated since our last check`,
    items: newer.map(({ source, updated }) => {
      const path = source.url.slice(start.length).split("/"), table = path.pop();
      return {
        key: `psa-${source.id}-${plain(updated)}`, url: `https://openstat.psa.gov.ph/PXWeb/pxweb/en/DB/${["DB", ...path].join("__")}/${table}/`,
        what: `The PSA ${updated ? "updated" : "no longer lists"} a table we use: ${plain(source.title)}`,
        todo: `See if the numbers for Quirino or Maddela changed, and tell a maintainer. Used in ${listed(records.filter((r) => r.sourceIds.includes(source.id)).map(named), 6) || "no record"}.`,
      };
    }),
  };
}

async function philhealth({ sources }) {
  const folder = "https://www.philhealth.gov.ph/partners/providers/facilities/accredited/";
  const cited = sources.filter((s) => s.sourceState === "active" && s.url?.startsWith(folder) && s.url.endsWith(".pdf"));
  if (!cited.length) return NOT_SHOWN;
  const page = await (await get(folder)).text(), files = [...page.matchAll(/href="([\w-]+\.pdf)"/g)].map((m) => m[1]);
  if (files.length < 5) throw new Error("the page with the lists has a new layout");
  const stem = (name) => name.replace(/(_\d{6})?\.pdf$/, ""), newer = [];
  for (const [kind, list] of groupBy(cited, (s) => stem(s.url.slice(folder.length)))) {
    const current = files.find((f) => stem(f) === kind), source = list.find((s) => s.url === folder + current);
    if (!source) newer.push(current ?? `${kind} (list gone)`);
    else if (current === `${kind}.pdf`) { // always the same name, so compare the contents
      const now = hash(Buffer.from(await (await get(source.url)).arrayBuffer()));
      if (now !== source.sha256) newer.push(`${current} (replaced, ${now.slice(0, 8)})`);
    }
  }
  return {
    saw: `${cited.length} lists, ${newer.length} newer`,
    items: newer.length ? [{ key: `philhealth-${hash(newer.join()).slice(0, 8)}`, url: folder, what: "PhilHealth published newer lists of accredited clinics and hospitals", todo: `Open each list, look for the Maddela rows, and compare names and end dates with our page. Lists: ${newer.map(plain).join(", ")}.` }] : [],
  };
}

async function budgetLaw({ records }) {
  const draft = records.find((r) => /^national-budget-maddela-\d{4}-draft$/.test(r.id));
  if (!draft) return NOT_SHOWN;
  const year = draft.id.match(/\d{4}/)[0], page = await (await get(`https://www.dbm.gov.ph/index.php/${year}`)).text();
  if (!page.includes(`national-expenditure-program-fy-${year}`)) throw new Error("the budget department page has a new layout");
  const law = page.match(new RegExp(`href="(/index\\.php/${year}/general-appropriations-act[\\w/-]*)"`))?.[1];
  return {
    saw: `the ${year} law is ${law ? "" : "not yet "}on the budget department page`,
    items: law ? [{ key: `budget-${year}`, url: `https://www.dbm.gov.ph${law}`, what: `The ${year} national budget is now printed as a law`, todo: `Our page still shows the draft. Find the lines that name Maddela in the printed law. A maintainer then replaces ${named(draft)}.` }] : [],
  };
}

async function dpwhContracts({ sources }) {
  const page = "https://huggingface.co/datasets/bettergovph/dpwh-transparency-data";
  const checked = sources.filter((s) => s.sourceState === "active" && s.url?.startsWith(page)).map((s) => s.verifiedAt).sort().at(-1);
  if (!checked) return NOT_SHOWN;
  const day = plain((await getJson(page.replace("/datasets/", "/api/datasets/"))).lastModified.slice(0, 10));
  return { saw: `BetterGov's copy last changed ${written(day)}`, items: day > checked ? [{ key: `dpwh-${day}`, url: page, what: `BetterGov published a newer list of DPWH contracts on ${written(day)}`, todo: "A maintainer compares the Maddela contracts in it with our map." }] : [] };
}

/** Distance in km from a place to a storm's path, with straight lines between its recorded points. */
export function distanceToPath([lat, lon], points) {
  const kx = 111.32 * Math.cos((lat * Math.PI) / 180), flat = points.map((p) => [(p.lon - lon) * kx, (p.lat - lat) * 110.57]);
  let best = Infinity;
  for (let i = 0; i < flat.length; i++) {
    const [ax, ay] = flat[i], [bx, by] = flat[i + 1] ?? flat[i], dx = bx - ax, dy = by - ay, length = dx * dx + dy * dy;
    const t = length ? Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length)) : 0;
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
}

async function storms({ records }) {
  const record = records.find((r) => r.id === "maddela-storm-tracks-within-50km");
  if (!record?.data.storms?.length || !record.data.referencePoint) return NOT_SHOWN;
  const { result } = await getJson("https://data.humdata.org/api/3/action/package_show?id=ibtracs-global-tropical-storm-tracks");
  const file = result.resources.find((r) => r.name.endsWith("v04r01.csv"));
  if (!file || new URL(file.download_url).host !== "data.humdata.org") throw new Error("the storm file moved");
  const response = await get(file.download_url, { headers: { range: "bytes=-3000000" } }); // the newest storms sit at the end
  if (response.status !== 206) { await response.body?.cancel(); throw new CannotTell("did not send the short version of the file"); }
  const tracks = new Map();
  for (const line of (await response.text()).split("\n").slice(1)) {
    const [id, , , , time, , lat, lon] = line.split(",");
    if (!/^\d{7}[NS]\d{5}$/.test(id) || !/^\d{4}-\d{2}-\d{2}/.test(time) || !Number.isFinite(+lat) || !Number.isFinite(+lon)) continue;
    if (!tracks.has(id)) tracks.set(id, []);
    tracks.get(id).push({ time, lat: +lat, lon: +lon });
  }
  tracks.delete(tracks.keys().next().value); // the first one may be cut
  if (!tracks.size) throw new Error("the storm file has a new layout");
  const { latitude, longitude } = record.data.referencePoint, known = new Set(record.data.storms.map((s) => s.ibtracsId));
  const near = [...tracks].map(([id, points]) => ({ id, km: distanceToPath([latitude, longitude], points), date: points[0].time.slice(0, 10) })).filter((s) => s.km <= 50);
  const missing = near.filter((s) => !known.has(s.id));
  return {
    saw: `${tracks.size} recent storms worldwide, ${near.length} came within 50 km, ${missing.length} missing from our map`,
    items: missing.map((s) => ({ key: `storm-${s.id}`, url: "https://www.ncei.noaa.gov/products/international-best-track-archive", what: `A storm that formed on ${written(s.date)} passed about ${Math.round(s.km)} km from Maddela and is not on our storm map`, todo: `When the storm is over, a maintainer adds it to ${named(record)}. Storm number ${s.id}.` })),
  };
}

// Closed to us so far. One plain visit a week. A refusal is an answer: we never try to get past it.
const CLOSED = [
  ["maddela-quirino.gov.ph", "the municipal website"],
  ["maddela.gov.ph", "a municipal website"],
  ["fdpp.dilg.gov.ph", "the portal where the town posts its budget papers"],
];
async function closedSites() {
  const items = [], saw = [];
  for (const [host, name] of CLOSED) {
    let answer = "no such address";
    if (await net.lookup(host).then(() => true, () => false)) answer = await get(`https://${host}/`, { anyStatus: true }).then(async (r) => { await r.body?.cancel(); return r.status; }, (e) => e.message);
    saw.push(`${host}: ${answer}`);
    if (answer === 200) items.push({ key: `open-${host}`, url: `https://${host}/`, what: `${host} (${name}) answers again`, todo: "Open it and look for news, officials, budget papers and contact numbers that we lack or show differently." });
  }
  return { saw: saw.join("; "), items };
}

function collectLinks(records, sources) {
  const links = new Map();
  const add = (url, record) => {
    if (!URL.canParse(url) || new URL(url).protocol !== "https:" || url.includes("openstat.psa.gov.ph")) return; // PSA tables have their own checks
    if (!links.has(url)) links.set(url, { url, id: hash(url).slice(0, 12), host: new URL(url).host, records: new Set() });
    if (record) links.get(url).records.add(record);
  };
  const walk = (value, record) => {
    if (value && typeof value === "object") Object.values(value).forEach((v) => walk(v, record));
    else if (typeof value === "string" && value.startsWith("https://")) add(value, record);
  };
  const users = new Map(sources.map((s) => [s.id, []]));
  for (const record of records) { walk(record.data, record); for (const id of record.sourceIds) users.get(id)?.push(record); }
  for (const s of sources) if (s.url && s.sourceState === "active") { add(s.url); for (const record of users.get(s.id)) add(s.url, record); }
  return [...links.values()];
}

async function whyGone({ url, host }) { // "" when the link works
  if (await net.lookup(host).then(() => false, (e) => e.code === "ENOTFOUND")) return "the website address no longer exists";
  if (/^services\d\.arcgis\.com$/.test(host)) { // map layers answer "200 OK" even when they shut the public out
    const { error } = await (await get(`${url}?f=json`, { anyStatus: true })).json().catch(() => ({}));
    return error ? `the map now refuses the public (${plain(error.message)})` : "";
  }
  let r = await get(url, { method: "HEAD", anyStatus: true });
  if (r.status !== 200) { r = await get(url, { anyStatus: true, headers: { range: "bytes=0-2000" } }); await r.body?.cancel(); }
  if (r.status === 404 || r.status === 410) return "page not found";
  if (!r.ok) throw new CannotTell(`answered ${r.status}`);
  const front = new URL(r.url || url).pathname.replace(/index\.(php|html)$/, "").length <= 1;
  return r.redirected && new URL(url).pathname.length > 12 && front ? "they now lead to the front page" : "";
}

async function links({ records, sources, today, state }) {
  const all = collectLinks(records, sources), sites = groupBy(all, (l) => l.host), week = Math.floor(Date.parse(today) / (7 * DAY));
  const used = new Set(all.map((l) => l.id)), seen = Object.fromEntries(Object.entries(state.gone).filter(([id]) => used.has(id))); // forget links we dropped
  const dead = [], firstTime = [], unsure = new Map();
  let tried = 0, fine = 0;
  await Promise.all([...sites].map(async ([host, list]) => {
    const order = [...list].sort((a, b) => a.id.localeCompare(b.id)), from = (week * LINKS_PER_SITE) % order.length;
    const turn = [...order.slice(from), ...order.slice(0, from)].slice(0, LINKS_PER_SITE); // moves on every week, so each link gets a turn
    const again = order.filter((l) => seen[l.id] && !turn.includes(l)).slice(0, LINKS_PER_SITE);
    for (const link of [...turn, ...again]) {
      tried++;
      let why;
      try { why = await whyGone(link); } catch (error) {
        if (!(error instanceof CannotTell)) throw error;
        unsure.set(`${host} ${error.message}`, (unsure.get(`${host} ${error.message}`) ?? 0) + 1);
        if (/stay away|answered (401|403|406|429)/.test(error.message)) return; // refused: leave this site alone until next week
        continue;
      }
      if (!why) { fine++; delete seen[link.id]; continue; }
      seen[link.id] ??= today;
      (daysUntil(today, seen[link.id]) >= 6 ? dead : firstTime).push({ ...link, why }); // it must still be gone a week later
    }
  }));
  state.gone = Object.fromEntries(Object.entries(seen).slice(0, 200));
  const items = [...groupBy(dead, (d) => `${d.host} ${d.why}`).values()].map((group) => { // one line per site, however many links
    const { host, why, url } = group[0], total = sites.get(host).length, records = [...new Set(group.flatMap((d) => [...d.records]))];
    return {
      key: `link-${host}-${hash(why).slice(0, 6)}`, url,
      what: `Links to ${host} are dead: ${why}`,
      todo: `First seen on ${written(group.map((d) => seen[d.id]).sort()[0])}. We use ${total} link${total > 1 ? "s" : ""} there and found ${group.length} dead. Look for the same document at a new address or on web.archive.org. If you find it, give the link to a maintainer. If not, the fact must come down until it is confirmed again. Used in ${listed(records.map(named), 6) || "no record"}.`,
    };
  });
  return {
    saw: `${tried} of ${all.length} links tried, ${fine} fine, ${dead.length} dead, ${firstTime.length} dead for the first time${firstTime.length ? ` (${listed([...new Set(firstTime.map((d) => d.host))], 6)})` : ""}`,
    unsure: [...unsure].map(([why, n]) => `${why}${n > 1 ? ` (${n} times)` : ""}`), items,
  };
}

const CHECKS = {
  review: ["Review dates", reviewDates],
  dates: ["Dates inside our pages", datesRunningOut],
  electricity: ["Quirelco electricity rate", electricity],
  food: ["PSA food prices", food],
  psa: ["Other PSA tables", psaTables],
  philhealth: ["PhilHealth lists", philhealth],
  budget: ["National budget law", budgetLaw],
  dpwh: ["DPWH contracts", dpwhContracts],
  storms: ["Storms near Maddela", storms],
  closed: ["Closed websites", closedSites],
  links: ["Links", links],
};

export async function watch({ records, sources, state = {}, today = manilaDate(), only }) {
  state.gone ??= {}; state.broken ??= {};
  const items = [], log = [], skipped = [];
  for (const [id, [name, check]] of Object.entries(CHECKS)) {
    if (only && !only.includes(id)) continue;
    try {
      const { saw, unsure = [], items: found } = await check({ records, sources, today, state });
      items.push(...found.map((i) => ({ ...i, key: `${id}.${i.key}` }))); log.push({ name, ok: true, saw, unsure });
      delete state.broken[id];
    } catch (error) {
      const refused = error instanceof CannotTell;
      skipped.push(id);
      log.push({ name, ok: false, saw: refused ? `the site ${plain(error.message)}` : plain(error.message), unsure: [] });
      if (refused) { delete state.broken[id]; continue; } // silent: only the log says so
      state.broken[id] ??= today; // the site changed and our check no longer fits
      if (daysUntil(today, state.broken[id]) >= 20) items.push({ key: `${id}.broken`, what: `The automatic check "${name}" has not worked since ${written(state.broken[id])}`, todo: `Look at this source by hand for now. A maintainer repairs or removes the check. Reason: ${plain(error.message)}.` });
    }
  }
  return { today, items, log, state, skipped };
}

export const logLines = (log) => log.flatMap((l) => [`${l.ok ? "checked    " : "NOT CHECKED"} ${l.name}: ${l.saw}`, ...l.unsure.map((u) => `              cannot tell: ${u}`)]).join("\n");

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const option = (name) => process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
  const read = (name) => JSON.parse(readFileSync(`src/data/civic/${name}.json`, "utf8")), document = read("records"), out = option("write");
  const result = await watch({ records: document.records, sources: read("sources").sources, only: option("only")?.split(",") });
  console.log(logLines(result.log));
  console.log(result.items.length ? "\nFor a person:" : "\nNothing for a person.");
  for (const i of result.items) console.log(`- ${i.what}.\n  ${i.todo}${i.url ? `\n  ${i.url}` : ""}`);
  if (out) { // new numbers only. lastVerified, acceptedBy, acceptedAt and nextReviewOn stay for the reviewer.
    const proposals = result.items.filter((i) => i.propose);
    for (const i of proposals) i.propose(document.records.find((r) => r.id === i.record));
    if (proposals.length) writeFileSync(out, JSON.stringify(document, null, 2) + "\n");
    console.log(proposals.length ? `\nWrote new numbers to ${out}. Compare them with the source before you accept them.` : "\nNo new numbers to write.");
  }
}
