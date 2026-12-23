// Keeps one GitHub issue in step with what watch.mjs found. Comments only when a line is new.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { logLines, watch } from "./watch.mjs";

export const TITLE = "Facts on the site that need a look", BOT = "github-actions[bot]";
const safeKey = (key) => key.replace(/[^\w.-]/g, "-");
const safeUrl = (url) => new URL(url).href.replace(/[()]/g, (c) => (c === "(" ? "%28" : "%29"));

export function readBody(body) {
  let state = {};
  try { state = JSON.parse((body ?? "").match(/^<!-- state (\{.*\}) -->/)?.[1] ?? "{}"); } catch { /* start fresh */ }
  const lines = [...(body ?? "").matchAll(/^- \[([ xX])\] .*<!-- key ([\w.-]+) -->\r?$/gm)];
  return { state, lines: lines.map((m) => ({ key: m[2], text: m[0] })), keys: lines.map((m) => m[2]), ticked: lines.filter((m) => m[1] !== " ").map((m) => m[2]) };
}

export function writeBody({ today, items, log, state }, ticked = [], kept = []) {
  return [
    `<!-- state ${JSON.stringify(state)} -->`, // first, so a cut at the end never loses it
    ...(items.length + kept.length ? [
      "A weekly check found the things below. **Nothing on the site changes by itself.** A person opens the source, and a maintainer reviews every change before it is published.", "",
      "You do not need to write code to help. Pick a line, do what it says, and write what you saw in a comment, with the link.", "",
      "Maintainers can tick a box to stop hearing about a line. A line goes away by itself once the site is right.", "",
      ...items.map((i) => `- [${ticked.includes(safeKey(i.key)) ? "x" : " "}] **${i.what}.** ${i.todo}${i.url ? ` [Open the source](${safeUrl(i.url)})` : ""} <!-- key ${safeKey(i.key)} -->`),
      ...kept.map((l) => l.text),
    ] : ["The weekly check found nothing that needs a person."]),
    "", `<details><summary>What was checked on ${today}</summary>`, "",
    ...log.map((l) => `- ${l.ok ? "" : "Not checked. "}${l.name}: ${l.saw}.${l.unsure.length ? ` Could not tell: ${l.unsure.join("; ")}.` : ""}`),
    "", "</details>",
  ].join("\n").slice(0, 60_000); // GitHub allows 65,536
}

export async function syncIssue({ api, repo, run }) {
  // Only an issue made by GitHub's own bot counts. Anyone can open one with the same title.
  const all = await api("GET", `/repos/${repo}/issues?state=all&creator=${encodeURIComponent(BOT)}&per_page=100`);
  const issue = all.find((i) => i.user?.login === BOT && i.title === TITLE && !i.pull_request);
  const before = readBody(issue?.body), result = await run(before.state);
  // A site that did not answer this week changes nothing: its old lines stay as they were.
  const kept = before.lines.filter(({ key }) => result.skipped.includes(key.split(".")[0]) && !key.endsWith(".broken"));
  const body = writeBody(result, before.ticked, kept);
  const fresh = result.items.filter((i) => !before.keys.includes(safeKey(i.key)));
  if (!issue) {
    await api("POST", `/repos/${repo}/issues`, { title: TITLE, body, assignees: [repo.split("/")[0]] });
    return { did: "opened", fresh: fresh.length, result };
  }
  const state = [...result.items.map((i) => safeKey(i.key)), ...kept.map((l) => l.key)].some((key) => !before.ticked.includes(key)) ? "open" : "closed";
  await api("PATCH", `/repos/${repo}/issues/${issue.number}`, { body, state });
  if (fresh.length) await api("POST", `/repos/${repo}/issues/${issue.number}/comments`, { body: `New this week:\n\n${fresh.map((i) => `- ${i.what}.`).join("\n")}\n\nWhat to do is in the list at the top.` });
  return { did: fresh.length ? "updated, with a comment" : "updated, no comment", fresh: fresh.length, state, result };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo } = process.env;
  const read = (name) => JSON.parse(readFileSync(`src/data/civic/${name}.json`, "utf8"));
  const api = async (method, path, payload) => {
    const response = await fetch(`https://api.github.com${path}`, {
      method, redirect: "error", body: payload && JSON.stringify(payload),
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "data-freshness" },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${method} ${path.split("?")[0]}`);
    return response.json();
  };
  const done = await syncIssue({ api, repo, run: (state) => watch({ records: read("records").records, sources: read("sources").sources, state }) });
  console.log(`${logLines(done.result.log)}\n\nIssue ${done.did}. Lines: ${done.result.items.length}, new: ${done.fresh}.`);
}
