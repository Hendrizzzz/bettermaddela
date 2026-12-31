// Uses the built site the way a visitor does. Stories look for roles, addresses and numbers, not wording, so a change of
// words does not break them. Everything outside this site is blocked, so a slow weather service cannot break a result.
// One browser at a time: BROWSER=chrome (default), webkit or firefox.
import * as playwright from "playwright-core";
import { serveOut } from "./serve-out.mjs";

const name = process.env.BROWSER ?? "chrome";
const { base, close } = await serveOut();
const browser = name === "chrome" ? await playwright.chromium.launch({ channel: "chrome" }) : await playwright[name].launch();
const errors = [];
let told = 0;

async function until(page, what, test, argument, timeout = 20000) {
  await page.waitForFunction(test, argument, { timeout }).catch(() => { throw new Error(what); });
}
async function open(page, path) {
  await page.goto(base + path, { waitUntil: "load", timeout: 30000 });
  // Typing or tapping before React takes over the page would be lost.
  await until(page, `${path} never became interactive`, () => Object.keys(document.querySelector("#main-content") ?? {}).some((key) => key.startsWith("__reactFiber")), undefined, 30000);
}

/** Opens a row that holds more of a page, the way a visitor does. */
async function unfold(page, id) {
  const fold = page.locator(`details#${id}`);
  if (!(await fold.evaluate((node) => node.open))) await fold.locator("> summary").click();
  return fold;
}
/** Files and records are listed in "Sources and notes" at the end of a page. */
const notes = (page) => unfold(page, "sources-and-notes");

/** One visit with one purpose. Script errors and missing files fail it. Tried twice at most: a real break fails both times. */
async function story(title, path, { clock, ...options }, run) {
  told += 1;
  for (let attempt = 1; ; attempt += 1) {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options });
    await context.route((url) => !url.href.startsWith(base), (route) => route.abort());
    const page = await context.newPage(), broken = [];
    page.setDefaultTimeout(20000);
    // WebKit reports a prefetch cut short by leaving the page as an "access control" error.
    page.on("pageerror", (error) => /access control checks/.test(error.message) || broken.push(`script error on ${page.url().replace(base, "")}: ${error.message.slice(0, 160)}`));
    page.on("response", (response) => response.status() >= 400 && broken.push(`${response.status()} for ${response.url().replace(base, "")}`));
    let bell;
    try {
      if (clock) await page.clock.setFixedTime(new Date(clock));
      const late = new Promise((_, fail) => { bell = setTimeout(() => fail(new Error("no answer from the page in 90 seconds")), 90000); });
      await Promise.race([open(page, path).then(() => run(page)), late]);
      if (broken.length > 0) throw new Error(broken.slice(0, 3).join("; "));
      console.log(`  ok  ${title}`);
      return;
    } catch (error) {
      if (attempt < 2) continue;
      errors.push(`${title}: ${error.message.split("\n")[0]}`);
      console.log(`  NO  ${title}`);
      return;
    } finally {
      clearTimeout(bell);
      await context.close();
    }
  }
}
const phone = { viewport: { width: 390, height: 844 }, hasTouch: true, ...(name === "firefox" ? {} : { isMobile: true }) };

// The home map: a group of view buttons, one pressed, over a satellite map whose barangays open their pages.
const views = (page) => page.locator('main [role="group"]:has(> button[aria-pressed]) > button');
const pressed = (name) => [...document.querySelectorAll('main [role="group"] > button[aria-pressed="true"]')].some((button) => button.textContent === name);
const mapBox = () => document.querySelector('main svg[role="application"]').getAttribute("viewBox").split(" ").map(Number);
/** A point on screen where the given barangay outline is the topmost thing. */
const spotOn = (slug) => {
  const shape = document.querySelector(`main svg [data-slug="${slug}"]`);
  if (!shape) return null;
  const box = shape.getBoundingClientRect();
  for (let row = 1; row < 12; row += 1) for (let column = 1; column < 12; column += 1) {
    const x = box.left + (box.width * column) / 12, y = box.top + (box.height * row) / 12;
    if (document.elementFromPoint(x, y) === shape) return [x, y];
  }
  return null;
};

await story("the home map flies to Maddela, names a barangay with its 2024 population, and opens it", "/", {}, async (page) => {
  await page.locator('main svg[role="application"]').scrollIntoViewIfNeeded();
  await until(page, "the map did not land on Maddela", pressed, "Maddela");
  await until(page, "the barangay outlines did not load", () => document.querySelectorAll("main svg [data-slug]").length === 32);
  await page.waitForTimeout(3500);
  const spot = await page.evaluate(spotOn, "dipintin");
  if (!spot) throw new Error("Dipintin cannot be pointed at on the map");
  await page.mouse.move(...spot);
  await until(page, "hovering Dipintin did not show its people in 2024", () => /Dipintin[\s\S]*\d[\d,]* \D+ 2024/.test(document.querySelector("main .hm-tip")?.innerText ?? ""));
  await page.mouse.click(...spot);
  await page.waitForURL("**/government/barangays/dipintin/**");
});

await story("the home map scrolls the page until it is clicked, then zooms, and the view buttons fly there", "/", {}, async (page) => {
  await page.locator('main svg[role="application"]').scrollIntoViewIfNeeded();
  await until(page, "the map did not land on Maddela", pressed, "Maddela");
  await page.waitForTimeout(3500);
  const map = page.locator('main svg[role="application"]'), area = await map.boundingBox();
  const before = await page.evaluate(mapBox), top = await page.evaluate(() => scrollY);
  await page.mouse.move(area.x + area.width / 2, area.y + area.height / 2);
  await page.mouse.wheel(0, 300);
  await until(page, "scrolling over the map did not move the page", (from) => scrollY > from, top);
  if ((await page.evaluate(mapBox))[2] !== before[2]) throw new Error("scrolling zoomed the map before it was clicked");
  await page.evaluate((from) => scrollTo({ top: from, behavior: "instant" }), top);
  const box = await map.boundingBox();
  await page.mouse.click(box.x + 8, box.y + box.height / 2);
  await page.mouse.wheel(0, -300);
  await until(page, "scrolling after a click did not zoom in", (width) => document.querySelector('main svg[role="application"]').getAttribute("viewBox").split(" ").map(Number)[2] < width, before[2]);
  await views(page).last().click();
  await until(page, "the last view button did not fly there", () => document.querySelector('main [role="group"] > button:last-child').getAttribute("aria-pressed") === "true");
  await map.focus();
  const width = (await page.evaluate(mapBox))[2];
  await page.keyboard.press("-");
  await until(page, "the minus key did not zoom out", (old) => document.querySelector('main svg[role="application"]').getAttribute("viewBox").split(" ").map(Number)[2] > old, width);
});

await story("the home map zooms with its buttons, without a wheel or a pinch", "/", { reducedMotion: "reduce" }, async (page) => {
  await until(page, "the map did not start on Maddela", pressed, "Maddela", 3000);
  const width = async () => (await page.evaluate(mapBox))[2], start = await width();
  await page.locator("main .hm-zoom button").first().click();
  if ((await width()) >= start) throw new Error("the plus button did not zoom in");
  await page.locator("main .hm-zoom button").last().click();
  await page.locator("main .hm-zoom button").last().click();
  if ((await width()) <= start) throw new Error("the minus button did not zoom out");
});

await story("on a phone the bar at the bottom goes to the four main places and never covers the end of a page", "/", phone, async (page) => {
  const bar = page.locator("nav.phone-bar");
  for (const path of ["/services/", "/barangays/", "/contact/", "/"]) {
    await bar.locator(`a[href="${path}"]`).click();
    await page.waitForURL((url) => url.pathname === path);
    await until(page, `${path} is not marked as the place you are`, (want) => document.querySelector("nav.phone-bar [aria-current]")?.getAttribute("href") === want, path);
  }
  const hidden = await page.evaluate(() => {
    scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    return document.querySelector(".footer-bottom").getBoundingClientRect().bottom > document.querySelector("nav.phone-bar").getBoundingClientRect().top;
  });
  if (hidden) throw new Error("the bar covers the last lines of the page");
});

if (name !== "firefox") await story("on a touch screen the first tap names a barangay and the second opens it", "/", { ...phone, reducedMotion: "reduce" }, async (page) => {
  await until(page, "the barangay outlines did not load", () => document.querySelectorAll("main svg [data-slug]").length === 32);
  await page.locator('main svg[role="application"]').scrollIntoViewIfNeeded();
  await page.waitForTimeout(1500);
  const box = await page.locator('main svg [data-slug="villa-gracia"]').boundingBox(), spot = [box.x + box.width / 2, box.y + box.height / 2];
  await page.touchscreen.tap(...spot);
  await until(page, "the first tap did not name Villa Gracia", () => { const tip = document.querySelector("main .hm-tip"); return /Villa Gracia/.test(tip.innerText) && getComputedStyle(tip).opacity === "1"; });
  if (!page.url().endsWith("/") || page.url().includes("villa-gracia")) throw new Error("the first tap already left the page");
  await page.touchscreen.tap(...spot);
  await page.waitForURL("**/government/barangays/villa-gracia/**");
});

await story("the home map skips its opening flight for people who ask for less motion", "/", { reducedMotion: "reduce" }, async (page) => {
  await until(page, "the map did not start on Maddela", pressed, "Maddela", 3000);
});

await story("the home map on a phone loads light, and its view buttons scroll sideways", "/", phone, async (page) => {
  const pictures = [];
  page.on("request", (request) => /\/images\/map\/(maddela|town)-/.test(request.url()) && pictures.push(request.url()));
  await page.locator('main svg[role="application"]').scrollIntoViewIfNeeded();
  await until(page, "the map did not land on Maddela", pressed, "Maddela");
  await page.waitForTimeout(3500);
  if (pictures.length) throw new Error(`a first visit fetched the close-up pictures: ${pictures.join(", ")}`);
  if (await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1)) throw new Error("the page is wider than the phone");
  const group = page.locator('main [role="group"]:has(> button[aria-pressed])');
  if (!(await group.evaluate((element) => element.scrollWidth >= element.clientWidth && getComputedStyle(element).overflowX === "auto"))) throw new Error("the view buttons cannot scroll sideways");
  await views(page).last().tap();
  await until(page, "tapping the last view button did not fly there", () => document.querySelector('main [role="group"] > button:last-child').getAttribute("aria-pressed") === "true");
});

await story("site search opens a barangay, and says so when nothing matches", "/", {}, async (page) => {
  const form = page.getByRole("search").first(), field = form.getByRole("combobox");
  await field.fill("qqqzzz");
  await form.locator('a[href^="/services"]').first().waitFor();
  if (await form.getByRole("option").count()) throw new Error("nonsense words found something");
  await field.fill("dipintin");
  await form.getByRole("option").first().waitFor();
  await field.press("Enter");
  await page.waitForURL("**/barangays/dipintin/**");
  await page.getByRole("heading", { level: 1, name: /dipintin/i }).waitFor();
});

await story("site search sends urgent and everyday words to the right page", "/", {}, async (page) => {
  const answers = { asawa: "/contact", "sinasaktan ako": "/contact", binubugbog: "/contact", nahimatay: "/contact", ginahasa: "/contact", bakwit: "/services/public-safety", gamot: "/services/health", hospital: "/services/health", "history of maddela": "/legal-history", patay: "/services/certificates", lindol: "/services/public-safety", cabuaan: "/government/barangays/cabua-an" };
  const home = page.url();
  for (const [words, path] of Object.entries(answers)) {
    if (page.url() !== home) await open(page, "/");
    const form = page.getByRole("search").first(), field = form.getByRole("combobox");
    await field.fill(words);
    await form.getByRole("option").first().waitFor();
    await field.press("Enter");
    await page.waitForURL((url) => url.href !== home);
    const opened = new URL(page.url()).pathname.replace(/\/$/, "");
    if (opened !== path) throw new Error(`"${words}" opens ${opened}, not ${path}`);
  }
});

await story("a health word in either language opens the list already narrowed to it", "/", {}, async (page) => {
  const needs = { ngipin: "dental-care", "kagat ng aso": "animal-bites" };
  for (const [words, need] of Object.entries(needs)) {
    // The second search starts on the health page itself, where only the part after "#" changes.
    const form = page.getByRole("search").first();
    if (!(await form.isVisible())) await page.locator('header button[aria-haspopup="dialog"]').click();
    const field = page.getByRole("combobox", { name: /BetterMaddela/ }).first();
    await field.fill(words);
    await page.getByRole("option").first().waitFor();
    await field.press("Enter");
    await page.waitForURL(`**/services/health/#${need}`);
    await until(page, `"${words}" did not pick ${need}`, (want) => {
      const pressed = document.querySelector('main [role="group"] button[aria-pressed="true"]');
      return pressed?.textContent.toLowerCase().replace(/ /g, "-") === want && document.querySelectorAll("main li.place-card").length < 5;
    }, need);
  }
});

await story("a barangay page's works link opens the map on that barangay", "/government/barangays/dipintin/", {}, async (page) => {
  const said = await page.getByRole("heading", { level: 2, name: /public works? on record/i }).innerText(), count = Number(said.match(/\d+/)?.[0] ?? 0);
  await page.locator('main a[href="/projects/?barangay=dipintin"]').click();
  await page.waitForURL("**/projects/?barangay=dipintin");
  await until(page, `the map is not on Dipintin with ${count} works`, (want) =>
    document.querySelector("main select")?.value === "dipintin" && document.querySelectorAll("main details ul.works > li").length === want, count);
});

const applyLinks = 'main a[href="https://clearance.nbi.gov.ph"], main a[href="https://firsttimejobseekers.nbi.gov.ph"]';
for (const [day, clock, count] of [["before NBI's new system starts", "2026-12-28T09:00:00+08:00", 0], ["after it starts", "2027-01-05T09:00:00+08:00", 2]]) {
  await story(`NBI application links ${count ? "show" : "stay away"} ${day}`, "/services/certificates/", { clock }, async (page) => {
    await page.waitForTimeout(300);
    await until(page, `expected ${count} NBI application links`, ([selector, want]) => document.querySelectorAll(selector).length === want, [applyLinks, count]);
  });
}

await story("the questions page reads in Filipino after switching", "/faq/", {}, async (page) => {
  await page.getByRole("button", { name: /Filipino/ }).first().click();
  await until(page, "the page is still in English", () => {
    const main = document.querySelector("main");
    return main.querySelector('[lang="fil"] h1') !== null && !/official government website|Something wrong here/.test(main.textContent) && main.querySelector('a[href="tel:911"]') !== null;
  });
});

await story("ordinance search shows only what matches", "/legislative/", {}, async (page) => {
  const field = page.getByRole("main").getByRole("searchbox");
  const shown = () => page.locator("main .gov-ord-list li").evaluateAll((items) => items.filter((item) => item.checkVisibility()).map((item) => item.textContent.toLowerCase()));
  await field.fill("tricycle");
  await until(page, "nothing matched", () => { const seen = [...document.querySelectorAll("main .gov-ord-list li")].filter((item) => item.checkVisibility()); return seen.length > 0 && seen.every((item) => item.textContent.toLowerCase().includes("tricycle")) && /found/.test(document.querySelector("main [aria-live]")?.textContent ?? ""); });
  const found = await shown(), said = Number((await page.locator("main [aria-live]").first().innerText()).match(/\d+/)?.[0]);
  if (found.some((text) => !text.includes("tricycle"))) throw new Error("it shows titles without the word");
  if (found.length !== said) throw new Error(`it says ${said} but shows ${found.length}`);
  await field.fill("qqqzzz");
  await until(page, "nonsense words still show titles", () => ![...document.querySelectorAll("main .gov-ord-list li")].some((item) => item.checkVisibility()));
});

await story("the storm map starts, pauses, jumps and shows a month", "/statistics/", {}, async (page) => {
  await unfold(page, "storms");
  const box = page.locator("[data-mode]").filter({ has: page.getByRole("slider", { name: /storm/i }) });
  await box.locator('[role="img"]').first().evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  await box.and(page.locator('[data-mode="playing"]')).waitFor();
  await box.getByRole("button", { name: /pause/i }).click();
  const slider = box.getByRole("slider"), first = await slider.getAttribute("aria-valuetext");
  await slider.fill(await slider.getAttribute("max"));
  await page.waitForTimeout(100);
  if ((await slider.getAttribute("aria-valuetext")) === first) throw new Error("the slider did not move to another storm");
  const month = box.getByRole("button", { name: /^Oct/ }), count = Number((await month.getAttribute("aria-label")).match(/\d+/)[0]);
  await month.click();
  await box.locator("path.is-picked").first().waitFor({ state: "attached" });
  const lit = await box.locator("path.is-picked").count();
  if (lit !== count) throw new Error(`October counts ${count} storms but the map lights ${lit}`);
});

await story("the storm map stays still for people who ask for less motion", "/statistics/", { reducedMotion: "reduce" }, async (page) => {
  await unfold(page, "storms");
  const box = page.locator("[data-mode]").filter({ has: page.getByRole("slider", { name: /storm/i }) });
  await box.locator('[role="img"]').first().evaluate((node) => node.scrollIntoView({ block: "center", behavior: "instant" }));
  const moved = await box.and(page.locator('[data-mode="playing"]')).waitFor({ timeout: 3000 }).then(() => true, () => false);
  if (moved) throw new Error("it moved");
});

await story("project filter and year slider agree with the list", "/projects/", {}, async (page) => {
  const kind = page.locator('main [role="group"] button[aria-pressed="false"]').filter({ hasText: /\d+\s*$/ }).first();
  const count = Number((await kind.innerText()).match(/(\d+)\s*$/)[1]), list = page.locator("main details ul.works > li");
  await kind.click();
  await until(page, `the button counts ${count} works but the list does not`, (want) => document.querySelectorAll("main details ul.works > li").length === want, count);
  const years = page.getByRole("main").getByRole("slider").first();
  await years.fill(await years.getAttribute("min"));
  await page.waitForTimeout(100);
  if ((await list.count()) >= count) throw new Error("the year slider changed nothing");
});

await story("the government page labels community-reported added council seats", "/government/", {}, async (page) => {
  const council = page.locator("main .town-council");
  const text = await council.innerText();
  for (const want of ["Reynaldo Ramos", "Roxanne Valdez", "Rudy Rafael", "Community-reported, awaiting official confirmation"]) {
    if (!text.includes(want)) throw new Error(`/government/ is missing "${want}"`);
  }
});

await story("the officials list narrows to one barangay", "/government/barangay-officials/", {}, async (page) => {
  const pick = page.getByRole("main").getByRole("list", { name: /barangays/i }).getByRole("button").nth(5);
  const barangay = (await pick.innerText()).trim();
  await pick.click();
  await until(page, `choosing ${barangay} did not show only ${barangay}`, (want) => {
    const headings = [...document.querySelectorAll("main h2")].filter((heading) => heading.checkVisibility()).map((heading) => heading.textContent.trim());
    const pages = [...document.querySelectorAll('main a[href^="/government/barangays/"]')].filter((link) => link.checkVisibility()).map((link) => link.getAttribute("href"));
    return headings.includes(want) && new Set(pages).size === 1 && document.querySelector('main button[aria-pressed="true"]')?.textContent.trim() === want;
  }, barangay);
});

await story("an officials search finds a name across barangays and clears back", "/government/barangay-officials/", {}, async (page) => {
  const main = page.getByRole("main"), field = main.getByRole("searchbox");
  await field.fill("kagawad");
  await until(page, "a seat word finds no Sangguniang Barangay members", () => {
    const cells = [...document.querySelectorAll("main tbody tr td:nth-child(2)")].map((cell) => cell.textContent);
    return cells.length > 0 && cells.every((text) => text === "Sangguniang Barangay Member");
  });
  await field.fill("qqqzzz");
  await until(page, "nonsense still lists officials", () => document.querySelectorAll("main tbody tr").length === 0);
  await main.getByRole("button", { name: /clear/i }).first().click();
  await until(page, "clearing did not bring a barangay back", () => document.querySelectorAll("main tbody tr").length > 0 && document.querySelector('main button[aria-pressed="true"]') !== null);
});

await story("picking a need leaves the places that offer it, with the way there", "/services/health/", {}, async (page) => {
  const main = page.getByRole("main"), places = main.locator("li.place-card"), all = await places.count();
  await main.getByRole("group").getByRole("button", { name: "Animal bites" }).click();
  await until(page, `picking a need did not narrow ${all} places to one`, () => document.querySelectorAll("main li.place-card").length === 1);
  const way = places.first().locator('a[href*="/maps/dir/"]').last();
  // The hospital's checked point.
  if (!(await way.getAttribute("href")).endsWith("destination=16.3286384,121.6587085")) throw new Error("the directions do not go to the hospital");
});

await story("the barangays map names a barangay under the pointer and opens it on a click", "/barangays/", {}, async (page) => {
  const shape = page.locator('main svg path[data-slug="balligui"]');
  await shape.scrollIntoViewIfNeeded();
  await shape.hover();
  await until(page, "pointing at Balligui did not name it with its people", () => /Balligui/.test(document.querySelector(".choro-tip")?.textContent ?? "") && /\d people/.test(document.querySelector(".choro-tip").textContent));
  await shape.click();
  await page.waitForURL("**/government/barangays/balligui/**");
  await page.getByRole("heading", { level: 1, name: /balligui/i }).waitFor();
});

await story("the barangays page lists all 32 by people and its picker opens the chosen one", "/barangays/", {}, async (page) => {
  const main = page.getByRole("main");
  if ((await main.locator('ol a[href^="/government/barangays/"]').count()) !== 32) throw new Error("the list does not link all 32 barangays");
  await main.getByRole("combobox", { name: /barangay/i }).selectOption("dipintin");
  await main.locator('a[href="/government/barangays/dipintin/"]').filter({ hasText: /open/i }).click();
  await page.waitForURL("**/government/barangays/dipintin/**");
});

await story("choosing a barangay offers that barangay's page", "/services/environment/", {}, async (page) => {
  const main = page.getByRole("main");
  await main.getByRole("combobox", { name: /barangay/i }).selectOption("dipintin");
  await main.locator('a[href="/government/barangays/dipintin/"]').click();
  await page.waitForURL("**/government/barangays/dipintin/**");
});

await story("the mayor's office has no phone number, so the contact page offers its email instead", "/contact/", {}, async (page) => {
  const office = page.locator("#municipal");
  if ((await office.locator('a[href^="mailto:"]').count()) < 2) throw new Error("the unpublished phone line does not offer the email");
  if (await office.locator('a[href^="tel:"]').count()) throw new Error("the mayor's office shows a phone number no record gives");
  await office.locator('a[href*="/maps/dir/"]').waitFor();
});

await story("every service page and the contact page end with where to go next", "/services/", {}, async (page) => {
  const paths = ["/services/", "/contact/", ...["certificates", "business", "tax-payments", "social-services", "health", "agriculture", "infrastructure", "education", "public-safety", "environment"].map((slug) => `/services/${slug}/`)];
  for (const path of paths) {
    if (path !== "/services/") await open(page, path);
    if ((await page.locator("main nav.next-steps li a").count()) < 3) throw new Error(`${path} does not end with three next steps`);
  }
});

await story("the chosen language holds on the next page", "/", {}, async (page) => {
  const filipino = page.getByRole("button", { name: /Filipino/ }).first();
  await filipino.click();
  await open(page, "/contact/");
  await until(page, "the next page forgot the language", () => [...document.querySelectorAll('button[aria-pressed="true"]')].some((button) => /Filipino/.test(button.getAttribute("aria-label") ?? "")));
});

await story("the data downloads list nine tables, a manifest and the files", "/sources/#download", {}, async (page) => {
  const section = page.locator("#download");
  if ((await section.locator("li").count()) !== 9) throw new Error("it does not list nine tables");
  await section.locator('a[href="/data/index.json"]').waitFor();
  await section.locator('a[href="/data/national-budget.csv"][download]').waitFor();
  await section.locator('a[href="/data/bir-zonal-values.csv"][download]').waitFor();
});

await story("the open data page offers every table as CSV and JSON, and the manifest", "/open-data/", {}, async (page) => {
  const main = page.locator("main");
  if ((await main.locator('a[href^="/data/"][href$=".csv"][download]').count()) !== 9) throw new Error("it does not offer nine CSV files");
  if ((await main.locator('a[href^="/data/"][href$=".json"][download]').count()) !== 9) throw new Error("it does not offer nine JSON files");
  await main.locator('a[href="/data/index.json"]').waitFor();
});

await story("the search page lists what its address asks for, and offers a way on when nothing matches", "/search/?q=dipintin", {}, async (page) => {
  await page.locator('main a[href^="/government/barangays/dipintin"]').first().waitFor();
  const form = page.getByRole("search").last();
  await form.getByRole("searchbox").fill("qqqzzz");
  await form.getByRole("searchbox").press("Enter");
  await page.waitForURL(/q=qqqzzz/);
  await until(page, "nonsense words still list results", () => !document.querySelector('main a[href^="/government/barangays/"]'));
  await page.locator('main a[href="/services/"]').first().waitFor();
});

await story("a missing page searches without leaving a dead end", "/404.html", {}, async (page) => {
  const form = page.locator('main form[action="/search/"]');
  await form.getByRole("searchbox").fill("dipintin");
  await form.getByRole("searchbox").press("Enter");
  await page.waitForURL(/\/search\/\?q=dipintin/);
  await page.locator('main a[href^="/government/barangays/dipintin"]').first().waitFor();
});

await story("a barangay page shows its schools and BIR land tax values, and the tax page links there", "/government/barangays/poblacion-norte/", {}, async (page) => {
  const schools = page.locator("#schools");
  await schools.getByRole("heading", { level: 2 }).waitFor();
  if (!(await schools.locator("ul.facil-schools li").count())) throw new Error("Poblacion Norte lists no schools");
  const zonal = await unfold(page, "zonal-values");
  const zonalText = await zonal.innerText();
  if (!zonalText.includes("030-2022")) throw new Error("BIR zonal values do not cite Department Order 030-2022");
  await zonal.locator(".fold-body details > summary").click();
  if (!(await zonal.locator("tbody tr").count())) throw new Error("BIR zonal values table has no rows");
  await (await notes(page)).locator('a[href="/data/bir-zonal-values.csv"][download]').waitFor();
  await open(page, "/services/tax-payments/");
  const taxZonal = page.locator("#zonal-values");
  await taxZonal.getByRole("combobox").selectOption("poblacion-norte");
  await taxZonal.locator('a[href="/government/barangays/poblacion-norte/#zonal-values"]').waitFor();
  await (await notes(page)).locator('a[href="/data/bir-zonal-values.csv"][download]').waitFor();
  await open(page, "/government/barangays/poblacion-norte/#zonal-values");
  await until(page, "a link to the land tax values does not open them", () => document.getElementById("zonal-values").open);
});

await story("the education page lists Maddela's 41 schools and opens a barangay's schools", "/services/education/", {}, async (page) => {
  const section = page.locator("#schools");
  const text = await section.innerText();
  if (!text.includes("41") || !text.includes("9,901")) throw new Error("the education page does not show 41 schools and 9,901 learners");
  await section.locator("details > summary").click();
  if ((await section.locator("details ul li").count()) !== 41) throw new Error("the schools list does not show all 41 schools");
  await section.locator('a[href="/government/barangays/poblacion-norte/#schools"]').first().waitFor();
  await (await notes(page)).locator('a[href="/data/schools.csv"][download]').waitFor();
});

await story("the budget page shows combined barangay accounts and their download links", "/budget/#barangay-books", {}, async (page) => {
  const section = page.locator("#barangay-books");
  await section.locator("details > summary").click();
  const text = await section.innerText();
  if (!text.includes("32 barangays") || !text.includes("123.4")) throw new Error("combined barangay accounts are missing 2025 totals");
  if (await page.locator("#disclosure-maddela-coa-barangay-finances-2014-2025").count()) throw new Error("combined barangay accounts leaked into disclosures");
  if ((await section.locator("tbody tr").count()) !== 12) throw new Error("combined barangay accounts table does not list 12 years");
  const files = await notes(page);
  await files.locator('a[href="/data/barangay-accounts.csv"][download]').waitFor();
  await files.locator('a[href="/data/barangay-accounts.json"][download]').waitFor();
});

await story("the 2027 budget compares four versions and lists what was left out", "/budget/#national", {}, async (page) => {
  const folds = page.locator("#national .stages details");
  await folds.nth(0).locator("summary").click();
  const heads = await folds.nth(0).locator("thead th").allInnerTexts();
  if (!["NEP", "House", "Senate", "Bicam"].every((word) => heads.some((head) => head.includes(word)))) throw new Error(`the table columns are ${heads.join(", ")}`);
  if (!(await folds.nth(0).locator("tbody td", { hasText: "Dropped" }).count())) throw new Error("no dropped line is marked");
  if (await folds.nth(0).locator("tbody td", { hasText: /^₱0(\.0)?M?$/ }).count()) throw new Error("a missing amount is shown as zero");
  await folds.nth(1).locator("summary").click();
  if ((await folds.nth(1).locator("li").count()) !== 11) throw new Error("it does not list the 11 lines left out");
});

await story("the tax page offers the 2027 dates as a calendar file", "/services/tax-payments/", { clock: "2026-12-28T09:00:00+08:00" }, async (page) => {
  const link = page.locator('main a[href="/calendar/maddela-tax-dates-2027.ics"][download]');
  await link.waitFor();
  if (!(await page.request.get(await link.evaluate((node) => node.href))).ok()) throw new Error("the calendar file is missing");
});

await story("voter registration offers its dates as a calendar file", "/services/#vote", { clock: "2026-12-28T09:00:00+08:00" }, async (page) => {
  const link = page.locator('#vote a[href="/calendar/maddela-voter-registration-2027.ics"][download]');
  await link.waitFor();
  if (!(await page.request.get(await link.evaluate((node) => node.href))).ok()) throw new Error("the calendar file is missing");
});

const inView = (id) => {
  const box = document.getElementById(id)?.getBoundingClientRect();
  return Boolean(box) && box.top > -5 && box.top < innerHeight * 0.6;
};
for (const [kind, options] of [["a computer", {}], ["a phone", phone]]) {
  await story(`/faq/#wrong opens at how to report a mistake on ${kind}`, "/faq/#wrong", options, async (page) => {
    await until(page, "the page did not go to that part", inView, "wrong");
    if (!(await page.locator('#wrong a[href*="/issues/new"]').first().isVisible())) throw new Error("the report link is not there");
  });
}

await story("the home map still answers after a visitor starts at the bottom of the page", "/", {}, async (page) => {
  for (const arrive of ["reload", "back"]) {
    await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
    await until(page, "the page did not reach its end", () => scrollY > innerHeight);
    if (arrive === "reload") await page.reload();
    else {
      await page.locator('footer a[href="/faq/"]').first().click();
      await page.waitForURL(/faq/);
      await page.goBack();
      await page.waitForURL((url) => url.pathname === "/");
    }
    await views(page).first().scrollIntoViewIfNeeded();
    await views(page).nth(1).click();
    await until(page, `the view buttons did not answer after ${arrive}`, () => document.querySelector('main [role="group"] > button:nth-child(2)').getAttribute("aria-pressed") === "true");
  }
});

await story("printing shows every part finished, with no number caught while it counts up", "/government/", {}, async (page) => {
  await page.emulateMedia({ media: "print" });
  const left = await page.evaluate(() => {
    window.dispatchEvent(new Event("beforeprint"));
    const hidden = [...document.querySelectorAll("[data-r] :is(.rise, .fade)")].filter((part) => getComputedStyle(part).opacity !== "1").length;
    const wrong = [...document.querySelectorAll("[data-count]")].filter((part) => Number(part.textContent.replace(/[^0-9.]/g, "")) !== Number(part.dataset.count)).length;
    return { hidden, wrong };
  });
  if (left.hidden || left.wrong) throw new Error(`${left.hidden} parts would print blank and ${left.wrong} numbers would print wrong`);
});

await story("a source link opens the right record", "/projects/", {}, async (page) => {
  const link = (await notes(page)).locator('a[href*="/sources"][href*="#record-"]').first(), id = (await link.getAttribute("href")).split("#")[1];
  const opened = (want) => { const record = document.getElementById(want); return Boolean(record?.open) && record.querySelector("a, p").checkVisibility(); };
  await link.click();
  await page.waitForURL(`**/sources/#${id}`);
  await until(page, `${id} did not open after a click`, opened, id);
  await until(page, `${id} is open but not on screen`, inView, id);
  await page.goto("about:blank");
  await open(page, `/sources/#${id}`);
  await until(page, `${id} did not open from its address`, opened, id);
  await until(page, `${id} is open but not on screen from its address`, inView, id);
});

await story("health page and barangay pages show DOH NHFR laboratories and all 32 barangay health stations", "/services/health/", {}, async (page) => {
  const nhfr = page.locator("#nhfr-facilities");
  await nhfr.waitFor();
  const labs = await nhfr.locator("> ul.works > li").count();
  if (labs !== 2) throw new Error(`expected 2 private clinical laboratories, got ${labs}`);
  await nhfr.locator("details > summary").click();
  const stations = await nhfr.locator("details ul.works > li").count();
  if (stations !== 32) throw new Error(`expected 32 barangay health stations, got ${stations}`);
  await open(page, "/government/barangays/poblacion-sur/");
  const localCount = await page.locator("#health-facilities ul.works > li").count();
  if (localCount !== 3) throw new Error(`expected 3 health facilities in Poblacion Sur, got ${localCount}`);
});

await story("facts inside their check date carry no warning", "/contact/", {}, async (page) => {
  await page.waitForTimeout(300);
  if (await page.locator(".record-due").count()) throw new Error("a fresh fact is marked as old");
});
for (const path of ["/contact/", "/government/", "/services/health/", "/government/barangays/dipintin/"]) {
  await story(`facts past their check date say so on ${path}`, path, { clock: "2099-06-01T00:00:00Z" }, async (page) => {
    const mark = page.locator("main .record-due").first();
    await mark.waitFor();
    if (!/\d{4}/.test(await mark.innerText())) throw new Error("the warning does not say when we last checked");
  });
}

// The day a page is opened is not the day it was built. A page that prints the date differently breaks in React.
const year = new Date().getFullYear() + 1;
for (const [place, options] of [["Maddela", { timezoneId: "Asia/Manila" }], ["California", { timezoneId: "America/Los_Angeles" }]]) {
  await story(`no page breaks on January 1, ${year}, in ${place}`, "/", { ...options, clock: `${year}-01-01T00:10:00+08:00` }, async (page) => {
    for (const path of ["/contact/", "/services/", "/services/health/", "/government/", "/statistics/", "/budget/", "/news/", "/visit/", "/government/barangays/dipintin/"]) await open(page, path);
  });
}

await browser.close();
close();
if (errors.length > 0) {
  console.error(`Behavior check failed in ${name} (${errors.length} of ${told} stories).`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else console.log(`Behavior check passed in ${name}: ${told} stories.`);
