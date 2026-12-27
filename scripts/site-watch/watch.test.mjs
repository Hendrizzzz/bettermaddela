// Offline: the site and GitHub are stand-ins. Run with bun run test:site-watch.
import assert from "node:assert/strict";
import { test } from "node:test";
import { DIRECTORY_BOT_UA, lookAtSite, OG_IMAGE_LIMIT, robotsAllows, seriousHoles, SITE, syncIssue } from "./watch.mjs";

const NEW = "a".repeat(40), OLD = "b".repeat(40);
const OG_PATH = "/opengraph-image.png?abc123";
const OG_TAG = `<meta property="og:image" content="${SITE}${OG_PATH}"/>`;
const ROBOTS_OK = `User-Agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`;
const home = (commit, ogTag = OG_TAG) =>
  `<head>${ogTag}<link rel="stylesheet" href="/a.css"/></head><body><p>This is not an official government website.</p><script src="/b.js"></script><script>x("{\\"b\\":\\"${commit}\\"}")</script></body>`;

/** A healthy site, except for the paths given. */
const site = (changes = {}, seen = []) => async (url, init) => {
  seen.push({ url, ua: init?.headers?.["user-agent"] });
  const path = url.slice(SITE.length);
  const answer = {
    "/": () => new Response(home(NEW), { headers: { "x-safe": "yes" } }),
    "/budget/": () => new Response('<p>This is not an official site.</p><section id="national"></section>'),
    "/this-page-does-not-exist/": () => new Response("<p>BetterMaddela, not an official government website.</p>", { status: 404 }),
    [OG_PATH]: () => new Response(new Uint8Array(1024), { headers: { "content-type": "image/png" } }),
    "/robots.txt": () => new Response(ROBOTS_OK),
    "/sitemap.xml": () => new Response("<loc>".repeat(60)),
    ...changes,
  }[path];
  return answer ? answer(init) : new Response("not an official site");
};
const look = (changes, more, seen = []) =>
  lookAtSite({ fetch: site(changes, seen), headers: [{ key: "X-Safe", value: "yes" }], commit: NEW, ...more });

test("a healthy site is quiet and probes with BetterLGUDirectoryBot", async () => {
  const seen = [];
  assert.deepEqual(await look({}, {}, seen), { found: [], note: "" });
  const homeCall = seen.find((entry) => entry.url === `${SITE}/`);
  const ogCall = seen.find((entry) => entry.url === `${SITE}${OG_PATH}`);
  const budgetCall = seen.find((entry) => entry.url === `${SITE}/budget/`);
  const robotsCall = seen.find((entry) => entry.url === `${SITE}/robots.txt`);
  assert.equal(homeCall?.ua, DIRECTORY_BOT_UA);
  assert.equal(ogCall?.ua, DIRECTORY_BOT_UA);
  assert.equal(budgetCall?.ua, DIRECTORY_BOT_UA);
  assert.equal(robotsCall?.ua, DIRECTORY_BOT_UA);
});

test("og:image at the exact 400 KB ceiling and with reversed attributes passes", async () => {
  const reversed = `<meta content="${SITE}${OG_PATH}" property="og:image"/>`;
  const { found } = await look({
    "/": () => new Response(home(NEW, reversed), { headers: { "x-safe": "yes" } }),
    [OG_PATH]: () => new Response(new Uint8Array(OG_IMAGE_LIMIT), { headers: { "content-type": "image/jpeg" } }),
  });
  assert.deepEqual(found, []);
});

test("each problem is named once", async () => {
  const cases = [
    [{ "/contact/": () => new Response("", { status: 500 }) }, /^\/contact\/ answers 500/],
    [{ "/contact/": () => { throw new TypeError("down"); } }, /^\/contact\/ gave no answer/],
    [{ "/services/": () => new Response("Official Portal") }, /^\/services\/ does not say/],
    [{ "/a.css": () => new Response("", { status: 404 }) }, /^\/a\.css answers 404/],
    [{ "/": () => new Response(home(OLD), { headers: { "x-safe": "yes" } }) }, /still shows version bbbbbbb/],
    [{ "/": () => new Response(home(NEW)) }, /without the X-Safe header/],
    [{ "/": () => new Response(home(NEW), { headers: { "x-safe": "yes", "x-robots-tag": "noindex" } }) }, /stay away/],
    [{ "/": (init) => (init?.headers?.["user-agent"] === DIRECTORY_BOT_UA ? new Response("Blocked", { status: 403 }) : new Response(home(NEW), { headers: { "x-safe": "yes" } })) }, /^\/ answers 403/],
    [{ "/": () => new Response(home(NEW, ""), { headers: { "x-safe": "yes" } }) }, /does not name an og:image/],
    [{ [OG_PATH]: () => new Response("", { status: 404 }) }, /^\/opengraph-image\.png\?abc123 answers 404/],
    [{ [OG_PATH]: () => new Response("<html>not image</html>", { headers: { "content-type": "text/html" } }) }, /not sent as a picture/],
    [{ [OG_PATH]: () => new Response("", { headers: { "content-type": "image/png" } }) }, /is empty/],
    [{ [OG_PATH]: () => new Response(new Uint8Array(OG_IMAGE_LIMIT + 1), { headers: { "content-type": "image/png" } }) }, /over the 409600 byte limit/],
    [{ "/robots.txt": () => new Response("", { status: 404 }) }, /^\/robots\.txt answers 404/],
    [{ "/robots.txt": () => new Response("User-Agent: *\nAllow: /\n") }, /does not list sitemap\.xml/],
    [{ "/robots.txt": () => new Response(`User-Agent: *\nDisallow: /\nSitemap: ${SITE}/sitemap.xml\n`) }, /disallows \/ for \*/],
    [{ "/robots.txt": () => new Response(`User-Agent: *\nAllow: /\n\nUser-Agent: BetterLGUDirectoryBot\nDisallow: /\nSitemap: ${SITE}/sitemap.xml\n`) }, /disallows \/ for BetterLGUDirectoryBot/],
    [{ "/robots.txt": () => new Response(`User-Agent: *\nDisallow: /budget/\nSitemap: ${SITE}/sitemap.xml\n`) }, /disallows \/budget\/ for \*/],
    [{ "/robots.txt": () => new Response(`User-Agent: *\nAllow: /\n\nUser-Agent: BetterLGUDirectoryBot\nDisallow: /budget/\nSitemap: ${SITE}/sitemap.xml\n`) }, /disallows \/budget\/ for BetterLGUDirectoryBot/],
    [{ "/this-page-does-not-exist/": () => new Response("home") }, /answers 200 instead of 404/],
    [{ "/this-page-does-not-exist/": () => new Response("404: NOT_FOUND", { status: 404 }) }, /BetterMaddela's own not-found page/],
    [{ "/budget/": () => new Response("", { status: 500 }) }, /^\/budget\/ answers 500/],
    [{ "/budget/": (init) => (init?.headers?.["user-agent"] === DIRECTORY_BOT_UA ? new Response("Blocked", { status: 403 }) : new Response('<p>This is not an official site.</p><section id="national"></section>')) }, /^\/budget\/ answers 403/],
    [{ "/budget/": () => new Response("<p>This is not an official site.</p>") }, /national budget section/],
    [{ "/budget/": () => new Response('<section id="national"></section>') }, /^\/budget\/ does not say/],
    [{ "/sitemap.xml": () => new Response("<loc>") }, /fewer than 50/],
  ];
  for (const [changes, wanted] of cases) {
    const { found } = await look(changes);
    assert.equal(found.length, 1, found.join());
    assert.match(found[0], wanted);
  }
});

test("robotsAllows honors wildcard, specific bot overrides, and longest match", () => {
  assert.equal(robotsAllows("User-Agent: *\nAllow: /\n", "/", "*"), true);
  assert.equal(robotsAllows("User-Agent: *\nDisallow: /\n", "/", "*"), false);
  assert.equal(robotsAllows("User-Agent: *\nDisallow: /\n", "/", "BetterLGUDirectoryBot"), false);
  assert.equal(robotsAllows("User-Agent: *\nAllow: /\nUser-Agent: BetterLGUDirectoryBot\nDisallow: /\n", "/", "*"), true);
  assert.equal(robotsAllows("User-Agent: *\nAllow: /\nUser-Agent: BetterLGUDirectoryBot\nDisallow: /\n", "/", "BetterLGUDirectoryBot"), false);
  assert.equal(robotsAllows("User-Agent: Googlebot\nUser-Agent: betterlgudirectorybot\nDisallow: /\n", "/", "BetterLGUDirectoryBot"), false);
  assert.equal(robotsAllows("User-Agent: *\nDisallow: /private/\n", "/", "BetterLGUDirectoryBot"), true);
  assert.equal(robotsAllows("User-Agent: *\nDisallow:\n", "/", "BetterLGUDirectoryBot"), true);
  assert.equal(robotsAllows("User-Agent: *\nDisallow: /\nAllow: /\n", "/", "*"), true);
});

test("a page that does not name its commit is not a problem", async () => {
  const { found, note } = await look({ "/": () => new Response(home("build-1"), { headers: { "x-safe": "yes" } }) });
  assert.deepEqual(found, []);
  assert.match(note, /cannot tell/);
});

test("packages: only high and critical holes, and no outside text", () => {
  const audit = { next: [{ severity: "high", title: "@everyone" }, { severity: "critical" }], sharp: [{ severity: "moderate" }], "<img>@a": [{ severity: "high" }] };
  assert.deepEqual(seriousHoles(audit), ["next: 1 critical, 1 high", "img a: 0 critical, 1 high"]);
  assert.deepEqual(seriousHoles({}), []);
});

test("one issue: opens, stays quiet, tells what is new, closes, opens again, and respects a person", async () => {
  const issues = [{ number: 1, title: "T", user: { login: "a-stranger" }, state: "open", body: "" }], calls = [];
  const api = async (method, path, payload) => {
    if (method === "GET") return issues;
    calls.push(path.endsWith("/comments") ? "comment" : method);
    if (path.endsWith("/comments")) return;
    if (method === "POST") issues.push({ number: 2, user: { login: "github-actions[bot]" }, state: "open", ...payload });
    else Object.assign(issues.find((item) => path.endsWith(`/${item.number}`)), payload);
  };
  const run = async (...found) => { calls.length = 0; await syncIssue({ api, repo: "o/r", title: "T", help: "H", found }); return calls.join(); };
  assert.equal(await run(), "");
  assert.equal(await run("a"), "POST");
  assert.equal(await run("a"), "");
  assert.equal(await run("a", "b"), "PATCH,comment");
  assert.equal(await run("b"), "PATCH");
  issues[1].state = "closed"; // a person closed it
  assert.equal(await run("b"), "");
  assert.equal(await run(), "PATCH");
  assert.equal(issues[1].state, "closed");
  assert.equal(await run("a"), "PATCH,comment");
  assert.equal(issues[1].state, "open");
  assert.equal(issues[0].body, "");
});
