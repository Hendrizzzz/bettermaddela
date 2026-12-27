// Reads the built site without a browser: dead links, missing files, page weight, photos with GPS, SEO metadata, sitemap parity, robots.txt, and directory-bot eligibility.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { fileFor, outputRoot } from "./serve-out.mjs";
import { DIRECTORY_BOT, OG_IMAGE_LIMIT, robotsAllows, SITE as SITE_URL } from "./site-watch/watch.mjs";

const KB = 1024;
// What a phone downloads to show a page, before pictures further down, plus BetterLGUDirectoryBot ceilings. Raise a number only on purpose.
const LIMITS = { page: 330 * KB, script: 230 * KB, picture: 700 * KB, ogImage: OG_IMAGE_LIMIT, svgIcon: 1_200_000 };
const SITE_ORIGIN = new URL(SITE_URL).origin;
// Rejects BetterGov and template boilerplate (including other "Better<Place>" forks) while allowing "BetterMaddela".
const BOILERPLATE = /\b(?:better[-_]?(?!maddela\b|ments?\b|ing\b)[a-z]{3,}|better\s+gov|lgu\s+starter|municipal\s+portal\s+template|starter\s+template|create\s+next\s+app)\b/i;
const ALLOWED_SVG_NS = new Set(["http://www.w3.org/2000/svg", "http://www.w3.org/1999/xlink"]);
const isNotFoundPage = (page) => page === "/404.html" || page === "/404/" || page === "/_not-found/";

const errors = [];
const zipped = new Map();
const size = (path) => zipped.get(path) ?? zipped.set(path, /\.(html|css|js|svg|json)$/.test(path) ? gzipSync(readFileSync(path)).length : statSync(path).size).get(path);
const files = readdirSync(outputRoot, { recursive: true }).map((path) => join(outputRoot, path)).filter((path) => statSync(path).isFile());
const pages = files.filter((path) => path.endsWith(".html"));
const html = new Map(pages.map((path) => [path, readFileSync(path, "utf8")]));
const ids = new Map([...html].map(([path, text]) => [path, new Set([...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))]));
const address = (path) => `/${relative(outputRoot, path).replaceAll("\\", "/").replace(/index\.html$/, "")}`;
const unescape = (value) =>
  value
    .replaceAll("&amp;", "&")
    .replaceAll("&#x27;", "'")
    .replaceAll("&#39;", "'")
    .replaceAll("&quot;", '"')
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
const headOf = (text) => /<head\b[^>]*>([\s\S]*?)<\/head>/i.exec(text)?.[1] ?? text;
const tagAttrs = (tag) => {
  const attrs = {};
  for (const [, name, dq, sq] of tag.matchAll(/\s([a-zA-Z0-9:-]+)=(?:"([^"]*)"|'([^']*)')/g)) {
    attrs[name.toLowerCase()] = unescape(dq ?? sq ?? "");
  }
  return attrs;
};
const findTags = (fragment, tagName) => [...fragment.matchAll(new RegExp(`<${tagName}\\b[^>]*>`, "gi"))].map((match) => tagAttrs(match[0]));
const isRealImage = (filePath) => {
  if (!/\.(?:png|jpe?g|webp|gif|avif)$/i.test(filePath)) return false;
  const buf = readFileSync(filePath);
  if (buf.length < 12) return false;
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return true;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return true;
  if (buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP") return true;
  if (buf.subarray(0, 4).toString("ascii") === "GIF8") return true;
  if (buf.subarray(4, 8).toString("ascii") === "ftyp" && /avif|avis/i.test(buf.subarray(8, 16).toString("ascii"))) return true;
  return false;
};

const weights = [];
const indexablePages = [];
const checkedOgImages = new Set();
const svgIcons = new Set();
let links = 0;

for (const [path, text] of html) {
  const page = address(path);
  const visible = text.replace(/<script\b[^>]*>[\s\S]*?<\/script>/g, (tag) => tag.slice(0, tag.indexOf(">") + 1));
  for (const [, raw] of visible.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(unescape(raw), `https://site.local${page}`);
    if (url.protocol === "http:") errors.push(`${page} links to an address without https: ${raw}`);
    if (url.hostname !== "site.local") continue;
    links += 1;
    const target = fileFor(url.pathname);
    if (!target) errors.push(`${page} points to a missing file: ${raw}`);
    else if (url.hash && ids.has(target) && !ids.get(target).has(decodeURIComponent(url.hash.slice(1)))) errors.push(`${page} points to a missing spot: ${raw}`);
  }
  const own = (pattern) => [...new Set([...visible.matchAll(pattern)].map((match) => fileFor(new URL(unescape(match[1]), "https://site.local").pathname)).filter(Boolean))];
  const script = own(/<script[^>]*\ssrc="(\/[^"]+)"/g).reduce((sum, file) => sum + size(file), 0);
  const total = size(path) + script + own(/<link[^>]*rel="stylesheet"[^>]*href="(\/[^"]+)"/g).reduce((sum, file) => sum + size(file), 0);
  weights.push([total, page]);
  if (script > LIMITS.script) errors.push(`${page} loads ${Math.round(script / KB)} KB of script, over ${LIMITS.script / KB} KB`);
  if (total > LIMITS.page) errors.push(`${page} weighs ${Math.round(total / KB)} KB before pictures, over ${LIMITS.page / KB} KB`);

  if (isNotFoundPage(page)) continue;
  indexablePages.push(page);

  const head = headOf(text);
  const metas = findTags(head, "meta");
  const headLinks = findTags(head, "link");

  const robotsMeta = metas.filter((m) => m.name?.toLowerCase() === "robots").map((m) => m.content ?? "").join(",");
  if (/\bnoindex\b/i.test(robotsMeta)) errors.push(`${page} carries a noindex meta tag`);

  const titleMatch = /<title\b[^>]*>([\s\S]*?)<\/title>/i.exec(head);
  const title = titleMatch ? unescape(titleMatch[1].replace(/<!--[\s\S]*?-->/g, "")).trim() : "";
  if (!title) errors.push(`${page} has an empty or missing <title>`);
  else if (BOILERPLATE.test(title)) errors.push(`${page} has boilerplate in <title>: ${title}`);

  const description = (metas.find((m) => m.name?.toLowerCase() === "description")?.content ?? "").trim();
  if (!description) errors.push(`${page} has an empty or missing meta description`);
  else if (BOILERPLATE.test(description)) errors.push(`${page} has boilerplate in meta description: ${description}`);

  const canonicals = headLinks.filter((l) => l.rel?.toLowerCase().split(/\s+/).includes("canonical"));
  const expectedCanonical = `${SITE_URL}${page}`;
  if (canonicals.length !== 1) errors.push(`${page} must have exactly one canonical link (found ${canonicals.length})`);
  else if (canonicals[0].href?.trim() !== expectedCanonical) errors.push(`${page} canonical is ${canonicals[0].href ?? "(empty)"}, expected ${expectedCanonical}`);

  const ogImages = metas.filter((m) => m.property?.toLowerCase() === "og:image").map((m) => (m.content ?? "").trim()).filter(Boolean);
  if (ogImages.length === 0) {
    errors.push(`${page} has no og:image meta tag`);
  } else {
    for (const ogImage of ogImages) {
      let ogUrl;
      try { ogUrl = new URL(ogImage); } catch { errors.push(`${page} has a non-absolute or invalid og:image: ${ogImage}`); continue; }
      if (ogUrl.origin !== SITE_ORIGIN) {
        errors.push(`${page} og:image is outside ${SITE_URL}: ${ogImage}`);
        continue;
      }
      const target = fileFor(ogUrl.pathname);
      if (!target) {
        errors.push(`${page} og:image points to a missing file: ${ogImage}`);
        continue;
      }
      if (checkedOgImages.has(target)) continue;
      checkedOgImages.add(target);
      const bytes = statSync(target).size;
      const targetName = address(target);
      if (bytes === 0 || !isRealImage(target)) errors.push(`${targetName} (og:image) is not a valid image file`);
      else if (bytes > LIMITS.ogImage) errors.push(`${targetName} (og:image) is ${bytes} bytes, over ${LIMITS.ogImage} bytes (400 KB)`);
    }
  }

  for (const icon of headLinks.filter((l) => l.rel?.toLowerCase().split(/\s+/).includes("icon"))) {
    const href = icon.href?.trim();
    if (!href) { errors.push(`${page} has an empty icon link`); continue; }
    let iconUrl;
    try { iconUrl = new URL(href, SITE_URL); } catch { errors.push(`${page} has an invalid icon link: ${href}`); continue; }
    if (iconUrl.origin !== SITE_ORIGIN) { errors.push(`${page} icon points outside ${SITE_URL}: ${href}`); continue; }
    const target = fileFor(iconUrl.pathname);
    if (!target) { errors.push(`${page} points to a missing icon: ${href}`); continue; }
    if (target.toLowerCase().endsWith(".svg") || icon.type?.toLowerCase() === "image/svg+xml") svgIcons.add(target);
  }
}

for (const path of files.filter((file) => /\.(jpe?g|png|webp)$/i.test(file))) {
  const name = address(path);
  if (statSync(path).size > LIMITS.picture) errors.push(`${name} is ${Math.round(statSync(path).size / KB)} KB, over ${LIMITS.picture / KB} KB`);
  // The tag that points to a photo's GPS block, in either byte order.
  if (/\x88\x25\x00\x04\x00\x00\x00\x01|\x25\x88\x04\x00\x01\x00\x00\x00/.test(readFileSync(path).toString("latin1"))) errors.push(`${name} still says where it was taken`);
}

// Sitemap parity: exact match with built indexable HTML pages (excludes 404/not-found and static non-HTML files).
const sitemapPath = join(outputRoot, "sitemap.xml");
if (!existsSync(sitemapPath)) {
  errors.push("/sitemap.xml is missing");
} else {
  const sitemapText = readFileSync(sitemapPath, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  const rawLocs = [...sitemapText.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/gi)].map((match) => unescape(match[1]));
  const sitemapUrls = new Set();
  for (const loc of rawLocs) {
    if (sitemapUrls.has(loc)) errors.push(`/sitemap.xml lists a duplicate URL: ${loc}`);
    sitemapUrls.add(loc);
  }
  const expectedUrls = new Set(indexablePages.map((page) => `${SITE_URL}${page}`));
  for (const url of expectedUrls) {
    if (!sitemapUrls.has(url)) errors.push(`/sitemap.xml is missing ${url}`);
  }
  for (const url of sitemapUrls) {
    if (!expectedUrls.has(url)) errors.push(`/sitemap.xml lists an unexpected or non-indexable URL: ${url}`);
  }
}

// Robots policy: must exist, name the sitemap, and allow * and BetterLGUDirectoryBot on /.
const robotsPath = join(outputRoot, "robots.txt");
if (!existsSync(robotsPath)) {
  errors.push("/robots.txt is missing");
} else {
  const robotsText = readFileSync(robotsPath, "utf8");
  const sitemaps = [...robotsText.matchAll(/^\s*sitemap\s*:\s*(\S+)/gim)].map((match) => match[1]);
  if (!sitemaps.includes(`${SITE_URL}/sitemap.xml`)) errors.push(`/robots.txt does not list Sitemap: ${SITE_URL}/sitemap.xml`);
  for (const targetPath of ["/", "/budget/"]) {
    if (!robotsAllows(robotsText, targetPath, "*")) errors.push(`/robots.txt disallows ${targetPath} for *`);
    else if (!robotsAllows(robotsText, targetPath, DIRECTORY_BOT)) errors.push(`/robots.txt disallows ${targetPath} for ${DIRECTORY_BOT}`);
  }
}

// Declared SVG icon check: exists, <= 1.2 MB, safe SVG with no script, foreignObject, or external links.
const defaultSvgIcon = join(outputRoot, "icon.svg");
if (existsSync(defaultSvgIcon)) svgIcons.add(defaultSvgIcon);
if (svgIcons.size === 0) {
  errors.push("declared SVG icon (/icon.svg) is missing");
} else {
  for (const svgPath of svgIcons) {
    const svgName = address(svgPath);
    const svgBytes = statSync(svgPath).size;
    if (svgBytes === 0) { errors.push(`${svgName} is empty`); continue; }
    if (svgBytes > LIMITS.svgIcon) errors.push(`${svgName} is ${svgBytes} bytes, over ${LIMITS.svgIcon} bytes (1.2 MB)`);
    const svgText = readFileSync(svgPath, "utf8");
    if (!/<svg\b/i.test(svgText)) errors.push(`${svgName} is not a valid SVG document`);
    if (/<script/i.test(svgText)) errors.push(`${svgName} contains a <script> tag`);
    if (/<foreignObject/i.test(svgText)) errors.push(`${svgName} contains a <foreignObject> tag`);
    for (const [url] of svgText.matchAll(/https?:\/\/[^\s"'<>)]+/gi)) {
      if (!ALLOWED_SVG_NS.has(url)) errors.push(`${svgName} contains an external URL: ${url}`);
    }
  }
}

weights.sort((a, b) => b[0] - a[0]);
if (errors.length > 0) {
  console.error(`Built site check failed (${errors.length} findings).`);
  for (const error of [...new Set(errors)].slice(0, 40)) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Built site check passed: ${pages.length} pages (${indexablePages.length} indexable), ${links} inside links, ${checkedOgImages.size} og:image files, ${svgIcons.size} SVG icon. Heaviest: ${weights.slice(0, 3).map(([total, page]) => `${page} ${Math.round(total / KB)} KB`).join(", ")}.`);
}
