// Reads the built site without a browser: dead links, missing files, page weight, and photos that still carry a location.
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { gzipSync } from "node:zlib";
import { fileFor, outputRoot } from "./serve-out.mjs";

const KB = 1024;
// What a phone downloads to show a page, before pictures further down. Raise a number only on purpose.
const LIMITS = { page: 330 * KB, script: 230 * KB, picture: 700 * KB };

const errors = [];
const zipped = new Map();
const size = (path) => zipped.get(path) ?? zipped.set(path, /\.(html|css|js|svg|json)$/.test(path) ? gzipSync(readFileSync(path)).length : statSync(path).size).get(path);
const files = readdirSync(outputRoot, { recursive: true }).map((path) => join(outputRoot, path)).filter((path) => statSync(path).isFile());
const pages = files.filter((path) => path.endsWith(".html"));
const html = new Map(pages.map((path) => [path, readFileSync(path, "utf8")]));
const ids = new Map([...html].map(([path, text]) => [path, new Set([...text.matchAll(/\sid="([^"]+)"/g)].map((match) => match[1]))]));
const address = (path) => `/${relative(outputRoot, path).replaceAll("\\", "/").replace(/index\.html$/, "")}`;
const unescape = (value) => value.replaceAll("&amp;", "&").replaceAll("&#x27;", "'");
const weights = [];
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
}

for (const path of files.filter((file) => /\.(jpe?g|png|webp)$/i.test(file))) {
  const name = address(path);
  if (statSync(path).size > LIMITS.picture) errors.push(`${name} is ${Math.round(statSync(path).size / KB)} KB, over ${LIMITS.picture / KB} KB`);
  // The tag that points to a photo's GPS block, in either byte order.
  if (/\x88\x25\x00\x04\x00\x00\x00\x01|\x25\x88\x04\x00\x01\x00\x00\x00/.test(readFileSync(path).toString("latin1"))) errors.push(`${name} still says where it was taken`);
}

weights.sort((a, b) => b[0] - a[0]);
if (errors.length > 0) {
  console.error(`Built site check failed (${errors.length} findings).`);
  for (const error of [...new Set(errors)].slice(0, 40)) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Built site check passed: ${pages.length} pages, ${links} inside links. Heaviest: ${weights.slice(0, 3).map(([total, page]) => `${page} ${Math.round(total / KB)} KB`).join(", ")}.`);
}
