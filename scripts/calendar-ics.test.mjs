import assert from "node:assert/strict";
import { existsSync, readFileSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import { dirname, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const srcRoot = resolve(repoRoot, "src");

function resolveLocalFile(basePath) {
  const candidates = [basePath, `${basePath}.ts`, `${basePath}.tsx`, resolve(basePath, "index.ts")];
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile()) {
      return pathToFileURL(candidate).href;
    }
  }
  return null;
}

registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const target = resolveLocalFile(resolve(srcRoot, specifier.slice(2)));
      if (target) return { shortCircuit: true, url: target };
    }
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
      const target = resolveLocalFile(resolve(dirname(fileURLToPath(context.parentURL)), specifier));
      if (target) return { shortCircuit: true, url: target };
    }
    return nextResolve(specifier, context);
  },
  load(url, context, nextLoad) {
    if (url.startsWith("file:") && url.endsWith(".json")) {
      const source = readFileSync(fileURLToPath(url), "utf8");
      return { format: "module", shortCircuit: true, source: `export default ${source};` };
    }
    return nextLoad(url, context);
  },
});

const calendarMod = await import("../src/lib/calendar-ics.ts");
const taxRoute = await import("../src/app/calendar/maddela-tax-dates-2027.ics/route.ts");
const voterRoute = await import("../src/app/calendar/maddela-voter-registration-2027.ics/route.ts");
const { SITE_URL } = await import("../src/lib/site.ts");

const {
  CALENDAR_FILES,
  ICS_PRODID,
  addDaysIso,
  buildIcsCalendar,
  buildTaxDatesIcs,
  buildVoterRegistrationIcs,
  escapeIcsText,
  foldIcsLine,
  formatIcsDate,
  formatIcsDtstamp,
} = calendarMod;

const recordsJson = JSON.parse(readFileSync(resolve(srcRoot, "data/civic/records.json"), "utf8"));
const getCivicRecord = (id) => {
  const found = recordsJson.records.find((record) => record.id === id);
  assert.ok(found, `Expected civic record ${id} in records.json`);
  return found;
};

function unfoldLines(ics) {
  return ics.slice(0, -2).replace(/\r\n[ \t]/g, "").split("\r\n");
}

function unescapeIcsText(value) {
  let out = "";
  for (let i = 0; i < value.length; i += 1) {
    if (value[i] === "\\" && i + 1 < value.length) {
      const next = value[i + 1];
      if (next === "n" || next === "N") out += "\n";
      else out += next;
      i += 1;
    } else {
      out += value[i];
    }
  }
  return out;
}

function parseEvents(ics) {
  const lines = unfoldLines(ics);
  const events = [];
  let current = null;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      assert.equal(current, null, "Nested BEGIN:VEVENT is not allowed");
      current = {};
      continue;
    }
    if (line === "END:VEVENT") {
      assert.notEqual(current, null, "Unexpected END:VEVENT without BEGIN:VEVENT");
      events.push(current);
      current = null;
      continue;
    }
    if (current) {
      const colon = line.indexOf(":");
      assert.ok(colon > 0, `Malformed property line: ${line}`);
      const key = line.slice(0, colon);
      const value = line.slice(colon + 1);
      current[key] = value;
    }
  }

  assert.equal(current, null, "Unclosed BEGIN:VEVENT");
  return events;
}

function assertRfc5545Compliance(ics, label) {
  assert.ok(ics.endsWith("\r\n"), `${label}: must end with CRLF`);
  assert.equal(ics.replace(/\r\n/g, "").includes("\n"), false, `${label}: must not contain bare LF`);
  assert.equal(ics.replace(/\r\n/g, "").includes("\r"), false, `${label}: must not contain bare CR`);

  const bytes = Buffer.from(ics, "utf8");
  const decoded = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  assert.equal(decoded, ics, `${label}: must be valid UTF-8`);
  assert.equal(ics.includes("\uFFFD"), false, `${label}: must not contain UTF-8 replacement chars`);

  const physicalLines = ics.slice(0, -2).split("\r\n");
  for (const [index, line] of physicalLines.entries()) {
    const octets = Buffer.byteLength(line, "utf8");
    assert.ok(
      octets <= 75,
      `${label}: physical line ${index + 1} is ${octets} octets (> 75): ${line}`,
    );
  }

  const unfolded = unfoldLines(ics);
  assert.equal(unfolded[0], "BEGIN:VCALENDAR", `${label}: must start with BEGIN:VCALENDAR`);
  assert.equal(unfolded.at(-1), "END:VCALENDAR", `${label}: must end with END:VCALENDAR`);
  assert.ok(unfolded.includes("VERSION:2.0"), `${label}: missing VERSION:2.0`);
  assert.ok(unfolded.includes(`PRODID:${ICS_PRODID}`), `${label}: missing PRODID`);
  assert.ok(unfolded.includes("CALSCALE:GREGORIAN"), `${label}: missing CALSCALE:GREGORIAN`);
  assert.equal(
    unfolded.some((line) => line.startsWith("METHOD:")),
    false,
    `${label}: standalone static ICS must omit METHOD (RFC 5545 §3.7.2 / RFC 5546)`,
  );
  assert.ok(
    unfolded.some((line) => line.startsWith("X-WR-CALNAME:")),
    `${label}: missing X-WR-CALNAME`,
  );

  const beginCount = unfolded.filter((line) => line === "BEGIN:VEVENT").length;
  const endCount = unfolded.filter((line) => line === "END:VEVENT").length;
  assert.equal(beginCount, endCount, `${label}: mismatched BEGIN:VEVENT / END:VEVENT count`);
  assert.ok(beginCount > 0, `${label}: must contain at least one VEVENT`);
}

test("escapeIcsText escapes RFC 5545 special characters and normalizes newlines", () => {
  const escaped = escapeIcsText("Fee: a\\b; c, d\nline2\r\nline3\rline4");
  assert.equal(escaped, "Fee: a\\\\b\\; c\\, d\\nline2\\nline3\\nline4");
  assert.equal(escapeIcsText("Clean\x00text\x07ok"), "Cleantextok");
  assert.equal(escapeIcsText("Quirino, ₱100, Niño"), "Quirino\\, ₱100\\, Niño");
});

test("foldIcsLine folds strictly at <= 75 UTF-8 octets without splitting multi-byte UTF-8 characters", () => {
  const shortLine = "SUMMARY:Short ASCII line";
  assert.equal(foldIcsLine(shortLine), shortLine);

  const exact75 = "A".repeat(75);
  assert.equal(foldIcsLine(exact75), exact75);

  const ascii76 = "A".repeat(76);
  const folded76 = foldIcsLine(ascii76);
  assert.equal(folded76, `${"A".repeat(75)}\r\n A`);

  // Place 2-byte (ñ), 3-byte (₱), and 4-byte (📅) UTF-8 scalars directly across the 75-octet boundary.
  const samples = [
    `SUMMARY:${"x".repeat(66)}ñññññ`,
    `SUMMARY:${"x".repeat(65)}₱₱₱₱₱`,
    `SUMMARY:${"x".repeat(64)}📅📅📅📅📅`,
    `DESCRIPTION:${"Paalala sa buwis sa Maddela, Quirino: ₱1,500 — Niño 📅 ".repeat(4)}`,
  ];

  for (const sample of samples) {
    const folded = foldIcsLine(sample);
    for (const part of folded.split("\r\n")) {
      const octets = Buffer.byteLength(part, "utf8");
      assert.ok(octets <= 75, `Line exceeded 75 octets (${octets}): ${part}`);
      const roundTrip = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(part, "utf8"));
      assert.equal(roundTrip, part);
    }
    assert.equal(folded.replace(/\r\n /g, ""), sample);
  }
});

test("date helpers handle month/year rollovers and reject invalid dates", () => {
  assert.equal(formatIcsDate("2027-01-20"), "20270120");
  assert.equal(formatIcsDtstamp("2026-12-23"), "20261223T000000Z");
  assert.equal(addDaysIso("2027-03-31", 1), "2027-04-01");
  assert.equal(addDaysIso("2027-06-30", 1), "2027-07-01");
  assert.equal(addDaysIso("2027-12-31", 1), "2028-01-01");
  assert.equal(addDaysIso("2028-02-28", 1), "2028-02-29");
  assert.equal(addDaysIso("2028-02-29", 1), "2028-03-01");

  assert.throws(() => formatIcsDate("2027-02-29"), /Non-existent calendar date/);
  assert.throws(() => formatIcsDate("2027-13-01"), /Non-existent calendar date/);
  assert.throws(() => formatIcsDate("not-a-date"), /Invalid ISO date/);
});

test("buildIcsCalendar rejects duplicate UIDs", () => {
  assert.throws(
    () =>
      buildIcsCalendar({
        name: "Test Calendar",
        events: [
          { uid: "dup@example.com", dtstamp: "20261227T000000Z", date: "2027-01-01", summary: "A", description: "A" },
          { uid: "dup@example.com", dtstamp: "20261227T000000Z", date: "2027-01-02", summary: "B", description: "B" },
        ],
      }),
    /Duplicate ICS UID/,
  );
});

test("buildTaxDatesIcs produces a compliant, deterministic calendar matching local-tax-due-dates-2027", () => {
  const record = getCivicRecord("local-tax-due-dates-2027");
  const ics = buildTaxDatesIcs();
  assert.equal(buildTaxDatesIcs(), ics, "Tax ICS output must be deterministic");
  assertRfc5545Compliance(ics, "tax-dates");

  const events = parseEvents(ics);
  const expectedDates = [
    ...record.data.businessTax.dueDates,
    ...record.data.propertyTax.dueDates,
  ].sort();

  assert.equal(events.length, expectedDates.length, "Expected 8 tax events (4 business + 4 property)");

  const expectedDtstamp = formatIcsDtstamp(record.lastVerified);
  const expectedServiceUrl = `${SITE_URL}/services/tax-payments/`;
  const expectedSourceUrl = `${SITE_URL}/sources/#record-local-tax-due-dates-2027`;
  const uids = new Set();

  for (const event of events) {
    assert.ok(event.UID.endsWith("@bettermaddela.vercel.app"), `Unexpected UID host: ${event.UID}`);
    assert.equal(uids.has(event.UID), false, `Duplicate UID: ${event.UID}`);
    uids.add(event.UID);

    assert.equal(event.DTSTAMP, expectedDtstamp);
    const start = event["DTSTART;VALUE=DATE"];
    const end = event["DTEND;VALUE=DATE"];
    assert.match(start, /^\d{8}$/);
    const isoStart = `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`;
    assert.equal(end, formatIcsDate(addDaysIso(isoStart, 1)), `DTEND must be exclusive next day for ${isoStart}`);

    const summary = unescapeIcsText(event.SUMMARY);
    assert.equal(summary.includes("—"), false, `Summary must not contain em dash: ${summary}`);
    assert.equal(summary.includes("·"), false, `Summary must not contain middot: ${summary}`);

    const description = unescapeIcsText(event.DESCRIPTION);
    assert.match(description, /Republic Act No\. 7160/);
    assert.match(description, /The Sangguniang Bayan may extend or change local tax dates/);
    assert.match(description, /confirm with the Municipal Treasurer before paying/i);
    assert.match(description, /independent volunteer civic-information project/);
    assert.ok(description.includes(expectedServiceUrl), "Missing service backlink in description");
    assert.ok(description.includes(expectedSourceUrl), "Missing source backlink in description");
    assert.equal(event.URL, expectedServiceUrl);

    if (event.UID.startsWith("tax-business-")) {
      assert.ok(description.includes(record.data.businessTax.section));
    } else {
      assert.ok(event.UID.startsWith("tax-property-"));
      assert.ok(description.includes(record.data.propertyTax.section));
    }
  }

  const actualDates = events
    .map((event) => event["DTSTART;VALUE=DATE"])
    .map((d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`);
  assert.deepEqual(actualDates, expectedDates);

  const dec31 = events.find((event) => event["DTSTART;VALUE=DATE"] === "20271231");
  assert.ok(dec31, "Expected 2027-12-31 property tax event");
  assert.equal(dec31["DTEND;VALUE=DATE"], "20280101");
});

test("buildVoterRegistrationIcs produces a compliant, deterministic calendar matching national-voter-registration-2026-2027", () => {
  const record = getCivicRecord("national-voter-registration-2026-2027");
  const ics = buildVoterRegistrationIcs();
  assert.equal(buildVoterRegistrationIcs(), ics, "Voter ICS output must be deterministic");
  assertRfc5545Compliance(ics, "voter-registration");

  const events = parseEvents(ics);
  const expectedDates = [
    ...new Set([
      record.data.registrationEnd,
      ...record.data.hearings.flatMap((hearing) => [hearing.applicationsTo, hearing.boardHearing]),
    ]),
  ]
    .filter((date) => date >= record.lastVerified)
    .sort();

  assert.equal(events.length, expectedDates.length, "Expected 6 voter registration events");

  const expectedDtstamp = formatIcsDtstamp(record.lastVerified);
  const expectedServiceUrl = `${SITE_URL}/services/#vote`;
  const expectedSourceUrl = `${SITE_URL}/sources/#record-national-voter-registration-2026-2027`;
  const uids = new Set();

  for (const event of events) {
    assert.ok(event.UID.endsWith("@bettermaddela.vercel.app"), `Unexpected UID host: ${event.UID}`);
    assert.equal(uids.has(event.UID), false, `Duplicate UID: ${event.UID}`);
    uids.add(event.UID);

    assert.equal(event.DTSTAMP, expectedDtstamp);
    const start = event["DTSTART;VALUE=DATE"];
    const end = event["DTEND;VALUE=DATE"];
    const isoStart = `${start.slice(0, 4)}-${start.slice(4, 6)}-${start.slice(6, 8)}`;
    assert.equal(end, formatIcsDate(addDaysIso(isoStart, 1)), `DTEND must be exclusive next day for ${isoStart}`);

    const summary = unescapeIcsText(event.SUMMARY);
    assert.equal(summary.includes("—"), false, `Summary must not contain em dash: ${summary}`);
    assert.equal(summary.includes("·"), false, `Summary must not contain middot: ${summary}`);

    const description = unescapeIcsText(event.DESCRIPTION);
    assert.ok(description.includes(record.data.hours), "Missing hours from record");
    assert.ok(description.includes(record.data.localOffice.office), "Missing local office name");
    assert.ok(description.includes(record.data.localOffice.email), "Missing local office email");
    assert.match(description, /independent volunteer civic-information project/);
    assert.match(description, /COMELEC Maddela/);
    assert.ok(description.includes(expectedServiceUrl), "Missing service backlink in description");
    assert.ok(description.includes(expectedSourceUrl), "Missing source backlink in description");
    assert.equal(event.URL, expectedServiceUrl);
  }

  const actualDates = events
    .map((event) => event["DTSTART;VALUE=DATE"])
    .map((d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`);
  assert.deepEqual(actualDates, expectedDates);

  const dec29 = events.find((event) => event["DTSTART;VALUE=DATE"] === "20261229");
  assert.ok(dec29, "Expected 2026-12-29 cutoff event");
  assert.match(unescapeIcsText(dec29.DESCRIPTION), /holiday suspension/i);

  const regEnd = events.find((event) => event["DTSTART;VALUE=DATE"] === "20270730");
  assert.ok(regEnd, "Expected 2027-07-30 registration deadline event");
  assert.match(unescapeIcsText(regEnd.SUMMARY), /Last day of COMELEC voter registration/);
});

test("all UIDs are globally unique across both calendars", () => {
  const allEvents = [
    ...parseEvents(buildTaxDatesIcs()),
    ...parseEvents(buildVoterRegistrationIcs()),
  ];
  const uids = allEvents.map((event) => event.UID);
  assert.equal(new Set(uids).size, uids.length);
});

test("static route handlers export force-static and return proper text/calendar responses", async () => {
  assert.equal(taxRoute.dynamic, "force-static");
  assert.equal(voterRoute.dynamic, "force-static");

  const taxResponse = await taxRoute.GET();
  assert.equal(taxResponse.status, 200);
  assert.equal(taxResponse.headers.get("content-type"), "text/calendar; charset=utf-8");
  assert.equal(
    taxResponse.headers.get("content-disposition"),
    `attachment; filename="${CALENDAR_FILES.taxDates2027.filename}"`,
  );
  assert.equal(await taxResponse.text(), buildTaxDatesIcs());

  const voterResponse = await voterRoute.GET();
  assert.equal(voterResponse.status, 200);
  assert.equal(voterResponse.headers.get("content-type"), "text/calendar; charset=utf-8");
  assert.equal(
    voterResponse.headers.get("content-disposition"),
    `attachment; filename="${CALENDAR_FILES.voterRegistration2027.filename}"`,
  );
  assert.equal(await voterResponse.text(), buildVoterRegistrationIcs());
});

test("CALENDAR_FILES metadata uses valid non-trailing-slash .ics hrefs and HTTPS URLs", () => {
  for (const entry of Object.values(CALENDAR_FILES)) {
    assert.ok(entry.filename.endsWith(".ics"));
    assert.equal(entry.href, `/calendar/${entry.filename}`);
    assert.equal(entry.url, `${SITE_URL}${entry.href}`);
    assert.ok(entry.url.startsWith("https://"));
    assert.ok(entry.serviceHref.startsWith("/services/"));
    assert.equal(entry.sourceHref, `/sources/#record-${entry.recordId}`);
    assert.ok(entry.label.en.length > 0 && entry.label.fil.length > 0);
    assert.ok(entry.description.en.length > 0 && entry.description.fil.length > 0);
  }
});
