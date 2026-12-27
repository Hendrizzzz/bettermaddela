// Looks at the live site and at the packages it is built with, and keeps one GitHub issue for each.
// Facts and their sources belong to scripts/freshness. See docs/operations/SITE_HEALTH.md.
// By hand, without GitHub: bun run site-watch
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { BOT } from "../freshness/issue.mjs";
import { plain } from "../freshness/watch.mjs";

export const SITE = "https://bettermaddela.vercel.app";
export const DIRECTORY_BOT = "BetterLGUDirectoryBot";
export const DIRECTORY_BOT_UA = "BetterLGUDirectoryBot/1.0 (+https://lgu.bettergov.ph)";
export const OG_IMAGE_LIMIT = 400 * 1024;
const BROWSER_UA = "Mozilla/5.0";
const PAGES = ["/contact/", "/services/", "/statistics/", "/government/barangays/dipintin/", "/sources/"];

const unescapeHtml = (value) =>
  value
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");

function findOgImage(html) {
  const head = /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(html)?.[1] ?? html;
  for (const [tag] of head.matchAll(/<meta\b[^>]*>/gi)) {
    const attrs = {};
    for (const [, name, dq, sq] of tag.matchAll(/\s([a-zA-Z0-9:-]+)=(?:"([^"]*)"|'([^']*)')/g)) {
      attrs[name.toLowerCase()] = unescapeHtml(dq ?? sq ?? "");
    }
    if (attrs.property?.toLowerCase() === "og:image" && attrs.content?.trim()) return attrs.content.trim();
  }
  return "";
}

/** Whether robots.txt lets userAgent fetch path (RFC 9309 group matching, longest-match wins). */
export function robotsAllows(text, path, userAgent = "*") {
  const target = userAgent.toLowerCase().split("/")[0];
  const groups = [];
  let current = null;
  for (const line of text.replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const [, field, raw] = line.replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i) ?? [];
    if (!field) continue;
    const key = field.toLowerCase();
    if (key === "user-agent") {
      if (!current || current.hasDirective) {
        current = { agents: [], rules: [], hasDirective: false };
        groups.push(current);
      }
      if (raw) current.agents.push(raw.toLowerCase().split("/")[0]);
    } else if ((key === "allow" || key === "disallow") && current) {
      current.hasDirective = true;
      if (raw) current.rules.push({ allow: key === "allow", pattern: raw });
    }
  }
  const matched = target !== "*" ? groups.filter((g) => g.agents.includes(target)) : [];
  const applicable = matched.length > 0 ? matched : groups.filter((g) => g.agents.includes("*"));
  let best = { length: -1, allow: true };
  for (const group of applicable) {
    for (const rule of group.rules) {
      const regex = new RegExp("^" + rule.pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$"));
      if (regex.test(path) && (rule.pattern.length > best.length || (rule.pattern.length === best.length && rule.allow))) {
        best = { length: rule.pattern.length, allow: rule.allow };
      }
    }
  }
  return best.allow;
}

/** What is wrong with the live site right now. headers: what vercel.json promises. commit: what should be live, if known. */
export async function lookAtSite({ fetch, headers = [], commit }) {
  const found = [];
  let note = "";
  const get = (target, ua = BROWSER_UA) =>
    fetch(target.startsWith("https://") ? target : SITE + target, {
      headers: { "user-agent": ua },
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
    });
  const check = async (target, status, test, ua = BROWSER_UA) => {
    const label = target.startsWith(SITE) ? target.slice(SITE.length) || "/" : target;
    try {
      const response = await get(target, ua);
      const problem = response.status === status ? await test?.(response) : `answers ${response.status} instead of ${status}`;
      if (problem) found.push(`${label} ${problem}`);
    } catch (error) { found.push(`${label} gave no answer (${error.name})`); }
  };
  const page = (text) => (/not an official/i.test(text) ? null : "does not say that this is not an official website");

  await check("/", 200, async (response) => {
    const text = await response.text();
    for (const { key, value } of headers) if (response.headers.get(key) !== value) found.push(`/ is sent without the ${key} header from vercel.json`);
    if (/noindex/i.test(response.headers.get("x-robots-tag") ?? "")) found.push("/ tells search engines to stay away");
    const files = [...new Set([...text.matchAll(/<(?:script|link)\b[^>]*?\s(?:src|href)="(\/[^"]+\.(?:js|css)[^"]*)"/g)].map((match) => match[1].replaceAll("&amp;", "&")))];
    if (files.length === 0) found.push("/ loads no scripts or styles");
    for (const file of files) await check(file, 200);
    // next.config.mjs puts the commit in the page when Vercel gives it to the build.
    const built = /\\"b\\":\\"([0-9a-f]{40})\\"/.exec(text)?.[1];
    if (commit && !built) note = "the page does not name its commit, so we cannot tell if it is the newest";
    else if (commit && built !== commit) found.push(`/ still shows version ${built.slice(0, 7)}, but main is at ${commit.slice(0, 7)}. Look for a failed deployment in Vercel`);

    const ogImage = findOgImage(text);
    if (!ogImage) {
      found.push("/ does not name an og:image preview picture");
    } else {
      let ogUrl;
      try { ogUrl = new URL(ogImage, SITE); } catch { found.push("/ has an invalid og:image address"); }
      if (ogUrl && ogUrl.protocol !== "https:") {
        found.push("/ og:image does not use https");
      } else if (ogUrl) {
        await check(ogUrl.href, 200, async (imageResponse) => {
          const type = imageResponse.headers.get("content-type") ?? "";
          if (!/^image\//i.test(type)) {
            await imageResponse.body?.cancel();
            return "is not sent as a picture, so shared links have no preview";
          }
          const bytes = (await imageResponse.arrayBuffer()).byteLength;
          if (bytes === 0) return "is empty, so shared links have no preview";
          if (bytes > OG_IMAGE_LIMIT) return `is ${bytes} bytes, over the ${OG_IMAGE_LIMIT} byte limit`;
          return null;
        }, DIRECTORY_BOT_UA);
      }
    }
    return page(text);
  }, DIRECTORY_BOT_UA);

  for (const path of PAGES) await check(path, 200, async (response) => page(await response.text()));
  await check("/budget/", 200, async (response) => {
    const text = await response.text();
    return page(text) ?? (/\bid="national"/.test(text) ? null : "does not show the national budget section");
  }, DIRECTORY_BOT_UA);
  await check("/this-page-does-not-exist/", 404, async (response) => {
    const text = await response.text();
    return /not an official|bettermaddela/i.test(text) ? null : "does not show BetterMaddela's own not-found page";
  });
  await check("/robots.txt", 200, async (response) => {
    const text = await response.text();
    if (!/^\s*sitemap\s*:\s*\S*sitemap\.xml\b/im.test(text)) return "does not list sitemap.xml";
    for (const targetPath of ["/", "/budget/"]) {
      if (!robotsAllows(text, targetPath, "*")) return `disallows ${targetPath} for *`;
      if (!robotsAllows(text, targetPath, DIRECTORY_BOT)) return `disallows ${targetPath} for ${DIRECTORY_BOT}`;
    }
    return null;
  }, DIRECTORY_BOT_UA);
  await check("/sitemap.xml", 200, async (response) => ((await response.text()).split("<loc>").length > 50 ? null : "lists fewer than 50 pages"));
  return { found, note };
}

/** Packages with a high or critical hole. Names and counts only: the descriptions come from outside. */
export function seriousHoles(audit) {
  return Object.entries(audit).flatMap(([name, list]) => {
    const count = (level) => list.filter((hole) => hole.severity === level).length;
    return count("critical") + count("high") ? [`${plain(name)}: ${count("critical")} critical, ${count("high")} high`] : [];
  });
}

/** One issue for each topic. It speaks only when something changed, and closes itself when all is well. */
export async function syncIssue({ api, repo, title, help, found }) {
  const all = await api("GET", `/repos/${repo}/issues?state=all&creator=${encodeURIComponent(BOT)}&per_page=100`);
  const issue = all.find((item) => item.user?.login === BOT && item.title === title && !item.pull_request);
  const body = found.length ? `${found.map((item) => `- ${item}`).join("\n")}\n\n${help}` : "All is well.";
  if (!issue) {
    if (found.length) await api("POST", `/repos/${repo}/issues`, { title, body, assignees: [repo.split("/")[0]] });
    return found.length ? "opened" : "nothing to say";
  }
  const before = (issue.body ?? "").replaceAll("\r", "").trim();
  if (before === body) return "no change"; // also when a person closed it: they have seen this
  await api("PATCH", `/repos/${repo}/issues/${issue.number}`, { body, state: found.length ? "open" : "closed" });
  const fresh = found.filter((item) => !before.split("\n").includes(`- ${item}`));
  if (fresh.length) await api("POST", `/repos/${repo}/issues/${issue.number}/comments`, { body: `New:\n\n${fresh.map((item) => `- ${item}`).join("\n")}` });
  return found.length ? "updated" : "closed";
}

export const TOPICS = {
  site: { title: "The live site has a problem", help: "Found by the automatic site check. This issue closes itself when all is well again. What to do: docs/operations/SITE_HEALTH.md." },
  packages: { title: "Packages with a serious security hole", help: "Found by `bun audit`. What to do: docs/operations/SITE_HEALTH.md. This issue closes itself when the holes are gone." },
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_EVENT_NAME: event } = process.env;
  const site = async () => {
    const promised = existsSync("vercel.json") ? JSON.parse(readFileSync("vercel.json", "utf8")).headers?.find((rule) => rule.source === "/(.*)")?.headers : [];
    const [sha, time] = execFileSync("git", ["log", "-1", "--format=%H %ct"], { encoding: "utf8" }).trim().split(" ");
    const settled = Date.now() / 1000 - time > 3600; // a new commit needs time to go live
    const look = () => lookAtSite({ fetch, headers: promised, commit: token && settled ? sha : undefined });
    const first = await look();
    if (first.found.length === 0 || !token) return first;
    await new Promise((done) => setTimeout(done, 90_000)); // a short hiccup is not news
    return look();
  };
  const packages = () => {
    // bun audit ends with 1 when it finds something, so read what it printed either way.
    let text;
    try { text = execFileSync("bun", ["audit", "--json"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }); } catch (error) { text = error.stdout; }
    return { found: seriousHoles(JSON.parse(text)) }; // no answer from the package service fails the run, and GitHub mails that
  };
  const api = async (method, path, payload) => {
    const response = await fetch(`https://api.github.com${path}`, {
      method, redirect: "error", body: payload && JSON.stringify(payload),
      headers: { authorization: `Bearer ${token}`, accept: "application/vnd.github+json", "x-github-api-version": "2022-11-28", "user-agent": "site-watch" },
    });
    if (!response.ok) throw new Error(`GitHub answered ${response.status} to ${method} ${path.split("?")[0]}`);
    return response.json();
  };
  for (const [topic, look] of Object.entries(event === "deployment_status" ? { site } : { site, packages })) {
    const { found, note } = await look();
    console.log([`${topic}: ${found.length} found`, ...found.map((item) => `- ${item}`), ...(note ? [`Not checked: ${note}.`] : [])].join("\n"));
    if (token) console.log(`Issue: ${await syncIssue({ api, repo, ...TOPICS[topic], found })}.`);
  }
}
