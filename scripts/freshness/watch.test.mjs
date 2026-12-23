// Offline: every site here is a stand-in. Run with bun run test:freshness.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { readBody, syncIssue, TITLE, writeBody } from "./issue.mjs";
import { distanceToPath, net, plain, robotsAllows, watch } from "./watch.mjs";

let visits = [];
/** pages: [part of the address, (url, options) => Response or value] */
function internet(pages, { missingHosts = [] } = {}) {
  visits = [];
  net.gap = 0;
  net.lookup = async (host) => { if (missingHosts.includes(host)) throw Object.assign(new Error(), { code: "ENOTFOUND" }); };
  net.fetch = async (url, options) => {
    if (url.endsWith("/robots.txt")) return new Response("", { status: 404 });
    visits.push(url);
    const page = pages.find(([part]) => url.includes(part));
    if (!page) return new Response("", { status: 403 });
    const answer = page[1](url, options);
    return answer instanceof Response ? answer : new Response(typeof answer === "string" ? answer : JSON.stringify(answer));
  };
}
const record = (id, data, more) => ({ id, label: `Label of ${id}`, data, sourceIds: [], lastVerified: "2026-12-01", nextReviewOn: "2027-06-01", ...more });
const source = (id, url, more) => ({ id, title: id, url, sourceState: "active", verifiedAt: "2026-12-01", ...more });
const run = (options) => watch({ records: [], sources: [], today: "2026-12-28", ...options });

test("robots rules", () => {
  assert.equal(robotsAllows("User-agent: *\nDisallow: /", "/x"), false);
  assert.equal(robotsAllows("User-agent: OtherBot\nDisallow: /\n\nUser-agent: *\nAllow: /", "/x"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /data*\nAllow: /data/open/", "/data/open/a"), true);
  assert.equal(robotsAllows("User-agent: *\nDisallow: /data*", "/data/a"), false);
});

test("review dates: due, late, and quiet", async () => {
  const records = [record("a", {}, { nextReviewOn: "2027-01-05" }), record("b", {}, { nextReviewOn: "2026-12-27" }), record("c", {})];
  const { items } = await run({ records, only: ["review"] });
  assert.deepEqual(items.map((i) => i.key), ["review.late-2026-12-27", "review.due-2027-01-05"]);
});

test("dates inside records: any field name, and a calendar only when it runs out", async () => {
  const records = [
    record("clinic", { list: [{ anyName: "2027-01-05" }, { publishedAt: "2026-11-30" }] }),
    record("calendar", { days: ["2026-12-30", "2027-01-02", "2027-01-04", "2027-05-01"] }),
  ];
  const { items } = await run({ records, only: ["dates"] });
  assert.deepEqual(items.map((i) => i.key), ["dates.date-clinic-2027-01-05"]);
});

test("electricity: speaks for a new sheet, quiet once we cite it, even under its original name", async () => {
  internet([["quirelco.com", () => [
    { id: 9, date: "2026-12-21T10:01:00", source_url: "https://quirelco.com/wp-content/uploads/2026/12/Dec_GC-scaled.jpg" },
    { id: 8, date: "2026-12-21T10:00:00", source_url: "https://quirelco.com/wp-content/uploads/2026/12/Dec_UR-scaled.jpg" },
    { id: 5, date: "2026-11-30T10:00:00", source_url: "https://quirelco.com/wp-content/uploads/2026/11/nov.jpg" }]]]);
  const records = [record("quirelco-residential-rate-2022-2026", { latest: { month: "2026-11" } })], only = ["electricity"];
  const november = source("nov", "https://quirelco.com/wp-content/uploads/2026/11/nov.jpg");
  assert.equal((await run({ records, sources: [november], only })).items[0].key, "electricity.rate-9");
  const december = source("dec", "https://quirelco.com/wp-content/uploads/2026/12/Dec_UR.jpg");
  assert.deepEqual((await run({ records, sources: [november, december], only })).items, []);
});

test("food: finds a new month and a corrected price, proposes both, leaves the review fields alone", async () => {
  const names = { "0042M4ARN01": ["RICE, REGULAR-MILLED, 1 KG", "RICE, WELL-MILLED, 1 KG"], "0042M4ARN09": ["FRESH PORK, KASIM, 1 KG"], "0042M4ARN10": ["FRESH CHICKEN, FULLY DRESSED, BROILER, 1 KG", "FRESH EGG, CHICKEN, MEDIUM, 1 PC"], "0042M4ARN11": ["FRESH FISH, TILAPIA, MEDIUM, 1 KG"] };
  const months = ["October", "November", "December"];
  internet([["openstat", (url, options) => {
    const list = names[url.match(/0042M4ARN\d\d/)[0]];
    if (options.method !== "POST") return { variables: [{ code: "Commodity", values: list.map((_, i) => `${i}`), valueTexts: list }, { code: "Year", values: ["7", "8"], valueTexts: ["2025", "2026"] }, { code: "Period", values: ["0", "1", "2"], valueTexts: months }] };
    return { data: list.flatMap((_, c) => months.map((m, p) => ({ key: ["025700000", `${c}`, "8", `${p}`], values: [m === "December" ? ".." : m === "November" ? "20" : "10"] }))) };
  }]]);
  const row = { regularMilledRiceKg: 10, wellMilledRiceKg: 10, porkKasimKg: 10, dressedChickenKg: 10, mediumEggPiece: 10, tilapiaKg: 9 };
  const draft = record("quirino-retail-food-prices-2018-2026", { annual: [{ year: 2025, ...row }], monthly: [{ month: "2026-10", ...row }] }, { effectiveTo: "2026-10-31", acceptedBy: "someone" });
  const { items } = await run({ records: [draft], only: ["food"] });
  assert.equal(items.length, 2);
  for (const item of items) item.propose(draft);
  assert.deepEqual(draft.data.monthly.map((m) => [m.month, m.tilapiaKg]), [["2026-10", 10], ["2026-11", 20]]);
  assert.equal(draft.effectiveTo, "2026-11-30");
  assert.deepEqual([draft.acceptedBy, draft.lastVerified, draft.nextReviewOn], ["someone", "2026-12-01", "2027-06-01"]);
});

test("storms: measures the path and names only the ones we lack", async () => {
  assert.ok(Math.abs(distanceToPath([0, 0], [{ lat: 1, lon: -1 }, { lat: 1, lon: 1 }]) - 110.57) < 0.01);
  const line = (id, lat, lon) => `${id},1,WP,x,2026-12-01 00:00:00,NR,${lat},${lon}`;
  const csv = ["cut", line("2026001N10100", 0, 0), line("2026330N10130", 16.4, 122.5), line("2026330N10130", 16.4, 121), line("2026331N10130", 16.4, 122.5), line("2026331N10130", 16.4, 121), line("2026332N10130", 25, 130)].join("\n");
  internet([["package_show", () => ({ result: { resources: [{ name: "all_v04r01.csv", download_url: "https://data.humdata.org/file.csv" }] } })], ["file.csv", () => new Response(csv, { status: 206 })]]);
  const records = [record("maddela-storm-tracks-within-50km", { referencePoint: { latitude: 16.34, longitude: 121.68 }, storms: [{ ibtracsId: "2026330N10130" }] })];
  assert.deepEqual((await run({ records, only: ["storms"] })).items.map((i) => i.key), ["storms.storm-2026331N10130"]);
});

test("links: hundreds on one dead site are a few visits and one line, and only after a week", async () => {
  internet([["papers.example", () => new Response("", { status: 404 })], ["good.example", () => "fine"]]);
  const records = [record("ordinances", { list: Array.from({ length: 300 }, (_, i) => ({ url: `https://papers.example/file-number-${i}` })) }), record("other", { url: "https://good.example/page" })];
  const first = await run({ records, only: ["links"] });
  assert.deepEqual(first.items, []);
  const visited = visits.filter((v) => v.includes("papers.example")).length;
  assert.ok(visited <= 10, `${visited} visits`); // five links, each tried twice
  const second = await run({ records, only: ["links"], state: first.state, today: "2027-01-04" });
  assert.equal(second.items.length, 1);
  assert.match(second.items[0].todo, /We use 300 links/);
  internet([["example", () => "fine"]]);
  let state = second.state;
  for (const today of ["2027-01-11", "2027-01-18", "2027-01-25"]) ({ state } = await run({ records, only: ["links"], state, today }));
  assert.deepEqual(state.gone, {});
});

test("links: a refusal is left alone and stays silent, a vanished address is not", async () => {
  internet([["shut.example", () => new Response("", { status: 403 })]], { missingHosts: ["vanished.example"] });
  const sources = [1, 2, 3].map((n) => source(`s${n}`, `https://shut.example/${n}`)).concat(source("v", "https://vanished.example/a"));
  const first = await run({ sources, only: ["links"] }), second = await run({ sources, only: ["links"], state: first.state, today: "2027-01-04" });
  assert.equal(visits.length, 4); // one link per week, asked twice
  assert.deepEqual(second.items.map((i) => i.key.slice(0, 27)), ["links.link-vanished.example"]);
});

test("a changed site is reported after three weeks, a refusal never", async () => {
  const sources = [source("list", "https://www.philhealth.gov.ph/partners/providers/facilities/accredited/HOSP_093026.pdf")], only = ["philhealth"];
  internet([["philhealth", () => "a new page without lists"]]);
  const first = await run({ sources, only });
  assert.deepEqual(first.items, []);
  assert.equal((await run({ sources, only, state: first.state, today: "2027-01-18" })).items[0].key, "philhealth.broken");
  internet([]);
  assert.deepEqual((await run({ sources, only, state: { broken: { philhealth: "2026-12-01" } } })).items, []);
});

test("our real records: every check copes when all sites refuse, and when a record is gone", async () => {
  const read = (name) => JSON.parse(readFileSync(new URL(`../../src/data/civic/${name}.json`, import.meta.url), "utf8"));
  internet([]);
  const real = await run({ records: read("records").records, sources: read("sources").sources });
  assert.deepEqual(real.state.broken, {});
  assert.deepEqual(real.items.filter((i) => !/^(review|dates)\./.test(i.key)), []);
  const other = await run({ records: [record("something-new", { any: [{ shape: null }] })], sources: [{ id: "report", documentType: "community-report", sourceState: "active", verifiedAt: "2026-12-01" }] });
  assert.deepEqual([other.items, other.state.broken], [[], {}]);
});

test("text from other sites cannot mention people, add markup, or end the hidden notes", () => {
  assert.doesNotMatch(plain("@everyone <img src=x> [x](y) `#1` -->"), /[@<>[\]`#]/);
  const body = writeBody({ today: "2026-12-28", log: [], state: {}, items: [{ key: "a --> <b>", what: "x", todo: "y", url: "https://e.example/a) [x](https://bad.example" }] });
  assert.deepEqual(readBody(body).keys, ["a------b-"]);
  assert.equal(body.split("](").length, 2); // the one link we wrote
});

test("one issue: opened once, quiet without news, ticks kept, strangers ignored, closed when empty", async () => {
  const issues = [{ number: 1, title: TITLE, user: { login: "stranger" }, body: '<!-- state {"gone":{"x":"y"}} -->' }], comments = [];
  const api = async (method, path, payload) => {
    if (method === "GET") return issues;
    if (path.endsWith("/issues")) issues.push({ number: 2, state: "open", user: { login: "github-actions[bot]" }, ...payload });
    else if (path.endsWith("/comments")) comments.push(payload.body);
    else Object.assign(issues.find((i) => path.endsWith(`/${i.number}`)), payload);
    return {};
  };
  let given, skipped = [];
  const go = (...keys) => syncIssue({ api, repo: "o/r", run: async (state) => { given = state; return { today: "2026-12-28", items: keys.map((key) => ({ key, what: `What ${key}`, todo: "Do." })), log: [], state: { gone: { kept: "2026-12-21" } }, skipped }; } });
  assert.equal((await go("a")).did, "opened");
  assert.deepEqual(given, {});
  await go("a");
  assert.deepEqual(given, { gone: { kept: "2026-12-21" } });
  assert.deepEqual([issues.length, comments.length], [2, 0]);
  issues[1].body = issues[1].body.replace("- [ ] **What a", "- [x] **What a");
  assert.equal((await go("a")).state, "closed");
  assert.equal((await go("a", "b")).state, "open");
  assert.equal(comments.length, 1);
  assert.doesNotMatch(comments[0], /What a/);
  assert.deepEqual(readBody(issues[1].body).ticked, ["a"]);
  skipped = ["b"]; // the site behind b does not answer: its line stays, without a new comment when it answers again
  assert.equal((await go("a")).state, "open");
  assert.match(issues[1].body, /What b/);
  skipped = [];
  await go("a", "b");
  assert.equal(comments.length, 1);
  assert.equal((await go()).state, "closed");
  assert.equal(comments.length, 1);
});
