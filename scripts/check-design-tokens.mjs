import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

// Design-token gate: colors, type sizes, weights and corners are closed sets.
// Anything outside them fails the build so stray values cannot return.
const approvedHex = new Set([
  // ink, text, surfaces
  "12201c", "163a32", "33443f", "0f241f", "5d6d68", "ffffff", "f5f7f6", "edf1f0", "dbe2e0", "c6d0cd",
  // the brand: Maddela forest green, with its light versions for dark surfaces
  "1f4d43", "2a6a5d", "9cc7bb", "dfeae6",
  // the one accent, Maddela rust, with a darker version for small text
  "a8480f", "8a3a0b",
  // the sea in the NASA picture on the home map, so its edge does not show; not for the interface
  "020619",
]);
const approvedRgbaChannels = new Set(["12", "255"]);

const cssDir = "public/assets/css";
const errors = [];

function expand3(hex) {
  return hex.length === 3
    ? hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2]
    : hex;
}

for (const file of readdirSync(cssDir)) {
  if (!file.endsWith(".css")) continue;
  const path = join(cssDir, file);
  const content = readFileSync(path, "utf8");
  for (const match of content.matchAll(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const hex = expand3(match[1].toLowerCase());
    if (!approvedHex.has(hex)) {
      errors.push(`${file}: unapproved color #${hex}`);
    }
  }
  for (const match of content.matchAll(/rgba\(\s*(\d+)/g)) {
    if (!approvedRgbaChannels.has(match[1])) {
      errors.push(`${file}: unapproved rgba channel ${match[1]}`);
    }
  }
  // Type and corners. The tokens themselves are defined in :root of system.css.
  const rules = content.replace(/:root\s*\{[\s\S]*?\n\}/, "").replace(/@font-face\s*\{[^}]*\}/g, "");
  const closed = [
    ["font-size", /^(var\(--text-(small|meta|body|lead|title|large|figure|big|h2|h1|hero|giant)\)|120%|0\.9375em)$/],
    ["font-weight", /^(400|500|600|700)$/],
    ["border-radius", /^(0|4px|50%|var\(--radius(-sm|-lg)?\)| )+$/],
  ];
  for (const [property, allowed] of closed) {
    for (const match of rules.matchAll(new RegExp(`(?<![\\w-])${property}:\\s*([^;}]+)`, "g"))) {
      if (!allowed.test(match[1].trim())) errors.push(`${file}: unapproved ${property} ${match[1].trim()}`);
    }
  }
}

// Icons come from a small font that holds only the ones in use, so a new one must be added to it.
const icons = readFileSync(join(cssDir, "icons.css"), "utf8");
for (const file of readdirSync("src", { recursive: true })) {
  if (!/\.tsx?$/.test(file)) continue;
  for (const [name] of readFileSync(join("src", file), "utf8").matchAll(/\bbi-[a-z0-9-]+/g)) {
    if (!icons.includes(`.${name}::before`)) errors.push(`${file}: ${name} is not in icons.css`);
  }
}

if (errors.length > 0) {
  console.error(`Design-token check failed (${errors.length} findings):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("Design-token check passed: colors, type sizes, weights and corners are closed.");
}
