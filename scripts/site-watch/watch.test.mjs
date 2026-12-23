// Offline: the site and GitHub are stand-ins. Run with bun run test:site-watch.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lookAtSite, seriousHoles, SITE, syncIssue } from "./watch.mjs";

const NEW = "a".repeat(40), OLD = "b".repeat(40);
const home = (commit) => `<p>This is not an official government website.</p><link rel="stylesheet" href="/a.css"/><script src="/b.js"></script><script>x("{\\"b\\":\\"${commit}\\"}")</script>`;
/** A healthy site, except for the paths given. */
const site = (changes = {}) => async (url) => {
  const path = url.slice(SITE.length);
  const answer = {
    "/": () => new Response(home(NEW), { headers: { "x-safe": "yes" } }),
    "/this-page-does-not-exist/": () => new Response("", { status: 404 }),
    "/opengraph-image.png": () => new Response("", { headers: { "content-type": "image/png" } }),
    "/sitemap.xml": () => new Response("<loc>".repeat(60)),
    ...changes,
  }[path];
  return answer ? answer() : new Response("not an official site");
};
const look = (changes, more) => lookAtSite({ fetch: site(changes), headers: [{ key: "X-Safe", value: "yes" }], commit: NEW, ...more });

test("a healthy site is quiet", async () => assert.deepEqual(await look(), { found: [], note: "" }));

test("each problem is named once", async () => {
  const cases = [
    [{ "/contact/": () => new Response("", { status: 500 }) }, /^\/contact\/ answers 500/],
    [{ "/contact/": () => { throw new TypeError("down"); } }, /^\/contact\/ gave no answer/],
    [{ "/services/": () => new Response("Official Portal") }, /^\/services\/ does not say/],
    [{ "/a.css": () => new Response("", { status: 404 }) }, /^\/a\.css answers 404/],
    [{ "/": () => new Response(home(OLD), { headers: { "x-safe": "yes" } }) }, /still shows version bbbbbbb/],
    [{ "/": () => new Response(home(NEW)) }, /without the X-Safe header/],
    [{ "/": () => new Response(home(NEW), { headers: { "x-safe": "yes", "x-robots-tag": "noindex" } }) }, /stay away/],
    [{ "/this-page-does-not-exist/": () => new Response("home") }, /answers 200 instead of 404/],
    [{ "/opengraph-image.png": () => new Response("") }, /not sent as a picture/],
    [{ "/sitemap.xml": () => new Response("<loc>") }, /fewer than 50/],
  ];
  for (const [changes, wanted] of cases) {
    const { found } = await look(changes);
    assert.equal(found.length, 1, found.join());
    assert.match(found[0], wanted);
  }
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
