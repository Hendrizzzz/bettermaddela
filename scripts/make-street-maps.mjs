// Draws a close street map for each place in the "maddela-place-points" record, from the OpenStreetMap extract.
// Run by hand after a place or the extract changes: node scripts/make-street-maps.mjs
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const read = (path) => JSON.parse(readFileSync(path, "utf8"));
const streets = read("src/data/atlas/streets.json");
const { places } = read("src/data/civic/records.json").records.find(({ id }) => id === "maddela-place-points").data;
const font = `data:font/woff2;base64,${readFileSync("public/assets/fonts/onest-var-latin.woff2").toString("base64")}`;
const folder = "public/assets/images/streets";
const WIDTH = 900, HEIGHT = 540;
const WIDE = { primary: 17, secondary: 15, tertiary: 13, residential: 10, unclassified: 10, service: 6 };
const inside = ([x, y], ring) => ring.reduce((odd, [x1, y1], index) => {
  const [x2, y2] = ring[(index + 1) % ring.length];
  return (y1 > y) !== (y2 > y) && x < x1 + ((y - y1) / (y2 - y1)) * (x2 - x1) ? !odd : odd;
}, false);
mkdirSync(folder, { recursive: true });

const browser = await chromium.launch({ channel: process.env.CI ? undefined : "chrome" });
const page = await browser.newPage({ viewport: { width: WIDTH, height: HEIGHT } });
for (const { id, lat, lng, mapMeters, outline } of places) {
  const scale = WIDTH / mapMeters, east = 111320 * Math.cos((lat * Math.PI) / 180);
  const at = ([x, y]) => [WIDTH / 2 + (x - lng) * east * scale, HEIGHT / 2 - (y - lat) * 110574 * scale];
  const d = (points) => `M${points.map((point) => at(point).map((value) => value.toFixed(1)).join(" ")).join("L")}`;
  const roads = streets.roads.filter(({ kind }) => WIDE[kind] !== undefined).sort((a, b) => WIDE[a.kind] - WIDE[b.kind]);
  const target = streets.buildings.find((building) => building.id === outline);
  // Each street is named once, on its longest straight stretch in the picture.
  const named = new Map();
  for (const { name, line, kind } of roads) {
    if (!name) continue;
    line.slice(1).forEach((end, index) => {
      const a = at(line[index]), b = at(end), middle = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], long = Math.hypot(b[0] - a[0], b[1] - a[1]);
      // The whole name must fit inside the picture and stay clear of the pin.
      const half = name.length * 5.5 + 16, reach = [(Math.abs(b[0] - a[0]) / long) * half + 14, (Math.abs(b[1] - a[1]) / long) * half + 14];
      if (middle[0] < reach[0] || middle[0] > WIDTH - reach[0] || middle[1] < reach[1] || middle[1] > HEIGHT - reach[1]) return;
      const way = [(b[0] - a[0]) / long, (b[1] - a[1]) / long], off = [WIDTH / 2 - middle[0], HEIGHT / 2 - 30 - middle[1]];
      const along = Math.max(-half, Math.min(half, off[0] * way[0] + off[1] * way[1]));
      if (Math.hypot(off[0] - along * way[0], off[1] - along * way[1]) < 60) return;
      if (long > (named.get(name)?.long ?? 24)) named.set(name, { a, b, middle, long, kind });
    });
  }
  const marks = streets.landmarks.filter(({ building }) => building !== outline).map(({ name, at: spot }) => {
    const [x, y] = at(spot);
    return x < 90 || x > WIDTH - 90 || y < 30 || y > HEIGHT - 30 ? "" : `<text class="mark" x="${x}" y="${y}" text-anchor="middle">${name}</text>`;
  }).join("");
  const labels = [...named].map(([name, { a, b, middle }]) => {
    let turn = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;
    if (turn > 90 || turn < -90) turn += 180;
    return `<text transform="translate(${middle}) rotate(${turn})" text-anchor="middle" dy="7">${name}</text>`;
  }).join("");
  const pin = [WIDTH / 2, HEIGHT / 2];
  await page.setContent(`<style>@font-face { font-family: O; src: url(${font}); font-weight: 100 900 } * { margin: 0 } svg { display: block; background: #eaf4f4 }
    text { font: 600 20px O; fill: #0c2b2a; stroke: #fff; stroke-width: 6px; paint-order: stroke; stroke-linejoin: round } .mark { fill: #0b7285 }</style>
  <svg width="${WIDTH}" height="${HEIGHT}" fill="none" stroke-linecap="round" stroke-linejoin="round">
    ${streets.water.map((ring) => `<path d="${d(ring)}Z" fill="#a9dbe6"/>`).join("")}
    ${streets.rivers.map(({ line, kind }) => `<path d="${d(line)}" stroke="#a9dbe6" stroke-width="${kind === "river" ? 18 : 5}"/>`).join("")}
    ${target ? `<path d="${d(target.ring)}Z" fill="#e4572e" fill-opacity="0.25" stroke="#e4572e" stroke-width="4"/>` : ""}
    ${streets.buildings.filter((building) => building.id !== outline).map(({ ring }) => `<path d="${d(ring)}Z" fill="${target && inside(ring[0], target.ring) ? "#f0a48c" : "#c3d9d9"}"/>`).join("")}
    ${roads.map(({ line, kind }) => `<path d="${d(line)}" stroke="#d3e3e3" stroke-width="${WIDE[kind] + 5}"/>`).join("")}
    ${roads.map(({ line, kind }) => `<path d="${d(line)}" stroke="#fff" stroke-width="${WIDE[kind]}"/>`).join("")}
    ${labels}
    ${marks}
    <g transform="translate(${pin})"><path d="M0 0C-9 -16 -25 -29 -25 -47A25 25 0 1 1 25 -47C25 -29 9 -16 0 0Z" fill="#e4572e" stroke="#fff" stroke-width="5"/><circle cy="-47" r="9" fill="#fff"/></g>
  </svg>`);
  await page.evaluate(() => document.fonts.ready);
  const png = (await page.screenshot({ type: "png" })).toString("base64");
  const webp = await page.evaluate(async ([source, width, height]) => {
    const image = new Image(); image.src = `data:image/png;base64,${source}`; await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width, height });
    canvas.getContext("2d").drawImage(image, 0, 0);
    return canvas.toDataURL("image/webp", 0.86).split(",")[1];
  }, [png, WIDTH, HEIGHT]);
  writeFileSync(`${folder}/${id}.webp`, Buffer.from(webp, "base64"));
}
await browser.close();
