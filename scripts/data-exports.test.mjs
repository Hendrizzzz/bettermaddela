// Offline unit tests for src/lib/data-exports.ts and scripts/check-data-exports.mjs.
// Run with: node --test scripts/data-exports.test.mjs
import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { BANNED_KEYS, EXPECTED_COLUMNS, parseCsv, verifyDataExportsDir } from "./check-data-exports.mjs";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

// Resolve `@/` aliases, extensionless `.ts` imports, and `.json` imports so Node 24
// can directly import and test `src/lib/data-exports.ts` without a build step.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith("@/")) {
      const base = path.join(repoRoot, "src", specifier.slice(2));
      for (const candidate of [
        `${base}.ts`,
        path.join(base, "index.ts"),
        `${base}.json`,
        base,
      ]) {
        if (existsSync(candidate)) {
          return nextResolve(pathToFileURL(candidate).href, context);
        }
      }
    }
    if (specifier.startsWith(".") && context.parentURL) {
      const dir = path.dirname(fileURLToPath(context.parentURL));
      const base = path.resolve(dir, specifier);
      if (!existsSync(base)) {
        for (const candidate of [`${base}.ts`, path.join(base, "index.ts")]) {
          if (existsSync(candidate)) {
            return nextResolve(pathToFileURL(candidate).href, context);
          }
        }
      } else if (base.endsWith(".json") && !context.importAttributes?.type) {
        return {
          url: pathToFileURL(base).href,
          importAttributes: { type: "json" },
          shortCircuit: true,
        };
      }
    }
    return nextResolve(specifier, context);
  },
});

const exportsMod = await import("../src/lib/data-exports.ts");
const {
  DATA_EXPORT_IDS,
  buildOrganizationJsonLd,
  buildSourcesJsonLd,
  createDatasetResponse,
  createIndexResponse,
  escapeCsvCell,
  getDataExportFile,
  getDataExportIndex,
  getDataExportIndexJson,
  getDatasetSummary,
  getDownloadCatalog,
  guardCsvFormula,
  serializeCsv,
  serializeJsonLd,
} = exportsMod;

test("CSV formula-injection guard prefixes dangerous strings while preserving plain numbers", () => {
  for (const input of ["=SUM(A1:A2)", "+1+1", "-2+3", "@cmd", "\t=1", "\r=1", "  =1+1", "   +cmd", " -foo", " @bar"]) {
    assert.equal(guardCsvFormula(input), `'${input}`);
  }
  assert.equal(guardCsvFormula("Santo Niño"), "Santo Niño");
  assert.equal(guardCsvFormula(""), "");

  // Numeric columns stay plain numbers, never apostrophe-prefixed.
  assert.equal(escapeCsvCell(-42.5), "-42.5");
  assert.equal(escapeCsvCell(1000000), "1000000");
  assert.equal(escapeCsvCell(0), "0");
  assert.equal(escapeCsvCell(null), "");
  assert.equal(escapeCsvCell(["Dumabato Norte", "Lusod"]), "Dumabato Norte;Lusod");
  assert.equal(escapeCsvCell('Road, "Phase 1"'), '"Road, ""Phase 1"""');
  assert.equal(escapeCsvCell("=HYPERLINK(\"https://example.com\",\"x\")"), `"'=HYPERLINK(""https://example.com"",""x"")"`);
});

test("serializeCsv emits UTF-8 BOM, CRLF endings, RFC 4180 quoting, and round-trips special characters", () => {
  const csv = serializeCsv(
    ["name", "amount", "note_safe", "list"],
    [
      { name: "Santo Niño", amount: 1500.5, note_safe: 'Line "A", ₱500', list: ["Abbag", "Dipintin"] },
      { name: "=1+1", amount: -10, note_safe: "  +2", list: [] },
    ],
  );
  const bytes = Buffer.from(csv, "utf8");
  assert.deepEqual([...bytes.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  assert.ok(csv.endsWith("\r\n"));
  assert.doesNotMatch(csv.slice(1).replaceAll("\r\n", ""), /\n/);

  const parsed = parseCsv(bytes.subarray(3).toString("utf8"));
  assert.deepEqual(parsed, [
    ["name", "amount", "note_safe", "list"],
    ["Santo Niño", "1500.5", 'Line "A", ₱500', "Abbag;Dipintin"],
    ["'=1+1", "-10", "'  +2", ""],
  ]);
});

test("dataset responses preserve exact UTF-8 BOM bytes through Response.blob().arrayBuffer()", async () => {
  const response = createDatasetResponse("barangays", "csv");
  assert.equal(response.headers.get("content-type"), "text/csv; charset=utf-8");
  assert.match(response.headers.get("content-disposition") ?? "", /barangays\.csv/);
  const buf = Buffer.from(await (await response.blob()).arrayBuffer());
  assert.deepEqual([...buf.subarray(0, 3)], [0xef, 0xbb, 0xbf]);
  assert.ok(buf.toString("utf8").includes("Santo Niño"));

  const indexRes = createIndexResponse();
  assert.equal(indexRes.headers.get("content-type"), "application/json; charset=utf-8");
  const indexBuf = Buffer.from(await (await indexRes.blob()).arrayBuffer());
  assert.equal(indexBuf.toString("utf8"), getDataExportIndexJson());
});

test("deterministic exports reconcile against records.json with strict allowlists and zero banned/excluded data", () => {
  const records = JSON.parse(readFileSync(path.join(repoRoot, "src/data/civic/records.json"), "utf8")).records;
  const index = getDataExportIndex();

  assert.equal(index.schemaVersion, "1");
  assert.deepEqual(index.datasets.map((d) => d.id), [...DATA_EXPORT_IDS]);
  assert.match(index.notice, /independent/i);

  // Re-reading yields byte-identical output.
  for (const id of DATA_EXPORT_IDS) {
    const csvA = getDataExportFile(id, "csv");
    const csvB = getDataExportFile(id, "csv");
    const jsonA = getDataExportFile(id, "json");
    const jsonB = getDataExportFile(id, "json");
    assert.equal(csvA.content, csvB.content);
    assert.equal(jsonA.content, jsonB.content);
    assert.equal(csvA.sha256, csvB.sha256);
    assert.equal(jsonA.sha256, jsonB.sha256);
  }

  // Row counts match exact reviewed Maddela datasets.
  const byId = Object.fromEntries(index.datasets.map((d) => [d.id, d]));
  assert.equal(byId.barangays.rowCount, 32);
  assert.equal(byId["national-budget"].rowCount, 171);
  assert.equal(byId["dpwh-contracts"].rowCount, 303);
  assert.equal(byId["local-projects"].rowCount, 63);
  assert.equal(byId["town-accounts"].rowCount, 12);
  assert.equal(byId["barangay-accounts"].rowCount, 12);
  assert.equal(byId["bir-zonal-values"].rowCount, 583);
  assert.equal(byId.schools.rowCount, 41);
  assert.equal(byId.sources.rowCount, 116);

  // National budget excludes 2027 draft entirely.
  const nbDoc = JSON.parse(getDataExportFile("national-budget", "json").content);
  assert.ok(nbDoc.rows.every((row) => row.stage === "enacted" && row.fiscal_year >= 2020 && row.fiscal_year <= 2026));
  assert.ok(!nbDoc.rows.some((row) => row.record_id === "national-budget-maddela-2027-draft"));
  const nbRecord = records.find((r) => r.id === "national-budget-maddela-2020-2026");
  assert.equal(
    nbDoc.rows.reduce((sum, r) => sum + r.amount_php, 0),
    nbRecord.data.items.reduce((sum, r) => sum + r.amount, 0),
  );

  // DPWH strictly excludes pointBarangay and preserves 100%-done On-Going projects honestly.
  const dpwhDoc = JSON.parse(getDataExportFile("dpwh-contracts", "json").content);
  assert.ok(!dpwhDoc.columns.some((c) => c.name === "pointBarangay"));
  assert.ok(dpwhDoc.rows.every((row) => !Object.hasOwn(row, "pointBarangay")));
  const hundredNotComplete = dpwhDoc.rows.filter(
    (row) => row.status === "On-Going" && row.completion_percent === 100,
  );
  assert.ok(hundredNotComplete.length > 0);
  assert.ok(hundredNotComplete.every((row) => /^\d{4}-\d{2}-\d{2}$/.test(row.status_as_of)));

  // Local projects preserve Not Yet Started projects without fabricating completion or amount,
  // and match per-row billboard citations exactly (never matching -1 against -10..-19).
  const lpDoc = JSON.parse(getDataExportFile("local-projects", "json").content);
  const notStarted = lpDoc.rows.filter((row) => row.status === "Not Yet Started");
  assert.equal(notStarted.length, 4);
  for (const row of notStarted) {
    assert.equal(row.completion_percent, null);
    assert.equal(row.obligation_php, null);
    assert.match(row.status_as_of, /^\d{4}-\d{2}-\d{2}$/);
  }
  for (const [code, expectedBillboard] of [
    ["RLIP-24-02-57-04-000-1", "subaybayan-billboard-11361"],
    ["LIME-25-02-57-04-000-1", "subaybayan-billboard-16702"],
    ["LIME-26-02-57-04-000-1", "subaybayan-billboard-34920"],
  ]) {
    const row = lpDoc.rows.find((item) => item.project_code === code);
    assert.ok(row, `Expected local project ${code}`);
    const billboards = row.source_ids.filter((id) => id.startsWith("subaybayan-billboard-"));
    assert.deepEqual(billboards, [expectedBillboard], `Unexpected billboard citations for ${code}`);
  }

  // Barangay accounts reconcile all 12 years (2014 to 2025) including the 2019 Errata
  // and preserve non-full submission counts in 2022 and 2023.
  const brgyAcctDoc = JSON.parse(getDataExportFile("barangay-accounts", "json").content);
  const brgyAcctRecord = records.find((r) => r.id === "maddela-coa-barangay-finances-2014-2025");
  assert.deepEqual(
    brgyAcctDoc.rows.map((r) => r.calendar_year),
    [2014, 2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025],
  );
  assert.deepEqual(
    brgyAcctDoc.rows.find((r) => r.calendar_year === 2019).source_ids,
    ["coa-afr-lgu-2019-errata-1"],
  );
  assert.equal(brgyAcctDoc.rows.find((r) => r.calendar_year === 2022).submitted_count, 26);
  assert.equal(brgyAcctDoc.rows.find((r) => r.calendar_year === 2023).submitted_count, 31);
  const brgy2025 = brgyAcctDoc.rows.find((r) => r.calendar_year === 2025);
  const rawBrgy2025 = brgyAcctRecord.data.series.find((r) => r.year === 2025);
  assert.equal(brgy2025.assets_thousand_php, rawBrgy2025.assets);
  assert.equal(brgy2025.liabilities_thousand_php, rawBrgy2025.liabilities);
  assert.equal(brgy2025.equity_thousand_php, rawBrgy2025.equity);
  assert.equal(brgy2025.revenue_thousand_php, rawBrgy2025.revenue);
  assert.equal(brgy2025.expenses_thousand_php, rawBrgy2025.expenses);
  assert.equal(brgy2025.net_income_thousand_php, rawBrgy2025.netIncome);

  // BIR zonal values cover all 32 barangays (583 rows), preserve CR code, and normalize
  // the BIR workbook's "Comemrcial Regular" typo to "Commercial Regular".
  const birDoc = JSON.parse(getDataExportFile("bir-zonal-values", "json").content);
  const birRecord = records.find((r) => r.id === "bir-zonal-values-maddela");
  assert.equal(birDoc.rows.length, 583);
  assert.equal(new Set(birDoc.rows.map((r) => r.barangay)).size, 32);
  assert.equal(Math.min(...birDoc.rows.map((r) => r.value_php_per_sqm)), birRecord.data.summary.minValuePerSqm);
  assert.equal(Math.max(...birDoc.rows.map((r) => r.value_php_per_sqm)), birRecord.data.summary.maxValuePerSqm);
  const crRows = birDoc.rows.filter((r) => r.classification_code === "CR");
  assert.ok(crRows.length > 0);
  assert.ok(crRows.every((r) => r.classification_label === "Commercial Regular"));
  assert.ok(birDoc.rows.every((r) => !/comemrcial/i.test(r.classification_label)));
  for (let i = 1; i < birDoc.rows.length; i += 1) {
    const prev = birDoc.rows[i - 1];
    const curr = birDoc.rows[i];
    assert.ok(
      prev.barangay < curr.barangay || (prev.barangay === curr.barangay && prev.sheet_row < curr.sheet_row),
      "bir-zonal-values rows must be deterministically sorted by barangay, sheet_row",
    );
  }

  // DepEd schools export reconciles all 41 schools and 9,901 learners for SY 2025-2026
  // while preserving official district labels verbatim and citing SY 2025-2026 sources only.
  const schoolsDoc = JSON.parse(getDataExportFile("schools", "json").content);
  assert.match(schoolsDoc.license, /DepEd Project Bukas Terms of Use/i);
  assert.match(schoolsDoc.license, /attribution/i);
  assert.match(schoolsDoc.license, /same terms/i);
  assert.match(schoolsDoc.license, /https:\/\/www\.deped\.gov\.ph\/machine-ready-files\//);
  assert.doesNotMatch(schoolsDoc.license, /no license stated/i);
  assert.equal(schoolsDoc.rows.length, 41);
  assert.equal(schoolsDoc.rows.filter((r) => r.sector === "Public").length, 36);
  assert.equal(schoolsDoc.rows.filter((r) => r.sector === "Private").length, 5);
  assert.equal(schoolsDoc.rows.reduce((sum, r) => sum + r.enrollment_total, 0), 9901);
  for (const row of schoolsDoc.rows) {
    assert.equal(row.enrollment_male + row.enrollment_female, row.enrollment_total);
    assert.equal(
      row.enrollment_elementary + row.enrollment_junior_high + row.enrollment_senior_high,
      row.enrollment_total,
    );
    assert.equal(row.school_year, "2025-2026");
    assert.equal(row.source_ids.includes("deped-enrollment-sy2023-2024-zip"), false);
  }
  assert.equal(schoolsDoc.rows.find((r) => r.school_id === "400545")?.district, "Aglipay");
  for (let i = 1; i < schoolsDoc.rows.length; i += 1) {
    const prev = schoolsDoc.rows[i - 1];
    const curr = schoolsDoc.rows[i];
    assert.ok(
      prev.barangay < curr.barangay ||
        (prev.barangay === curr.barangay &&
          (prev.school_name < curr.school_name ||
            (prev.school_name === curr.school_name && prev.school_id < curr.school_id))),
      "schools rows must be deterministically sorted by barangay, school_name, school_id",
    );
  }

  // Sources table strictly excludes banned internal metadata and non-exported site sources.
  const sourcesDoc = JSON.parse(getDataExportFile("sources", "json").content);
  assert.deepEqual(sourcesDoc.columns.map((c) => c.name), EXPECTED_COLUMNS.sources);
  for (const row of sourcesDoc.rows) {
    for (const banned of BANNED_KEYS) {
      assert.equal(Object.hasOwn(row, banned), false);
    }
  }
});

test("lightweight UI helpers and schema.org JSON-LD stay compact, accurate, and non-official", () => {
  const catalog = getDownloadCatalog();
  assert.equal(catalog.length, 9);
  // Catalog must omit row arrays and stay compact for /sources page weight budget.
  assert.ok(Buffer.byteLength(JSON.stringify(catalog), "utf8") < 30_000);
  for (const entry of catalog) {
    assert.equal(Object.hasOwn(entry, "rows"), false);
  }

  const summary = getDatasetSummary("national-budget");
  assert.deepEqual(Object.keys(summary).sort(), [
    "csvBytes",
    "csvUrl",
    "id",
    "jsonBytes",
    "jsonUrl",
    "license",
    "rowCount",
    "title",
  ]);
  assert.equal(summary.rowCount, 171);
  assert.equal(summary.csvUrl, "/data/national-budget.csv");
  assert.equal(summary.jsonUrl, "/data/national-budget.json");

  assert.equal(getDatasetSummary("bir-zonal-values").rowCount, 583);
  assert.equal(getDatasetSummary("schools").rowCount, 41);
  assert.equal(getDatasetSummary("barangay-accounts").rowCount, 12);

  const orgLd = buildOrganizationJsonLd();
  assert.equal(orgLd["@type"], "Organization");
  assert.notEqual(orgLd["@type"], "GovernmentOrganization");
  assert.match(String(orgLd.description), /independent/i);

  const sourcesLd = buildSourcesJsonLd();
  assert.equal(sourcesLd["@type"], "DataCatalog");
  assert.equal(sourcesLd.publisher["@type"], "Organization");
  assert.equal(sourcesLd.dataset.length, 9);
  for (const ds of sourcesLd.dataset) {
    assert.equal(ds["@type"], "Dataset");
    assert.equal(ds.distribution.length, 2);
    assert.equal(ds.license, undefined); // never fabricate a CC URL for unlicensed government data
    assert.equal(ds.usageInfo?.["@type"], "CreativeWork");
    assert.equal(typeof ds.usageInfo?.text, "string");
    assert.ok(ds.usageInfo.text.length > 0);
    assert.equal(
      ds.usageInfo.url,
      ds.identifier === "schools"
        ? "https://www.deped.gov.ph/machine-ready-files/"
        : "https://bettermaddela.vercel.app/sources/#download",
    );
    assert.equal(ds.spatialCoverage.name, "Maddela, Quirino, Philippines");
  }

  const schoolsLd = sourcesLd.dataset.find((ds) => ds.identifier === "schools");
  assert.ok(schoolsLd);
  assert.match(String(schoolsLd.usageInfo?.text), /DepEd Project Bukas Terms of Use/i);
  assert.match(String(schoolsLd.usageInfo?.text), /same terms/i);
  const schoolsCatalog = catalog.find((entry) => entry.id === "schools");
  assert.ok(schoolsCatalog);
  assert.match(schoolsCatalog.license, /DepEd Project Bukas Terms of Use/i);
  assert.doesNotMatch(schoolsCatalog.license, /no license stated/i);

  assert.equal(serializeJsonLd({ a: "</script>" }), '{"a":"\\u003c/script>"}');
});

test("check-data-exports passes on full materialized exports and fails hard on tampering, PII, or banned keys", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "bettermaddela-data-exports-"));
  try {
    writeFileSync(path.join(dir, "index.json"), getDataExportIndexJson(), "utf8");
    for (const id of DATA_EXPORT_IDS) {
      writeFileSync(path.join(dir, `${id}.csv`), getDataExportFile(id, "csv").content, "utf8");
      writeFileSync(path.join(dir, `${id}.json`), getDataExportFile(id, "json").content, "utf8");
    }

    const clean = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(clean.ok, true, clean.errors.join("\n"));
    assert.equal(clean.summary.filesChecked, 19);

    // 1. Fails on missing BOM
    const origBarangaysCsv = readFileSync(path.join(dir, "barangays.csv"));
    writeFileSync(path.join(dir, "barangays.csv"), origBarangaysCsv.subarray(3));
    const noBom = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(noBom.ok, false);
    assert.ok(noBom.errors.some((e) => /UTF-8 BOM/.test(e)));
    writeFileSync(path.join(dir, "barangays.csv"), origBarangaysCsv);

    // 2. Fails on unescaped formula cell
    const injectedCsv = origBarangaysCsv.toString("utf8").replace("Abbag", "=SUM(A1:A2)");
    writeFileSync(path.join(dir, "barangays.csv"), injectedCsv, "utf8");
    const formulaRes = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(formulaRes.ok, false);
    assert.ok(formulaRes.errors.some((e) => /unescaped spreadsheet formula/.test(e)));
    writeFileSync(path.join(dir, "barangays.csv"), origBarangaysCsv);

    // 3. Fails hard on email or PH mobile number PII leak (including spaced/hyphenated formats), with values redacted
    const origSourcesJson = readFileSync(path.join(dir, "sources.json"), "utf8");
    writeFileSync(path.join(dir, "sources.json"), origSourcesJson.replace("BetterMaddela", "test@example.org"), "utf8");
    const emailRes = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(emailRes.ok, false);
    assert.ok(emailRes.errors.some((e) => /email address \(redacted\)/.test(e)));
    assert.ok(emailRes.errors.every((e) => !e.includes("test@example.org")));

    writeFileSync(path.join(dir, "sources.json"), origSourcesJson.replace("BetterMaddela", "+63 917-123-4567"), "utf8");
    const mobileRes = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(mobileRes.ok, false);
    assert.ok(mobileRes.errors.some((e) => /PH mobile number \(redacted\)/.test(e)));
    assert.ok(mobileRes.errors.every((e) => !e.includes("917-123-4567")));

    // 4. Fails hard on banned key
    const leaked = JSON.parse(origSourcesJson);
    leaked.rows[0].verifier = "secret-reviewer";
    writeFileSync(path.join(dir, "sources.json"), JSON.stringify(leaked, null, 2), "utf8");
    const bannedRes = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(bannedRes.ok, false);
    assert.ok(bannedRes.errors.some((e) => /banned field key "verifier"/.test(e)));
    writeFileSync(path.join(dir, "sources.json"), origSourcesJson);

    // 5. Fails hard on unexpected extra file in data directory
    writeFileSync(path.join(dir, "unlisted.json"), "{}", "utf8");
    const extraRes = verifyDataExportsDir(dir, path.join(repoRoot, "src/data/civic/records.json"));
    assert.equal(extraRes.ok, false);
    assert.ok(extraRes.errors.some((e) => /unexpected file or folder/.test(e)));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
