import AxeBuilder from "@axe-core/playwright";
import { readdir } from "node:fs/promises";
import { chromium } from "playwright-core";
import { outputRoot, serveOut } from "./serve-out.mjs";

const routes = (await readdir(outputRoot, { recursive: true }))
  .filter((path) => path.endsWith(".html"))
  .map((path) => path.replaceAll("\\", "/"))
  .map((path) => {
    if (path === "index.html") return "/";
    if (path.endsWith("/index.html")) return `/${path.slice(0, -"index.html".length)}`;
    return `/${path}`;
  })
  .sort();
const { base, close } = await serveOut();
let browser;
const findings = [];

try {
  browser = await chromium.launch({ channel: "chrome", headless: true });
  // With reduced motion every part shows in its finished state. Otherwise the scan reads
  // text halfway through a fade, and skips parts further down that have not faded in yet.
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  const waiting = [...routes];
  const worker = async () => { for (let route; (route = waiting.shift());) await scan(route); };
  const scan = async (route) => {
    const page = await context.newPage();
    page.on("pageerror", (error) => findings.push(`${route}: script error: ${error.message.slice(0, 160)}`));
    const response = await page.goto(base + route, {
      waitUntil: "networkidle",
    });

    if (!response?.ok()) {
      findings.push(`${route}: returned HTTP ${response?.status() ?? "unknown"}`);
    } else {
      // A closed row is hidden from the scan, so every row is opened first.
      await page.evaluate(() => document.querySelectorAll("details").forEach((row) => { row.open = true; }));
      const results = await new AxeBuilder({ page }).analyze();
      for (const violation of results.violations) {
        const targets = violation.nodes
          .flatMap((node) => node.target.map((target) => String(target)))
          .join(", ");
        findings.push(
          `${route}: ${violation.id} (${violation.impact ?? "unrated"}) at ${targets}`,
        );
      }
    }

    await page.close();
  };
  await Promise.all(Array.from({ length: 4 }, worker));

  await context.close();
} finally {
  await browser?.close();
  close();
}

if (findings.length > 0) {
  console.error(`Accessibility validation failed (${findings.length} findings).`);
  for (const finding of findings) console.error(`- ${finding}`);
  process.exitCode = 1;
} else {
  console.log(
    `Accessibility validation passed: ${routes.length} routes at a 390x844 viewport.`,
  );
}
