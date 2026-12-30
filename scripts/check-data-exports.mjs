// Verifies the built static data exports under out/data/* against src/data/civic/records.json.
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const UTF8_BOM_BYTES = Buffer.from([0xef, 0xbb, 0xbf]);
const EMAIL_PATTERN = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
const PH_MOBILE_PATTERN = /(?:\+63[\s-]*9\d{2}[\s-]*\d{3}[\s-]*\d{4}\b|\b09\d{2}[\s-]*\d{3}[\s-]*\d{4}\b)/;
const FORMULA_LEADING = /^[=+\-@\t\r]/;
const FORMULA_TRIMMED_LEADING = /^[=+\-@]/;
const FINITE_NUMBER_TEXT = /^-?\d+(?:\.\d+)?$/;

export const BANNED_KEYS = [
  "notes",
  "reviewNotes",
  "acceptedBy",
  "acceptedAt",
  "owner",
  "verifier",
  "updateCadence",
  "sourceState",
  "claimSources",
  "pointBarangay",
  "headOfOffice",
  "archivePath",
];

const BANNED_KEY_SET = new Set(BANNED_KEYS);

export const EXPECTED_COLUMNS = {
  barangays: [
    "psgc_code",
    "barangay",
    "urban_rural_class",
    "population_2015",
    "population_2020",
    "population_2024",
    "households_2024",
    "record_ids",
    "source_ids",
    "last_checked",
  ],
  "national-budget": [
    "line_id",
    "fiscal_year",
    "stage",
    "title",
    "printed_title",
    "kind",
    "barangays",
    "amount_php",
    "document_id",
    "page",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  "dpwh-contracts": [
    "contract_code",
    "fiscal_year",
    "title",
    "infra_type",
    "status",
    "completion_percent",
    "status_as_of",
    "portal_budget_php",
    "start_date",
    "completion_date",
    "latitude_wgs84",
    "longitude_wgs84",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  "local-projects": [
    "project_code",
    "fiscal_year",
    "title",
    "project_type",
    "barangays",
    "implementing_office",
    "status",
    "completion_percent",
    "status_as_of",
    "obligation_php",
    "disbursement_php",
    "first_month_reported",
    "last_month_reported",
    "latitude_wgs84",
    "longitude_wgs84",
    "source_url",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  "town-accounts": [
    "calendar_year",
    "assets_thousand_php",
    "liabilities_thousand_php",
    "revenue_thousand_php",
    "expenses_thousand_php",
    "audit_opinion",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  "barangay-accounts": [
    "calendar_year",
    "barangay_count",
    "submitted_count",
    "assets_thousand_php",
    "liabilities_thousand_php",
    "equity_thousand_php",
    "revenue_thousand_php",
    "expenses_thousand_php",
    "net_income_thousand_php",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  "bir-zonal-values": [
    "barangay",
    "barangay_printed",
    "street",
    "vicinity",
    "classification_code",
    "classification_label",
    "value_php_per_sqm",
    "department_order",
    "effectivity_date",
    "sheet",
    "sheet_row",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  schools: [
    "school_id",
    "school_name",
    "sector",
    "school_management",
    "district",
    "barangay",
    "barangay_psgc_code",
    "street_address",
    "level",
    "curricular_offering",
    "school_year",
    "enrollment_total",
    "enrollment_male",
    "enrollment_female",
    "enrollment_elementary",
    "enrollment_junior_high",
    "enrollment_senior_high",
    "record_id",
    "source_ids",
    "last_checked",
  ],
  sources: [
    "source_id",
    "title",
    "publisher",
    "url",
    "document_type",
    "published_at",
    "effective_period",
    "retrieved_at",
    "verified_at",
    "sha256",
  ],
};

const NUMERIC_COLUMNS = {
  barangays: new Set([
    "population_2015",
    "population_2020",
    "population_2024",
    "households_2024",
  ]),
  "national-budget": new Set(["fiscal_year", "amount_php", "page"]),
  "dpwh-contracts": new Set([
    "fiscal_year",
    "completion_percent",
    "portal_budget_php",
    "latitude_wgs84",
    "longitude_wgs84",
  ]),
  "local-projects": new Set([
    "fiscal_year",
    "completion_percent",
    "obligation_php",
    "disbursement_php",
    "latitude_wgs84",
    "longitude_wgs84",
  ]),
  "town-accounts": new Set([
    "calendar_year",
    "assets_thousand_php",
    "liabilities_thousand_php",
    "revenue_thousand_php",
    "expenses_thousand_php",
  ]),
  "barangay-accounts": new Set([
    "calendar_year",
    "barangay_count",
    "submitted_count",
    "assets_thousand_php",
    "liabilities_thousand_php",
    "equity_thousand_php",
    "revenue_thousand_php",
    "expenses_thousand_php",
    "net_income_thousand_php",
  ]),
  "bir-zonal-values": new Set([
    "value_php_per_sqm",
    "sheet_row",
  ]),
  schools: new Set([
    "enrollment_total",
    "enrollment_male",
    "enrollment_female",
    "enrollment_elementary",
    "enrollment_junior_high",
    "enrollment_senior_high",
  ]),
  sources: new Set(),
};

/**
 * Strict RFC 4180 CSV parser supporting quoted fields, escaped quotes, and
 * embedded line breaks. Expects the UTF-8 BOM to have already been stripped.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
        } else {
          inQuotes = false;
          i += 1;
        }
      } else {
        field += ch;
        i += 1;
      }
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
      i += 1;
    } else if (ch === ",") {
      row.push(field);
      field = "";
      i += 1;
    } else if (ch === "\r" && text[i + 1] === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
      i += 2;
    } else if (ch === "\n") {
      throw new Error("CSV contains bare LF line ending instead of CRLF");
    } else {
      field += ch;
      i += 1;
    }
  }

  if (inQuotes) {
    throw new Error("CSV ended inside an unclosed quoted field");
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

function sha256Buffer(buffer) {
  return createHash("sha256").update(buffer).digest("hex");
}

function toCents(value) {
  return Math.round(value * 100);
}

function sumCents(values) {
  return values.reduce((total, value) => total + (value == null ? 0 : toCents(value)), 0);
}

function scanObjectForBannedKeys(value, location, errors) {
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanObjectForBannedKeys(value[i], `${location}[${i}]`, errors);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      if (BANNED_KEY_SET.has(key)) {
        errors.push(`banned field key "${key}" found at ${location}.${key}`);
      }
      scanObjectForBannedKeys(nested, `${location}.${key}`, errors);
    }
  }
}

function scanTextForPiiAndBannedKeys(text, label, errors) {
  if (EMAIL_PATTERN.test(text)) {
    errors.push(`${label} contains an email address (redacted)`);
  }
  if (PH_MOBILE_PATTERN.test(text)) {
    errors.push(`${label} contains a PH mobile number (redacted)`);
  }
}

function findRecord(records, id) {
  const record = records.find((item) => item.id === id);
  if (!record) {
    throw new Error(`Missing required civic record in records.json: ${id}`);
  }
  return record;
}

/**
 * Verifies a directory containing built `index.json` and 9 dataset `.csv`/`.json`
 * twins against `src/data/civic/records.json`. Returns `{ ok, errors, summary }`.
 */
export function verifyDataExportsDir(
  dataDir,
  recordsPath = resolve("src/data/civic/records.json"),
) {
  const errors = [];
  const indexPath = join(dataDir, "index.json");

  if (!existsSync(indexPath) || !statSync(indexPath).isFile()) {
    return {
      ok: false,
      errors: [`missing plain file: ${indexPath}`],
      summary: null,
    };
  }

  const indexBuffer = readFileSync(indexPath);
  const indexText = indexBuffer.toString("utf8");
  scanTextForPiiAndBannedKeys(indexText, "data/index.json", errors);

  let index;
  try {
    index = JSON.parse(indexText);
  } catch (error) {
    return {
      ok: false,
      errors: [`data/index.json is invalid JSON: ${error.message}`],
      summary: null,
    };
  }

  scanObjectForBannedKeys(index, "data/index.json", errors);

  if (index.schemaVersion !== "1") {
    errors.push(`data/index.json schemaVersion must be "1", got ${JSON.stringify(index.schemaVersion)}`);
  }
  if (typeof index.notice !== "string" || !/independent/i.test(index.notice)) {
    errors.push("data/index.json must carry an independent-project notice");
  }
  if (!Array.isArray(index.datasets)) {
    errors.push("data/index.json datasets must be an array");
    return { ok: false, errors, summary: null };
  }

  const expectedIds = Object.keys(EXPECTED_COLUMNS);
  const actualIds = index.datasets.map((dataset) => dataset.id);
  if (JSON.stringify(actualIds) !== JSON.stringify(expectedIds)) {
    errors.push(`data/index.json datasets must be [${expectedIds.join(", ")}], got [${actualIds.join(", ")}]`);
  }

  // Enforce exact directory membership so no unexpected file under out/data/ can evade auditing.
  const expectedFiles = new Set([
    "index.json",
    ...expectedIds.flatMap((id) => [`${id}.csv`, `${id}.json`]),
  ]);
  for (const entry of readdirSync(dataDir, { recursive: true })) {
    const normalized = String(entry).replaceAll("\\", "/");
    if (!expectedFiles.has(normalized)) {
      errors.push(`unexpected file or folder in data directory: data/${normalized}`);
    }
  }

  const civicRecords = JSON.parse(readFileSync(recordsPath, "utf8")).records;
  const loadedDocs = new Map();
  const loadedCsvRows = new Map();
  let totalFilesChecked = 1; // index.json

  for (const entry of index.datasets) {
    const id = entry.id;
    const expectedCols = EXPECTED_COLUMNS[id];
    if (!expectedCols) {
      errors.push(`unexpected dataset id in index.json: ${id}`);
      continue;
    }

    const csvPath = join(dataDir, `${id}.csv`);
    const jsonPath = join(dataDir, `${id}.json`);

    for (const [kind, filePath, expectedBytes, expectedSha] of [
      ["csv", csvPath, entry.csvBytes, entry.csvSha256],
      ["json", jsonPath, entry.jsonBytes, entry.jsonSha256],
    ]) {
      if (!existsSync(filePath)) {
        errors.push(`missing exported file: data/${id}.${kind}`);
        continue;
      }
      if (!statSync(filePath).isFile()) {
        errors.push(`exported path is not a plain file (trailingSlash directory conflict?): data/${id}.${kind}`);
        continue;
      }

      totalFilesChecked += 1;
      const buf = readFileSync(filePath);
      if (buf.length !== expectedBytes) {
        errors.push(`data/${id}.${kind} byte length ${buf.length} does not match index.json (${expectedBytes})`);
      }
      const actualSha = sha256Buffer(buf);
      if (actualSha !== expectedSha) {
        errors.push(`data/${id}.${kind} sha256 ${actualSha} does not match index.json (${expectedSha})`);
      }
      const text = buf.toString("utf8");
      scanTextForPiiAndBannedKeys(text, `data/${id}.${kind}`, errors);

      if (kind === "csv") {
        if (!buf.subarray(0, 3).equals(UTF8_BOM_BYTES)) {
          errors.push(`data/${id}.csv must start with UTF-8 BOM (0xEF 0xBB 0xBF)`);
        }
        const withoutBom = buf.subarray(0, 3).equals(UTF8_BOM_BYTES)
          ? buf.subarray(3).toString("utf8")
          : text;
        let parsed;
        try {
          parsed = parseCsv(withoutBom);
        } catch (error) {
          errors.push(`data/${id}.csv failed RFC 4180 parse: ${error.message}`);
          continue;
        }
        if (parsed.length === 0) {
          errors.push(`data/${id}.csv is empty`);
          continue;
        }
        const [header, ...dataRows] = parsed;
        if (JSON.stringify(header) !== JSON.stringify(expectedCols)) {
          errors.push(`data/${id}.csv header mismatch: got [${header.join(", ")}]`);
        }
        for (const col of header) {
          if (BANNED_KEY_SET.has(col)) {
            errors.push(`data/${id}.csv header contains banned column "${col}"`);
          }
        }
        if (dataRows.length !== entry.rowCount) {
          errors.push(`data/${id}.csv has ${dataRows.length} rows, expected ${entry.rowCount}`);
        }
        const numericCols = NUMERIC_COLUMNS[id];
        for (let r = 0; r < dataRows.length; r += 1) {
          const row = dataRows[r];
          if (row.length !== header.length) {
            errors.push(`data/${id}.csv row ${r + 2} has ${row.length} columns, expected ${header.length}`);
            continue;
          }
          for (let c = 0; c < row.length; c += 1) {
            const cell = row[c];
            const colName = header[c];
            if (cell.length === 0) continue;
            if (numericCols.has(colName)) {
              if (!FINITE_NUMBER_TEXT.test(cell)) {
                errors.push(`data/${id}.csv row ${r + 2} numeric column "${colName}" has non-numeric cell: ${JSON.stringify(cell)}`);
              }
              continue;
            }
            if (FORMULA_LEADING.test(cell) || FORMULA_TRIMMED_LEADING.test(cell.trimStart())) {
              errors.push(`data/${id}.csv row ${r + 2} column "${colName}" has unescaped spreadsheet formula cell: ${JSON.stringify(cell)}`);
            }
          }
        }
        loadedCsvRows.set(id, { header, rows: dataRows });
      } else {
        let doc;
        try {
          doc = JSON.parse(text);
        } catch (error) {
          errors.push(`data/${id}.json is invalid JSON: ${error.message}`);
          continue;
        }
        scanObjectForBannedKeys(doc, `data/${id}.json`, errors);
        if (!Array.isArray(doc.rows)) {
          errors.push(`data/${id}.json rows must be an array`);
          continue;
        }
        if (doc.rowCount !== entry.rowCount || doc.rows.length !== entry.rowCount) {
          errors.push(`data/${id}.json row count (${doc.rows.length}) does not match index.json (${entry.rowCount})`);
        }
        const colNames = Array.isArray(doc.columns) ? doc.columns.map((c) => c.name) : [];
        if (JSON.stringify(colNames) !== JSON.stringify(expectedCols)) {
          errors.push(`data/${id}.json columns metadata mismatch`);
        }
        for (let r = 0; r < doc.rows.length; r += 1) {
          const keys = Object.keys(doc.rows[r]);
          if (JSON.stringify(keys) !== JSON.stringify(expectedCols)) {
            errors.push(`data/${id}.json row ${r} keys do not match exact allowlist`);
            break;
          }
        }
        loadedDocs.set(id, doc);
      }
    }
  }

  // Verify CSV rows match JSON twin rows cell-for-cell (accounting for optional formula prefix `'`).
  for (const [id, doc] of loadedDocs) {
    const csv = loadedCsvRows.get(id);
    if (!csv) continue;
    if (csv.rows.length !== doc.rows.length) {
      errors.push(`data/${id}.csv row count (${csv.rows.length}) does not match data/${id}.json (${doc.rows.length})`);
      continue;
    }
    for (let r = 0; r < doc.rows.length; r += 1) {
      const jsonRow = doc.rows[r];
      const csvRow = csv.rows[r];
      let mismatch = false;
      for (let c = 0; c < csv.header.length; c += 1) {
        const col = csv.header[c];
        const raw = jsonRow[col];
        const expected = raw === null ? "" : Array.isArray(raw) ? raw.join(";") : String(raw);
        const actual = csvRow[c];
        const guardedExpected =
          typeof raw === "number"
            ? expected
            : expected.length > 0 && (FORMULA_LEADING.test(expected) || FORMULA_TRIMMED_LEADING.test(expected.trimStart()))
              ? `'${expected}`
              : expected;
        if (actual !== guardedExpected) {
          errors.push(`data/${id}.csv row ${r + 2} column "${col}" does not match JSON twin`);
          mismatch = true;
          break;
        }
      }
      if (mismatch) break;
    }
  }

  // Reconcile row counts and totals against src/data/civic/records.json.
  const bPsgc = findRecord(civicRecords, "barangay-dataset-2026q2");
  const bPop = findRecord(civicRecords, "barangay-population-2015-2024");
  const bHh = findRecord(civicRecords, "barangay-households-2024");
  const barangaysDoc = loadedDocs.get("barangays");
  if (barangaysDoc) {
    if (barangaysDoc.rows.length !== bPsgc.data.barangays.length) {
      errors.push(`barangays row count ${barangaysDoc.rows.length} != ${bPsgc.data.barangays.length}`);
    }
    const pop15 = barangaysDoc.rows.reduce((s, r) => s + r.population_2015, 0);
    const pop20 = barangaysDoc.rows.reduce((s, r) => s + r.population_2020, 0);
    const pop24 = barangaysDoc.rows.reduce((s, r) => s + r.population_2024, 0);
    const hh24 = barangaysDoc.rows.reduce((s, r) => s + r.households_2024, 0);
    if (pop15 !== bPop.data.municipalTotals[0]) errors.push(`barangays 2015 population sum ${pop15} != ${bPop.data.municipalTotals[0]}`);
    if (pop20 !== bPop.data.municipalTotals[1]) errors.push(`barangays 2020 population sum ${pop20} != ${bPop.data.municipalTotals[1]}`);
    if (pop24 !== bPop.data.municipalTotals[2]) errors.push(`barangays 2024 population sum ${pop24} != ${bPop.data.municipalTotals[2]}`);
    if (hh24 !== bHh.data.householdsTotal) errors.push(`barangays 2024 households sum ${hh24} != ${bHh.data.householdsTotal}`);
  }

  const nbRec = findRecord(civicRecords, "national-budget-maddela-2020-2026");
  const nbDoc = loadedDocs.get("national-budget");
  if (nbDoc) {
    if (nbDoc.rows.length !== nbRec.data.items.length) {
      errors.push(`national-budget row count ${nbDoc.rows.length} != ${nbRec.data.items.length}`);
    }
    if (nbDoc.rows.some((r) => r.stage !== "enacted" || r.fiscal_year > 2026 || r.record_id !== nbRec.id)) {
      errors.push("national-budget contains non-enacted or post-2026 rows");
    }
    const exportedSum = nbDoc.rows.reduce((s, r) => s + r.amount_php, 0);
    const recordSum = nbRec.data.items.reduce((s, r) => s + r.amount, 0);
    if (exportedSum !== recordSum) {
      errors.push(`national-budget peso sum ${exportedSum} != records.json (${recordSum})`);
    }
  }

  const dpwhRec = findRecord(civicRecords, "dpwh-maddela-contract-map-2016-2025");
  const dpwhDoc = loadedDocs.get("dpwh-contracts");
  if (dpwhDoc) {
    if (dpwhDoc.rows.length !== dpwhRec.data.items.length) {
      errors.push(`dpwh-contracts row count ${dpwhDoc.rows.length} != ${dpwhRec.data.items.length}`);
    }
    const exportedCents = sumCents(dpwhDoc.rows.map((r) => r.portal_budget_php));
    const recordCents = sumCents(dpwhRec.data.items.map((r) => r.amount ?? null));
    if (exportedCents !== recordCents) {
      errors.push(`dpwh-contracts peso sum ${(exportedCents / 100).toFixed(2)} != records.json (${(recordCents / 100).toFixed(2)})`);
    }
  }

  const lpRecs = [
    findRecord(civicRecords, "subaybayan-maddela-fy2022-fy2024-municipal-works"),
    findRecord(civicRecords, "subaybayan-maddela-cy2025-municipal-works"),
    findRecord(civicRecords, "subaybayan-maddela-cy2026-municipal-works"),
  ];
  const lpItems = lpRecs.flatMap((r) => r.data.items);
  const lpDoc = loadedDocs.get("local-projects");
  if (lpDoc) {
    if (lpDoc.rows.length !== lpItems.length) {
      errors.push(`local-projects row count ${lpDoc.rows.length} != ${lpItems.length}`);
    }
    const exportedOblig = sumCents(lpDoc.rows.map((r) => r.obligation_php));
    const recordOblig = sumCents(lpItems.map((r) => r.amount ?? null));
    if (exportedOblig !== recordOblig) {
      errors.push(`local-projects obligation sum ${(exportedOblig / 100).toFixed(2)} != records.json (${(recordOblig / 100).toFixed(2)})`);
    }
    const exportedDisb = sumCents(lpDoc.rows.map((r) => r.disbursement_php));
    const recordDisb = sumCents(lpItems.map((r) => r.disbursement ?? null));
    if (exportedDisb !== recordDisb) {
      errors.push(`local-projects disbursement sum ${(exportedDisb / 100).toFixed(2)} != records.json (${(recordDisb / 100).toFixed(2)})`);
    }
  }

  const coaRec = findRecord(civicRecords, "maddela-coa-accounts-2014-2025");
  const coaDoc = loadedDocs.get("town-accounts");
  if (coaDoc) {
    if (coaDoc.rows.length !== coaRec.data.series.length) {
      errors.push(`town-accounts row count ${coaDoc.rows.length} != ${coaRec.data.series.length}`);
    }
    for (const [exportKey, rawKey] of [
      ["assets_thousand_php", "assets"],
      ["liabilities_thousand_php", "liabilities"],
      ["revenue_thousand_php", "revenue"],
      ["expenses_thousand_php", "expenses"],
    ]) {
      const exportedSum = coaDoc.rows.reduce((s, r) => s + r[exportKey], 0);
      const recordSum = coaRec.data.series.reduce((s, r) => s + r[rawKey], 0);
      if (exportedSum !== recordSum) {
        errors.push(`town-accounts ${exportKey} sum ${exportedSum} != records.json (${recordSum})`);
      }
    }
  }

  const coaBrgyRec = findRecord(civicRecords, "maddela-coa-barangay-finances-2014-2025");
  const coaBrgyDoc = loadedDocs.get("barangay-accounts");
  if (coaBrgyDoc) {
    if (coaBrgyDoc.rows.length !== coaBrgyRec.data.series.length) {
      errors.push(`barangay-accounts row count ${coaBrgyDoc.rows.length} != ${coaBrgyRec.data.series.length}`);
    }
    for (const [exportKey, rawKey] of [
      ["barangay_count", "barangayCount"],
      ["submitted_count", "submittedCount"],
      ["assets_thousand_php", "assets"],
      ["liabilities_thousand_php", "liabilities"],
      ["equity_thousand_php", "equity"],
      ["revenue_thousand_php", "revenue"],
      ["expenses_thousand_php", "expenses"],
      ["net_income_thousand_php", "netIncome"],
    ]) {
      const exportedSum = coaBrgyDoc.rows.reduce((s, r) => s + r[exportKey], 0);
      const recordSum = coaBrgyRec.data.series.reduce((s, r) => s + r[rawKey], 0);
      if (exportedSum !== recordSum) {
        errors.push(`barangay-accounts ${exportKey} sum ${exportedSum} != records.json (${recordSum})`);
      }
    }
    const raw2025 = coaBrgyRec.data.series.find((r) => r.year === 2025);
    const exp2025 = coaBrgyDoc.rows.find((r) => r.calendar_year === 2025);
    if (!raw2025 || !exp2025) {
      errors.push("barangay-accounts missing CY 2025 row");
    } else if (
      exp2025.barangay_count !== raw2025.barangayCount ||
      exp2025.submitted_count !== raw2025.submittedCount ||
      exp2025.assets_thousand_php !== raw2025.assets ||
      exp2025.liabilities_thousand_php !== raw2025.liabilities ||
      exp2025.equity_thousand_php !== raw2025.equity ||
      exp2025.revenue_thousand_php !== raw2025.revenue ||
      exp2025.expenses_thousand_php !== raw2025.expenses ||
      exp2025.net_income_thousand_php !== raw2025.netIncome
    ) {
      errors.push("barangay-accounts CY 2025 totals do not match records.json");
    }
    const exp2019 = coaBrgyDoc.rows.find((r) => r.calendar_year === 2019);
    if (!exp2019 || !exp2019.source_ids.includes("coa-afr-lgu-2019-errata-1")) {
      errors.push("barangay-accounts CY 2019 row must cite coa-afr-lgu-2019-errata-1");
    }
  }

  const birRec = findRecord(civicRecords, "bir-zonal-values-maddela");
  const birDoc = loadedDocs.get("bir-zonal-values");
  if (birDoc) {
    if (birDoc.rows.length !== birRec.data.rows.length || birDoc.rows.length !== birRec.data.summary.rowCount) {
      errors.push(`bir-zonal-values row count ${birDoc.rows.length} != ${birRec.data.rows.length}`);
    }
    const values = birDoc.rows.map((r) => r.value_php_per_sqm);
    const minVal = Math.min(...values);
    const maxVal = Math.max(...values);
    if (minVal !== birRec.data.summary.minValuePerSqm) {
      errors.push(`bir-zonal-values min value ${minVal} != records.json (${birRec.data.summary.minValuePerSqm})`);
    }
    if (maxVal !== birRec.data.summary.maxValuePerSqm) {
      errors.push(`bir-zonal-values max value ${maxVal} != records.json (${birRec.data.summary.maxValuePerSqm})`);
    }
    const exportedSum = values.reduce((s, v) => s + v, 0);
    const recordSum = birRec.data.rows.reduce((s, r) => s + r.valuePerSqm, 0);
    if (exportedSum !== recordSum) {
      errors.push(`bir-zonal-values value sum ${exportedSum} != records.json (${recordSum})`);
    }
    const distinctBarangays = new Set(birDoc.rows.map((r) => r.barangay)).size;
    if (distinctBarangays !== birRec.data.barangays.length) {
      errors.push(`bir-zonal-values distinct barangays ${distinctBarangays} != ${birRec.data.barangays.length}`);
    }
    if (birDoc.rows.some((r) => /comemrcial/i.test(r.classification_label))) {
      errors.push('bir-zonal-values contains unnormalized "Comemrcial" typo in classification_label');
    }
    if (birDoc.rows.some((r) => r.classification_code === "CR" && r.classification_label !== "Commercial Regular")) {
      errors.push('bir-zonal-values CR rows must normalize classification_label to "Commercial Regular"');
    }
  }

  const schoolsRec = findRecord(civicRecords, "maddela-deped-schools-sy2025-2026");
  const schoolsDoc = loadedDocs.get("schools");
  if (schoolsDoc) {
    if (
      !/DepEd Project Bukas Terms of Use/i.test(schoolsDoc.license ?? "") ||
      !/same terms/i.test(schoolsDoc.license ?? "") ||
      !/https:\/\/www\.deped\.gov\.ph\/machine-ready-files\//.test(schoolsDoc.license ?? "")
    ) {
      errors.push("schools.json license must carry DepEd Project Bukas Terms of Use and redistribution terms");
    }
    if (
      schoolsDoc.rows.length !== schoolsRec.data.schools.length ||
      schoolsDoc.rows.length !== schoolsRec.data.summary.totalSchools
    ) {
      errors.push(`schools row count ${schoolsDoc.rows.length} != ${schoolsRec.data.schools.length}`);
    }
    for (const [exportKey, summaryKey] of [
      ["enrollment_total", "totalLearners"],
      ["enrollment_male", "maleLearners"],
      ["enrollment_female", "femaleLearners"],
      ["enrollment_elementary", "elementaryLearners"],
      ["enrollment_junior_high", "juniorHighLearners"],
      ["enrollment_senior_high", "seniorHighLearners"],
    ]) {
      const exportedSum = schoolsDoc.rows.reduce((s, r) => s + r[exportKey], 0);
      const expectedSum = schoolsRec.data.summary[summaryKey];
      if (exportedSum !== expectedSum) {
        errors.push(`schools ${exportKey} sum ${exportedSum} != records.json (${expectedSum})`);
      }
    }
  }

  const sourcesDoc = loadedDocs.get("sources");
  if (sourcesDoc) {
    const referenced = new Set();
    for (const id of Object.keys(EXPECTED_COLUMNS).filter((name) => name !== "sources")) {
      const doc = loadedDocs.get(id);
      if (!doc) continue;
      for (const row of doc.rows) {
        for (const sid of row.source_ids) referenced.add(sid);
      }
    }
    const exportedIds = new Set(sourcesDoc.rows.map((r) => r.source_id));
    if (exportedIds.size !== referenced.size || [...referenced].some((id) => !exportedIds.has(id))) {
      errors.push(`sources.json IDs (${exportedIds.size}) do not match referenced source IDs (${referenced.size})`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    summary: {
      filesChecked: totalFilesChecked,
      datasets: index.datasets.map((d) => `${d.id}:${d.rowCount}`),
    },
  };
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const outRoot = resolve(process.env.SITE_DIR ?? "out");
  const result = verifyDataExportsDir(join(outRoot, "data"));
  if (!result.ok) {
    console.error(`Public data exports check failed (${result.errors.length} findings).`);
    for (const error of result.errors.slice(0, 40)) {
      console.error(`- ${error}`);
    }
    process.exitCode = 1;
  } else {
    console.log(
      `Public data exports check passed: ${result.summary.filesChecked} files (${result.summary.datasets.join(", ")}).`,
    );
  }
}
