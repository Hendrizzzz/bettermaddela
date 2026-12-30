// Draws the picture people see when a page is shared on Messenger or Facebook: one per barangay, and one for the rest.
// Run by hand after a barangay name, boundary or satellite picture changes: node scripts/make-share-cards.mjs
// The card holds no figure that can go out of date.
import { mkdirSync, readFileSync } from "node:fs";
import { chromium } from "playwright-core";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const slugify = (name) => name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const data = (path, type) => `data:${type};base64,${readFileSync(path).toString("base64")}`;
const names = new Map(read("src/data/civic/records.json").records.find(({ id }) => id === "barangay-dataset-2026q2").data.barangays.map((entry) => [entry.psgcCode, entry.name]));
const atlas = read("src/data/atlas/geometry.json");
const { frames } = read("src/data/atlas/satellite.json");
const font = data("public/assets/fonts/source-serif-4-var-latin.woff2", "font/woff2");
const plain = data("public/assets/fonts/public-sans-var-latin.woff2", "font/woff2");
// The mark on a white tile, as in the footer.
const mark = readFileSync("src/app/icon.svg", "utf8").replace(/<\?xml[^>]*>|<!--[\s\S]*?-->/g, "").replaceAll("#ffffff", "@").replaceAll("#1f4d43", "#ffffff").replaceAll("@", "#1f4d43");
mkdirSync("public/assets/images/share", { recursive: true });

const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const { psgc, d } of atlas.barangays) {
  const name = names.get(psgc), slug = slugify(name);
  const [left, top, right, bottom] = frames[slug];
  const others = atlas.barangays.map((entry) => `<path d="${entry.d}" fill="${entry.psgc === psgc ? "#a8480f" : "#1f4d43"}" stroke="#9cc7bb" stroke-width="1.5"/>`).join("");
  const points = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number), xs = points.filter((_, index) => index % 2 === 0), ys = points.filter((_, index) => index % 2);
  const [x1, x2, y1, y2] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  // A small barangay is hard to spot on the town map, so it gets a ring.
  const ring = Math.hypot(x2 - x1, y2 - y1) < 120 ? `<circle cx="${(x1 + x2) / 2}" cy="${(y1 + y2) / 2}" r="42" fill="none" stroke="#fff" stroke-width="7"/>` : "";
  await page.setContent(`<style>
    @font-face { font-family: B; src: url(${font}); font-weight: 200 900 } @font-face { font-family: O; src: url(${plain}); font-weight: 100 900 }
    * { margin: 0; box-sizing: border-box } body { width: 1200px; height: 630px; display: grid; grid-template-columns: 800px 400px; background: #0f241f; color: #fff; font: 400 24px/1.35 O }
    .place { position: relative; overflow: hidden } .place > div { position: absolute; left: 50%; top: 0; width: 945px; height: 630px; transform: translateX(-50%) }
    .place img, .place svg { position: absolute; inset: 0; width: 100%; height: 100% }
    aside { display: flex; flex-direction: column; justify-content: space-between; padding: 44px 36px } h1 { font: 700 ${name.length > 14 ? 48 : 60}px/1.05 B; letter-spacing: -0.02em; overflow-wrap: break-word } p { font-size: 24px } small { margin-top: 6px } .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 14px } .brand svg { width: 44px; height: 44px } small { font-size: 17px; line-height: 1.35; color: #9cc7bb; display: block }
  </style><div class="place"><div><img src="${data(`public/assets/images/satellite/barangay-${slug}.webp`, "image/webp")}"><svg viewBox="${left} ${top} ${right - left} ${bottom - top}" preserveAspectRatio="none"><path d="${d}" fill="none" stroke="#fff" stroke-width="5" vector-effect="non-scaling-stroke"/></svg></div></div>
  <aside><div><p>Barangay</p><h1>${name}</h1></div><svg viewBox="0 0 ${atlas.width} ${atlas.height}">${others}${ring}</svg><div><p class="brand">${mark}<span>Better<b>Maddela</b></span></p><small>Community project, not a government website.</small><small>Contains modified Copernicus Sentinel data 2026. Boundary: UN OCHA, simplified.</small></div></aside>`);
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((image) => image.decode())]));
  await page.screenshot({ path: `public/assets/images/share/${slug}.jpg`, type: "jpeg", quality: 80 });
}
// The picture for every other page: the name, what this is, and the municipality.
await page.setContent(`<style>
  @font-face { font-family: B; src: url(${font}); font-weight: 200 900 } @font-face { font-family: O; src: url(${plain}); font-weight: 100 900 }
  * { margin: 0; box-sizing: border-box } body { position: relative; width: 1200px; height: 630px; overflow: hidden; background: #0f241f; color: #fff; font: 400 30px/1.4 O }
  .town { position: absolute; right: 40px; top: 90px; width: 640px } .brand { position: absolute; left: 72px; top: 64px; display: flex; align-items: center; gap: 20px; font-size: 40px } .brand svg { width: 76px; height: 76px }
  h1 { position: absolute; left: 72px; bottom: 164px; font: 700 92px/1.05 B; letter-spacing: -0.02em } .note { position: absolute; left: 72px; bottom: 72px; color: #9cc7bb } .credit { position: absolute; right: 72px; bottom: 28px; color: #9cc7bb; font-size: 17px }
</style><svg class="town" viewBox="0 0 ${atlas.width} ${atlas.height}">${atlas.barangays.map((entry) => `<path d="${entry.d}" fill="#1f4d43" stroke="#9cc7bb" stroke-width="1.5"/>`).join("")}</svg>
<div class="brand">${mark}<span>Better<b>Maddela</b></span></div><h1>Maddela,<br>Quirino</h1><p class="note">Independent community project. Not a government website.</p><p class="credit">Boundary: UN OCHA, simplified</p>`);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "src/app/opengraph-image.png" });
await browser.close();
