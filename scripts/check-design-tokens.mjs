import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Design gate. docs/product/DESIGN.md holds the rules, system.css the values.
// They must agree, and no style may use a value that is not in them.
const cssDir = "public/assets/css";
const guide = "docs/product/DESIGN.md";
const errors = [];

const doc = readFileSync(guide, "utf8");
const documented = new Map([...doc.matchAll(/^\| `(--[\w-]+)` \| `?([^|`]+?)`? \|/gm)].map((match) => [match[1], match[2]]));
const listed = (section) => {
  const part = doc.split(/^## /m).find((text) => text.startsWith(`${section}\n`)) ?? "";
  return new Set([...part.matchAll(/^\| `([\d.]+)` \|/gm)].map((match) => match[1]));
};
const weights = listed("Weights");
const lineHeights = listed("Line height and letter spacing");
if (!weights.size || !lineHeights.size) errors.push(`${guide}: the weight or line height table is missing`);

const css = new Map();
for (const file of readdirSync(cssDir)) {
  if (file.endsWith(".css")) css.set(file, readFileSync(join(cssDir, file), "utf8").replace(/\/\*[\s\S]*?\*\//g, ""));
}
// One rule left open silently switches off every rule after it.
for (const [file, content] of css) {
  if (content.split("{").length !== content.split("}").length) errors.push(`${file}: a { or } is missing its pair`);
}
const root = css.get("system.css").match(/:root\s*\{([\s\S]*?)\n\}/)[1];
const tokens = new Map([...root.matchAll(/(--[\w-]+):\s*([^;]+);/g)].map((match) => [match[1], match[2].trim()]));

for (const [token, value] of tokens) {
  const said = documented.get(token);
  if (said === undefined) errors.push(`${token} is in system.css but not in ${guide}`);
  else if (token.startsWith("--font-") ? !value.startsWith(`"${said}"`) : said !== value) errors.push(`${token} is ${value} in system.css but ${said} in ${guide}`);
}
for (const token of documented.keys()) {
  if (!tokens.has(token)) errors.push(`${token} is in ${guide} but not in system.css`);
}

const styles = [...css.values()].join("\n") + readdirSync("src", { recursive: true })
  .filter((file) => /\.tsx?$/.test(file)).map((file) => readFileSync(join("src", file), "utf8")).join("\n");
for (const token of tokens.keys()) {
  if (!styles.includes(`var(${token})`)) errors.push(`${token} is not used anywhere`);
}

const colours = new Set([...tokens.values()].filter((value) => /^#[0-9a-f]{6}$/.test(value)));
const sizes = [...tokens.keys()].filter((token) => token.startsWith("--text-")).map((token) => `var(${token})`);
const oneOf = (values) => (value) => new Set(values).has(value);
const spacing = (value) => /clamp|calc|var|env|em|%|auto/.test(value)
  || value.split(/\s+/).every((part) => part === "0" || /^-?[12]px$/.test(part) || (/^-?\d+px$/.test(part) && parseInt(part, 10) % 4 === 0));
const closed = [
  // 120% is the "Larger text" button.
  ["font-size", oneOf([...sizes, "120%", "0.9375em"])],
  ["font-weight", oneOf(weights)],
  ["line-height", (value) => lineHeights.has(value) || /px$/.test(value)],
  ["letter-spacing", oneOf(["0", "-0.01em"])],
  ["font-family", oneOf(["var(--font-main)", "inherit"])],
  ["border-radius", (value) => /^(0|50%|var\(--radius(-sm|-lg)?\)| )+$/.test(value)],
  ["(?:row-|column-)?gap", spacing],
  ["(?:margin|padding)(?:-[a-z]+)*", spacing],
];

for (const [file, content] of css) {
  for (const match of content.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const hex = match[1].toLowerCase();
    const full = `#${hex.length === 3 ? [...hex].map((digit) => digit + digit).join("") : hex}`;
    if (!colours.has(full)) errors.push(`${file}: colour ${full} is not in ${guide}`);
  }
  for (const match of content.matchAll(/rgba\(\s*(\d+),\s*(\d+),\s*(\d+)/g)) {
    if (!["12,32,28", "255,255,255"].includes(match.slice(1).join())) errors.push(`${file}: shade rgba(${match.slice(1).join(", ")}) is not in ${guide}`);
  }
  // Paper has its own spacing, and icons.css is generated.
  if (file === "icons.css") continue;
  const rules = content.replace(/:root\s*\{[\s\S]*?\n\}/, "").replace(/@font-face\s*\{[^}]*\}/g, "")
    .replace(/h1, h2, h3, h4\s*\{[^}]*\}/, (rule) => rule.replace("font-family: var(--font-display);", ""));
  for (const [property, allowed] of closed) {
    if (file === "print.css" && /gap|margin/.test(property)) continue;
    for (const match of rules.matchAll(new RegExp(`(?<![\\w-])(${property}):\\s*([^;}]+)`, "g"))) {
      const value = match[2].replace("!important", "").trim();
      if (!allowed(value)) errors.push(`${file}: ${match[1]}: ${value} is not a step in ${guide}`);
    }
  }
}

// Icons come from a small font that holds only the ones in use, so a new one must be added to it.
const icons = css.get("icons.css");
for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.tsx?$/.test(file)) continue;
  for (const [name] of readFileSync(join("src", file), "utf8").matchAll(/\bbi-[a-z0-9-]+/g)) {
    if (!icons.includes(`.${name}::before`)) errors.push(`${file}: ${name} is not in icons.css`);
  }
}

if (errors.length > 0) {
  console.error(`Design check failed (${errors.length} findings):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log(`Design check passed: ${tokens.size} values match ${guide}, and no style goes outside them.`);
}
