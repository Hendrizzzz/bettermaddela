import { createHash } from "node:crypto";
import { getRecord, getSource, type CivicRecord } from "@/data/civic";
import { SITE_URL } from "@/lib/site";

export type DataExportId =
  | "barangays"
  | "national-budget"
  | "dpwh-contracts"
  | "local-projects"
  | "town-accounts"
  | "barangay-accounts"
  | "bir-zonal-values"
  | "schools"
  | "sources";

export type DataExportFormat = "csv" | "json";

export interface DataExportColumn {
  name: string;
  unit?: string;
  description: string;
}

export interface DataExportCatalogEntry {
  id: DataExportId;
  title: string;
  description: string;
  csvUrl: string;
  jsonUrl: string;
  csvBytes: number;
  jsonBytes: number;
  csvSha256: string;
  jsonSha256: string;
  rowCount: number;
  columns: DataExportColumn[];
  limitations: string[];
  license: string;
  credit: string;
  lastChecked: string;
  nextReviewOn: string;
}

export interface DataExportIndex {
  schemaVersion: "1";
  site: string;
  commit: string | null;
  notice: string;
  datasets: DataExportCatalogEntry[];
}

export interface DatasetSummary {
  id: DataExportId;
  title: string;
  csvUrl: string;
  jsonUrl: string;
  rowCount: number;
  csvBytes: number;
  jsonBytes: number;
  license: string;
}

export interface DataExportDocument<TRow extends ExportRow = ExportRow> {
  schemaVersion: "1";
  id: DataExportId;
  title: string;
  description: string;
  site: string;
  notice: string;
  license: string;
  credit: string;
  limitations: string[];
  lastChecked: string;
  nextReviewOn: string;
  rowCount: number;
  columns: DataExportColumn[];
  rows: TRow[];
}

export type ExportCellValue = string | number | readonly string[] | null;
export type ExportRow = Record<string, ExportCellValue>;

export interface BarangayExportRow extends ExportRow {
  psgc_code: string;
  barangay: string;
  urban_rural_class: string;
  population_2015: number;
  population_2020: number;
  population_2024: number;
  households_2024: number;
  record_ids: string[];
  source_ids: string[];
  last_checked: string;
}

export interface NationalBudgetExportRow extends ExportRow {
  line_id: string;
  fiscal_year: number;
  stage: "enacted";
  title: string;
  printed_title: string;
  kind: string;
  barangays: string[];
  amount_php: number;
  document_id: string;
  page: number;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface DpwhContractExportRow extends ExportRow {
  contract_code: string;
  fiscal_year: number;
  title: string;
  infra_type: string;
  status: string;
  completion_percent: number;
  status_as_of: string;
  portal_budget_php: number | null;
  start_date: string | null;
  completion_date: string | null;
  latitude_wgs84: number | null;
  longitude_wgs84: number | null;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface LocalProjectExportRow extends ExportRow {
  project_code: string;
  fiscal_year: number;
  title: string;
  project_type: string;
  barangays: string[];
  implementing_office: string | null;
  status: string;
  completion_percent: number | null;
  status_as_of: string;
  obligation_php: number | null;
  disbursement_php: number | null;
  first_month_reported: string | null;
  last_month_reported: string | null;
  latitude_wgs84: number | null;
  longitude_wgs84: number | null;
  source_url: string | null;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface TownAccountExportRow extends ExportRow {
  calendar_year: number;
  assets_thousand_php: number;
  liabilities_thousand_php: number;
  revenue_thousand_php: number;
  expenses_thousand_php: number;
  audit_opinion: string;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface BarangayAccountExportRow extends ExportRow {
  calendar_year: number;
  barangay_count: number;
  submitted_count: number;
  assets_thousand_php: number;
  liabilities_thousand_php: number;
  equity_thousand_php: number;
  revenue_thousand_php: number;
  expenses_thousand_php: number;
  net_income_thousand_php: number;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface BirZonalValueExportRow extends ExportRow {
  barangay: string;
  barangay_printed: string;
  street: string | null;
  vicinity: string | null;
  classification_code: string;
  classification_label: string;
  value_php_per_sqm: number;
  department_order: string;
  effectivity_date: string;
  sheet: string;
  sheet_row: number;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface SchoolExportRow extends ExportRow {
  school_id: string;
  school_name: string;
  sector: string;
  school_management: string;
  district: string;
  barangay: string;
  barangay_psgc_code: string;
  street_address: string | null;
  level: string;
  curricular_offering: string;
  school_year: string;
  enrollment_total: number;
  enrollment_male: number;
  enrollment_female: number;
  enrollment_elementary: number;
  enrollment_junior_high: number;
  enrollment_senior_high: number;
  record_id: string;
  source_ids: string[];
  last_checked: string;
}

export interface SourceExportRow extends ExportRow {
  source_id: string;
  title: string;
  publisher: string;
  url: string | null;
  document_type: string;
  published_at: string | null;
  effective_period: string | null;
  retrieved_at: string;
  verified_at: string;
  sha256: string | null;
}

export const DATA_EXPORT_IDS: readonly DataExportId[] = [
  "barangays",
  "national-budget",
  "dpwh-contracts",
  "local-projects",
  "town-accounts",
  "barangay-accounts",
  "bir-zonal-values",
  "schools",
  "sources",
] as const;

export const INDEPENDENT_PROJECT_NOTICE =
  "BetterMaddela is an independent, volunteer-maintained civic-information project and is not an official website of the Municipal Government of Maddela or any government agency.";

export const BANNED_EXPORT_KEYS: readonly string[] = [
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
] as const;

const UTF8_BOM = "\uFEFF";
const FORMULA_LEADING = /^[=+\-@\t\r]/;
const FORMULA_TRIMMED_LEADING = /^[=+\-@]/;
const CSV_NEEDS_QUOTES = /[",\r\n]/;

function compareAscii(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

function uniqueSorted(values: readonly string[]): string[] {
  return [...new Set(values)].sort(compareAscii);
}

function minIsoDate(dates: readonly string[]): string {
  if (dates.length === 0) {
    throw new Error("Expected at least one ISO date");
  }
  return [...dates].sort(compareAscii)[0];
}

function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

/**
 * Prefixes formula-triggering spreadsheet strings with a leading apostrophe so
 * Excel, Calc, and Sheets treat them as literal text rather than formulas.
 */
export function guardCsvFormula(value: string): string {
  if (value.length === 0) return value;
  if (FORMULA_LEADING.test(value) || FORMULA_TRIMMED_LEADING.test(value.trimStart())) {
    return `'${value}`;
  }
  return value;
}

/**
 * Formats one allowlisted cell according to RFC 4180 while keeping numeric
 * columns as plain numbers and guarding string cells against formula injection.
 */
export function escapeCsvCell(value: ExportCellValue): string {
  if (value === null) return "";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) {
      throw new Error(`Cannot export non-finite number: ${String(value)}`);
    }
    return String(value);
  }
  const raw = typeof value === "string" ? value : value.join(";");
  const guarded = guardCsvFormula(raw);
  if (CSV_NEEDS_QUOTES.test(guarded)) {
    return `"${guarded.replaceAll('"', '""')}"`;
  }
  return guarded;
}

/**
 * Serializes rows to UTF-8 CSV with BOM, CRLF line endings, and RFC 4180
 * quoting using an explicit allowlisted column order.
 */
export function serializeCsv<TRow extends ExportRow>(
  columns: readonly string[],
  rows: readonly TRow[],
): string {
  const header = columns.map((name) => escapeCsvCell(name)).join(",");
  const lines = rows.map((row) =>
    columns
      .map((column) => {
        if (!Object.hasOwn(row, column)) {
          throw new Error(`Missing allowlisted column "${column}" in export row`);
        }
        return escapeCsvCell(row[column]);
      })
      .join(","),
  );
  return `${UTF8_BOM}${[header, ...lines].join("\r\n")}\r\n`;
}

export function serializeJson(value: unknown): string {
  return `${JSON.stringify(value, null, 2)}\n`;
}

/**
 * Serializes a JSON-LD object for safe embedding inside a <script> tag by
 * escaping `<` so no string value can prematurely close the script element.
 */
export function serializeJsonLd(value: Record<string, unknown>): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c");
}

interface RawBarangayDataset {
  barangays: {
    name: string;
    psgcCode: string;
    classification: string;
    population: number;
  }[];
  limitations: string;
}

interface RawBarangayPopulationHistory {
  referenceDates: string[];
  barangays: {
    name: string;
    psgcCode: string;
    population: number[];
  }[];
  limitations: string;
}

interface RawBarangayHouseholds {
  barangays: {
    name: string;
    psgcCode: string;
    households: number;
  }[];
  limitations: string;
}

interface RawNationalBudgetData {
  items: {
    year: number;
    title: string;
    printed: string;
    kind: string;
    barangays: string[];
    amount: number;
    document: string;
    page: number;
  }[];
  limitations: string;
}

interface RawDpwhData {
  stageAsOf: string;
  items: {
    code: string;
    title: string;
    year: number;
    infraType: string;
    status: string;
    progress: number;
    amount?: number;
    startDate?: string;
    completionDate?: string;
    lat?: number;
    lng?: number;
    laterStatus?: string;
    laterProgress?: number;
    laterStatusAsOf?: string;
  }[];
  limitations: string;
}

interface RawSubaybayanItem {
  code: string;
  title: string;
  year: string | number;
  projectType: string;
  barangay?: string;
  status: string;
  amount?: number;
  disbursement?: number;
  physicalPercent?: number;
  firstMonthReported?: string;
  lastMonthReported?: string;
  url?: string;
  lat?: number;
  lng?: number;
  implementer?: string;
}

interface RawSubaybayanData {
  stageAsOf: string;
  items: RawSubaybayanItem[];
  limitations: string;
}

interface RawCoaAccountsData {
  unit: string;
  series: {
    year: number;
    assets: number;
    liabilities: number;
    revenue: number;
    expenses: number;
    opinion: string;
  }[];
  limitations: string;
}

interface RawCoaBarangayAccountsData {
  unit: string;
  barangayCount: number;
  series: {
    year: number;
    barangayCount: number;
    submittedCount: number;
    assets: number;
    liabilities: number;
    equity: number;
    revenue: number;
    expenses: number;
    netIncome: number;
  }[];
  limitations: string;
}

interface RawBirZonalValuesData {
  departmentOrder: string;
  effectivityDate: string;
  unit: string;
  legend: Record<string, string>;
  barangays: {
    barangaySlug: string;
    name: string;
    barangayPrinted: string;
  }[];
  rows: {
    barangayPrinted: string;
    barangaySlug: string;
    street: string | null;
    vicinity: string | null;
    classification: string;
    valuePerSqm: number;
    sheet: string;
    row: number;
  }[];
  limitations: string;
}

interface RawSchoolsData {
  schoolYear: string;
  schools: {
    schoolId: string;
    name: string;
    sector: string;
    schoolManagement: string;
    district: string;
    barangay: string;
    barangayPsgcCode: string;
    streetAddress?: string | null;
    level: string;
    curricularOffering: string;
    enrollment: {
      total: number;
      male: number;
      female: number;
      elementary: number;
      juniorHigh: number;
      seniorHigh: number;
    };
  }[];
  limitations: string;
}

interface BuiltDataset<TRow extends ExportRow = ExportRow> {
  id: DataExportId;
  temporalCoverage: string;
  termsUrl?: string;
  catalog: DataExportCatalogEntry;
  document: DataExportDocument<TRow>;
  csv: string;
  json: string;
}

const BARANGAYS_COLUMNS: DataExportColumn[] = [
  { name: "psgc_code", description: "10-digit Philippine Standard Geographic Code (PSA 2Q 2026)" },
  { name: "barangay", description: "Official barangay name as published by PSA" },
  { name: "urban_rural_class", description: "Urban or Rural classification as published by PSA (2020 CPH basis)" },
  { name: "population_2015", unit: "persons", description: "2015 Census of Population count as of 2015-08-01" },
  { name: "population_2020", unit: "persons", description: "2020 Census of Population and Housing count as of 2020-05-01" },
  { name: "population_2024", unit: "persons", description: "2024 Census of Population count as of 2024-07-01" },
  { name: "households_2024", unit: "households", description: "Number of households as of 2024-07-01" },
  { name: "record_ids", description: "Reviewed BetterMaddela civic record IDs joined for this row (semicolon-separated in CSV)" },
  { name: "source_ids", description: "Source registry IDs supporting this row (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Earliest reviewer verification date (YYYY-MM-DD) across the contributing records" },
];

const NATIONAL_BUDGET_COLUMNS: DataExportColumn[] = [
  { name: "line_id", description: "Deterministic BetterMaddela line identifier derived from fiscal year, document, page, printed title, and amount" },
  { name: "fiscal_year", description: "Enacted General Appropriations Act fiscal year (2020 to 2026)" },
  { name: "stage", description: "Appropriation stage; only enacted GAA lines are included in this export" },
  { name: "title", description: "Short plain-language summary of the budget line" },
  { name: "printed_title", description: "Exact line description printed in the DBM General Appropriations Act PDF" },
  { name: "kind", description: "Work category (road, flood, water, or building)" },
  { name: "barangays", description: "Barangays explicitly named by the budget line, empty when none is named (semicolon-separated in CSV)" },
  { name: "amount_php", unit: "PHP", description: "Appropriated amount in Philippine pesos printed in the enacted GAA" },
  { name: "document_id", description: "DBM GAA source ID in /data/sources.json where the line was verified" },
  { name: "page", description: "PDF page number in the cited DBM GAA volume" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Source registry IDs supporting this line (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const DPWH_CONTRACTS_COLUMNS: DataExportColumn[] = [
  { name: "contract_code", description: "DPWH contract identifier" },
  { name: "fiscal_year", description: "DPWH infrastructure program year (2016 to 2025)" },
  { name: "title", description: "Project description as published on the DPWH transparency portal" },
  { name: "infra_type", description: "DPWH infrastructure category" },
  { name: "status", description: "Project status as published by DPWH (latest checked status when updated in August 2026)" },
  { name: "completion_percent", unit: "percent", description: "Reported physical accomplishment percentage; 100 percent is not marked complete unless DPWH lists Completed" },
  { name: "status_as_of", description: "Date (YYYY-MM-DD) of the published status snapshot for this contract" },
  { name: "portal_budget_php", unit: "PHP", description: "DPWH portal budget figure in Philippine pesos, not an awarded or disbursed contract amount" },
  { name: "start_date", description: "Contract start date (YYYY-MM-DD) when published by DPWH" },
  { name: "completion_date", description: "Contract completion date (YYYY-MM-DD) when published by DPWH" },
  { name: "latitude_wgs84", unit: "degrees", description: "Unverified DPWH portal latitude (WGS 84), withheld when coordinates fall outside Maddela" },
  { name: "longitude_wgs84", unit: "degrees", description: "Unverified DPWH portal longitude (WGS 84), withheld when coordinates fall outside Maddela" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Source registry IDs supporting this record (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const LOCAL_PROJECTS_COLUMNS: DataExportColumn[] = [
  { name: "project_code", description: "DILG SubayBAYAN LIME-20 / RLIP project code" },
  { name: "fiscal_year", description: "Program fiscal year (2022 to 2026)" },
  { name: "title", description: "Project title as reported to DILG SubayBAYAN" },
  { name: "project_type", description: "SubayBAYAN project category" },
  { name: "barangays", description: "Barangay listed on SubayBAYAN, empty when not listed (semicolon-separated in CSV)" },
  { name: "implementing_office", description: "Implementing office (municipality or province) only where printed on a portal billboard photo or RPMES form; empty when not shown" },
  { name: "status", description: "Project status exactly as reported on DILG SubayBAYAN" },
  { name: "completion_percent", unit: "percent", description: "Reported physical accomplishment percentage when published; empty when not reported" },
  { name: "status_as_of", description: "Date (YYYY-MM-DD) the SubayBAYAN portal status was read" },
  { name: "obligation_php", unit: "PHP", description: "Obligated amount in Philippine pesos reported to SubayBAYAN, not a contract award price" },
  { name: "disbursement_php", unit: "PHP", description: "Disbursed amount in Philippine pesos reported to SubayBAYAN" },
  { name: "first_month_reported", description: "First reporting month shown on the SubayBAYAN detail page" },
  { name: "last_month_reported", description: "Latest reporting month shown on the SubayBAYAN detail page" },
  { name: "latitude_wgs84", unit: "degrees", description: "Latitude (WGS 84) from geotagged SubayBAYAN project photos when available, not a land survey" },
  { name: "longitude_wgs84", unit: "degrees", description: "Longitude (WGS 84) from geotagged SubayBAYAN project photos when available, not a land survey" },
  { name: "source_url", description: "DILG SubayBAYAN detail page URL for this project" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Source registry IDs supporting this project row (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const TOWN_ACCOUNTS_COLUMNS: DataExportColumn[] = [
  { name: "calendar_year", description: "Calendar year covered by the Commission on Audit Annual Financial Report (2014 to 2025)" },
  { name: "assets_thousand_php", unit: "thousand PHP", description: "Total assets as of December 31 in thousand Philippine pesos" },
  { name: "liabilities_thousand_php", unit: "thousand PHP", description: "Total liabilities as of December 31 in thousand Philippine pesos" },
  { name: "revenue_thousand_php", unit: "thousand PHP", description: "Total accrual-basis revenue in thousand Philippine pesos" },
  { name: "expenses_thousand_php", unit: "thousand PHP", description: "Total accrual-basis expenses in thousand Philippine pesos" },
  { name: "audit_opinion", description: "Commission on Audit opinion from Volume II of the Annual Financial Report" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Commission on Audit Volume I and Volume II source IDs for this year (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const BARANGAY_ACCOUNTS_COLUMNS: DataExportColumn[] = [
  { name: "calendar_year", description: "Calendar year covered by the COA Annual Financial Report (2014 to 2025)" },
  { name: "barangay_count", unit: "barangays", description: "Total barangays in Maddela (32)" },
  { name: "submitted_count", unit: "barangays", description: "Maddela barangays that submitted financial statements for the year" },
  { name: "assets_thousand_php", unit: "thousand PHP", description: "Combined barangay assets as of December 31 in thousand PHP" },
  { name: "liabilities_thousand_php", unit: "thousand PHP", description: "Combined barangay liabilities as of December 31 in thousand PHP" },
  { name: "equity_thousand_php", unit: "thousand PHP", description: "Combined barangay net assets/equity as of December 31 in thousand PHP" },
  { name: "revenue_thousand_php", unit: "thousand PHP", description: "Combined barangay accrual-basis revenue in thousand PHP" },
  { name: "expenses_thousand_php", unit: "thousand PHP", description: "Combined barangay accrual-basis expenses in thousand PHP" },
  { name: "net_income_thousand_php", unit: "thousand PHP", description: "Combined barangay net surplus/income in thousand PHP" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "COA Volume I or 2019 Errata source ID for this year (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const BIR_ZONAL_VALUES_COLUMNS: DataExportColumn[] = [
  { name: "barangay", description: "Official barangay name (PSA PSGC 2Q 2026)" },
  { name: "barangay_printed", description: "Barangay heading printed in the BIR workbook" },
  { name: "street", description: "Street or subdivision printed in the BIR schedule, empty when blank" },
  { name: "vicinity", description: "Vicinity or land-use qualifier printed in the BIR schedule, empty when blank" },
  { name: "classification_code", description: "BIR land classification code (RR, CR, I, X, A1 to A50)" },
  { name: "classification_label", description: "Normalized BIR classification label (workbook typo for CR corrected to Commercial Regular)" },
  { name: "value_php_per_sqm", unit: "PHP/sqm", description: "BIR zonal value in Philippine pesos per square metre" },
  { name: "department_order", description: "Governing BIR Department Order number (030-2022)" },
  { name: "effectivity_date", description: "Department Order effectivity date (YYYY-MM-DD)" },
  { name: "sheet", description: "Workbook sheet name in the BIR RDO No. 16 file" },
  { name: "sheet_row", description: "1-based row number in the BIR workbook sheet" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Source registry IDs supporting this row (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const SCHOOLS_COLUMNS: DataExportColumn[] = [
  { name: "school_id", description: "Official 6-digit DepEd school identifier" },
  { name: "school_name", description: "School name from DepEd SY 2025 to 2026 LIS enrollment file" },
  { name: "sector", description: "Public or Private sector" },
  { name: "school_management", description: "DepEd school management category" },
  { name: "district", description: "DepEd school district as published in the LIS file" },
  { name: "barangay", description: "Official barangay name (PSA PSGC 2Q 2026)" },
  { name: "barangay_psgc_code", description: "10-digit PSA PSGC barangay code" },
  { name: "street_address", description: "Street or purok address from DepEd LIS, empty when blank" },
  { name: "level", description: "Grouped school level (Elementary, Integrated, or JHS and SHS)" },
  { name: "curricular_offering", description: "DepEd Modified Curricular Offering Classification" },
  { name: "school_year", description: "School year covered by enrollment counts (2025-2026)" },
  { name: "enrollment_total", unit: "learners", description: "Total enrolled learners for SY 2025 to 2026" },
  { name: "enrollment_male", unit: "learners", description: "Enrolled male learners" },
  { name: "enrollment_female", unit: "learners", description: "Enrolled female learners" },
  { name: "enrollment_elementary", unit: "learners", description: "Elementary learners, including non-graded SPED" },
  { name: "enrollment_junior_high", unit: "learners", description: "Junior High School learners, including non-graded SPED" },
  { name: "enrollment_senior_high", unit: "learners", description: "Senior High School learners" },
  { name: "record_id", description: "Reviewed BetterMaddela civic record ID" },
  { name: "source_ids", description: "Source registry IDs supporting this row (semicolon-separated in CSV)" },
  { name: "last_checked", description: "Reviewer verification date (YYYY-MM-DD)" },
];

const SOURCES_COLUMNS: DataExportColumn[] = [
  { name: "source_id", description: "Stable BetterMaddela source registry identifier" },
  { name: "title", description: "Document, webpage, or dataset title" },
  { name: "publisher", description: "Issuing agency or organization" },
  { name: "url", description: "Original public HTTPS URL of the source" },
  { name: "document_type", description: "Source category (dataset, pdf, webpage, media-file, etc.)" },
  { name: "published_at", description: "Source publication date (YYYY-MM-DD) when supplied" },
  { name: "effective_period", description: "Reporting period or coverage stated by the source" },
  { name: "retrieved_at", description: "Date (YYYY-MM-DD) the source was retrieved" },
  { name: "verified_at", description: "Date (YYYY-MM-DD) a reviewer inspected the source" },
  { name: "sha256", description: "SHA-256 checksum of downloaded evidence file when recorded" },
];

function buildDataset<TRow extends ExportRow>(spec: {
  id: DataExportId;
  title: string;
  description: string;
  temporalCoverage: string;
  termsUrl?: string;
  license: string;
  credit: string;
  limitations: string[];
  lastChecked: string;
  nextReviewOn: string;
  columns: DataExportColumn[];
  rows: TRow[];
}): BuiltDataset<TRow> {
  const columnNames = spec.columns.map((column) => column.name);
  const document: DataExportDocument<TRow> = {
    schemaVersion: "1",
    id: spec.id,
    title: spec.title,
    description: spec.description,
    site: SITE_URL,
    notice: INDEPENDENT_PROJECT_NOTICE,
    license: spec.license,
    credit: spec.credit,
    limitations: spec.limitations,
    lastChecked: spec.lastChecked,
    nextReviewOn: spec.nextReviewOn,
    rowCount: spec.rows.length,
    columns: spec.columns,
    rows: spec.rows,
  };
  const csv = serializeCsv(columnNames, spec.rows);
  const json = serializeJson(document);
  const catalog: DataExportCatalogEntry = {
    id: spec.id,
    title: spec.title,
    description: spec.description,
    csvUrl: `/data/${spec.id}.csv`,
    jsonUrl: `/data/${spec.id}.json`,
    csvBytes: Buffer.byteLength(csv, "utf8"),
    jsonBytes: Buffer.byteLength(json, "utf8"),
    csvSha256: sha256Hex(csv),
    jsonSha256: sha256Hex(json),
    rowCount: spec.rows.length,
    columns: spec.columns,
    limitations: spec.limitations,
    license: spec.license,
    credit: spec.credit,
    lastChecked: spec.lastChecked,
    nextReviewOn: spec.nextReviewOn,
  };
  return {
    id: spec.id,
    temporalCoverage: spec.temporalCoverage,
    termsUrl: spec.termsUrl,
    catalog,
    document,
    csv,
    json,
  };
}

function buildBarangaysDataset(): BuiltDataset<BarangayExportRow> {
  const psgcRecord = getRecord<RawBarangayDataset>("barangay-dataset-2026q2");
  const populationRecord = getRecord<RawBarangayPopulationHistory>("barangay-population-2015-2024");
  const householdsRecord = getRecord<RawBarangayHouseholds>("barangay-households-2024");

  const popByPsgc = new Map(populationRecord.data.barangays.map((entry) => [entry.psgcCode, entry]));
  const hhByPsgc = new Map(householdsRecord.data.barangays.map((entry) => [entry.psgcCode, entry]));

  const recordIds = uniqueSorted([
    psgcRecord.id,
    populationRecord.id,
    householdsRecord.id,
  ]);
  const sourceIds = uniqueSorted([
    ...psgcRecord.sourceIds,
    ...populationRecord.sourceIds,
    ...householdsRecord.sourceIds,
  ]);
  const lastChecked = minIsoDate([
    psgcRecord.lastVerified,
    populationRecord.lastVerified,
    householdsRecord.lastVerified,
  ]);
  const nextReviewOn = minIsoDate([
    psgcRecord.nextReviewOn,
    populationRecord.nextReviewOn,
    householdsRecord.nextReviewOn,
  ]);

  const rows: BarangayExportRow[] = [...psgcRecord.data.barangays]
    .sort((a, b) => compareAscii(a.psgcCode, b.psgcCode))
    .map((entry) => {
      const history = popByPsgc.get(entry.psgcCode);
      const households = hhByPsgc.get(entry.psgcCode);
      if (!history || !households) {
        throw new Error(`Incomplete barangay join for PSGC ${entry.psgcCode}`);
      }
      if (history.population.length !== 3 || history.population[2] !== entry.population) {
        throw new Error(`2024 population mismatch for PSGC ${entry.psgcCode}`);
      }
      return {
        psgc_code: entry.psgcCode,
        barangay: entry.name,
        urban_rural_class: entry.classification,
        population_2015: history.population[0],
        population_2020: history.population[1],
        population_2024: entry.population,
        households_2024: households.households,
        record_ids: [...recordIds],
        source_ids: [...sourceIds],
        last_checked: lastChecked,
      };
    });

  return buildDataset({
    id: "barangays",
    title: "Barangays of Maddela, Quirino (PSGC, population, households)",
    description:
      "All 32 barangays of Maddela with 10-digit PSA PSGC codes, urban or rural classification, census population counts for 2015, 2020, and 2024, and 2024 household counts.",
    temporalCoverage: "2015/2026",
    license:
      "Government source, no blanket license stated (PSA PSGC webpage states CC BY 4.0 unless otherwise indicated; 2015 and 2020 HDX PSA extracts under CC BY)",
    credit:
      "Philippine Statistics Authority (PSGC 2Q 2026, OpenSTAT 2024 POPCEN); OCHA Philippines Humanitarian Data Exchange (2015 and 2020 PSA census extracts)",
    limitations: [
      psgcRecord.data.limitations,
      populationRecord.data.limitations,
      householdsRecord.data.limitations,
    ],
    lastChecked,
    nextReviewOn,
    columns: BARANGAYS_COLUMNS,
    rows,
  });
}

function buildNationalBudgetDataset(): BuiltDataset<NationalBudgetExportRow> {
  // Explicitly limited to enacted GAA 2020-2026; never includes national-budget-maddela-2027-draft.
  const record = getRecord<RawNationalBudgetData>("national-budget-maddela-2020-2026");
  const discoverySourceId = "bettergov-peoples-budget-2026-12";
  if (!record.sourceIds.includes(discoverySourceId)) {
    throw new Error(`Expected discovery source ${discoverySourceId} in ${record.id}`);
  }

  const seenLineIds = new Set<string>();
  const rows: NationalBudgetExportRow[] = record.data.items.map((item) => {
    if (item.year < 2020 || item.year > 2026) {
      throw new Error(`Unexpected non-enacted fiscal year ${item.year} in ${record.id}`);
    }
    const fingerprint = `${item.year}|${item.document}|${item.page}|${item.printed}|${item.amount}`;
    const lineId = `gaa-${item.year}-${sha256Hex(fingerprint).slice(0, 10)}`;
    if (seenLineIds.has(lineId)) {
      throw new Error(`Duplicate national budget line_id generated: ${lineId}`);
    }
    seenLineIds.add(lineId);
    return {
      line_id: lineId,
      fiscal_year: item.year,
      stage: "enacted",
      title: item.title,
      printed_title: item.printed,
      kind: item.kind,
      barangays: [...item.barangays],
      amount_php: item.amount,
      document_id: item.document,
      page: item.page,
      record_id: record.id,
      source_ids: uniqueSorted([item.document, discoverySourceId]),
      last_checked: record.lastVerified,
    };
  });

  rows.sort(
    (a, b) =>
      a.fiscal_year - b.fiscal_year ||
      compareAscii(a.document_id, b.document_id) ||
      a.page - b.page ||
      compareAscii(a.line_id, b.line_id),
  );

  return buildDataset({
    id: "national-budget",
    title: "Enacted national budget lines naming Maddela (2020 to 2026)",
    description:
      "Enacted General Appropriations Act (GAA) line items naming Maddela for fiscal years 2020 to 2026, each matched to its printed DBM GAA PDF and page number. Draft 2027 budget proposals are excluded.",
    temporalCoverage: "2020/2026",
    license:
      "Government source, no license stated for DBM printed GAA volumes; line discovery index by People's Budget Coalition and BetterGov.PH under CC BY 4.0",
    credit:
      "Department of Budget and Management (printed General Appropriations Act, FY 2020 to FY 2026); line discovery assisted by People's Budget Coalition and BetterGov.PH (CC BY 4.0)",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: NATIONAL_BUDGET_COLUMNS,
    rows,
  });
}

function buildDpwhContractsDataset(): BuiltDataset<DpwhContractExportRow> {
  const record = getRecord<RawDpwhData>("dpwh-maddela-contract-map-2016-2025");
  const recordSourceIds = uniqueSorted(record.sourceIds);

  // Strict primary-field allowlist: pointBarangay (derived from UN OCHA CC BY 3.0 IGO borders),
  // coordinateNote, and note are deliberately excluded.
  const rows: DpwhContractExportRow[] = record.data.items.map((item) => ({
    contract_code: item.code,
    fiscal_year: item.year,
    title: item.title,
    infra_type: item.infraType,
    status: item.laterStatus ?? item.status,
    completion_percent: item.laterProgress ?? item.progress,
    status_as_of: item.laterStatusAsOf ?? record.data.stageAsOf,
    portal_budget_php: item.amount ?? null,
    start_date: item.startDate ?? null,
    completion_date: item.completionDate ?? null,
    latitude_wgs84: item.lat ?? null,
    longitude_wgs84: item.lng ?? null,
    record_id: record.id,
    source_ids: [...recordSourceIds],
    last_checked: record.lastVerified,
  }));

  rows.sort(
    (a, b) =>
      a.fiscal_year - b.fiscal_year ||
      compareAscii(a.contract_code, b.contract_code),
  );

  return buildDataset({
    id: "dpwh-contracts",
    title: "DPWH contracts located in Maddela (2016 to 2025)",
    description:
      "DPWH infrastructure contracts located in Maddela for program years 2016 to 2025, with portal budget figures, reported statuses, accomplishment percentages, and unverified portal coordinates where inside Maddela.",
    temporalCoverage: "2016/2025",
    license:
      "Government source, no license stated for DPWH portal data; secondary BetterGov.ph parquet snapshot published under CC0 1.0",
    credit:
      "Department of Public Works and Highways (Transparency Portal and ArcGIS Flood Control dataset); November 2025 snapshot republished by BetterGov.ph (CC0 1.0)",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: DPWH_CONTRACTS_COLUMNS,
    rows,
  });
}

function matchSubaybayanRowSources(
  record: CivicRecord<RawSubaybayanData>,
  item: RawSubaybayanItem,
  itemIndex: number,
): string[] {
  const coreSources = record.sourceIds.filter((id) => id.startsWith("subaybayan-lime-"));
  const claimPrefix = `items.${itemIndex}.`;
  const claimMapped = Object.entries(record.claimSources ?? {})
    .filter(([key]) => key === `items.${itemIndex}` || key.startsWith(claimPrefix))
    .flatMap(([, ids]) => ids);
  const limeId = item.url?.match(/\/lime\/(\d+)/)?.[1];
  const limeMapped = limeId
    ? record.sourceIds.filter(
        (id) => id === `subaybayan-billboard-${limeId}` || id === `subaybayan-form3-${limeId}`,
      )
    : [];
  return uniqueSorted([...coreSources, ...claimMapped, ...limeMapped]);
}

function buildLocalProjectsDataset(): BuiltDataset<LocalProjectExportRow> {
  const records = [
    getRecord<RawSubaybayanData>("subaybayan-maddela-fy2022-fy2024-municipal-works"),
    getRecord<RawSubaybayanData>("subaybayan-maddela-cy2025-municipal-works"),
    getRecord<RawSubaybayanData>("subaybayan-maddela-cy2026-municipal-works"),
  ];

  const rows: LocalProjectExportRow[] = [];
  for (const record of records) {
    const matchedSources = new Set<string>();
    for (const [itemIndex, item] of record.data.items.entries()) {
      const rowSources = matchSubaybayanRowSources(record, item, itemIndex);
      for (const id of rowSources) matchedSources.add(id);
      rows.push({
        project_code: item.code,
        fiscal_year: Number(item.year),
        title: item.title,
        project_type: item.projectType,
        barangays: item.barangay ? [item.barangay] : [],
        implementing_office: item.implementer ?? null,
        status: item.status,
        completion_percent: item.physicalPercent ?? null,
        status_as_of: record.data.stageAsOf,
        obligation_php: item.amount ?? null,
        disbursement_php: item.disbursement ?? null,
        first_month_reported: item.firstMonthReported ?? null,
        last_month_reported: item.lastMonthReported ?? null,
        latitude_wgs84: item.lat ?? null,
        longitude_wgs84: item.lng ?? null,
        source_url: item.url ?? null,
        record_id: record.id,
        source_ids: rowSources,
        last_checked: record.lastVerified,
      });
    }
    for (const sourceId of record.sourceIds) {
      if (!matchedSources.has(sourceId)) {
        throw new Error(`Unmatched SubayBAYAN source ${sourceId} in ${record.id}`);
      }
    }
  }

  rows.sort(
    (a, b) =>
      a.fiscal_year - b.fiscal_year ||
      compareAscii(a.project_code, b.project_code),
  );

  const limitations = [...new Set(records.map((record) => record.data.limitations))];
  const lastChecked = minIsoDate(records.map((record) => record.lastVerified));
  const nextReviewOn = minIsoDate(records.map((record) => record.nextReviewOn));

  return buildDataset({
    id: "local-projects",
    title: "Local government projects in Maddela on DILG SubayBAYAN (2022 to 2026)",
    description:
      "Municipal and provincial LIME-20 projects in Maddela reported on DILG SubayBAYAN for fiscal years 2022 to 2026, with reported status, physical progress, obligations, disbursements, and billboard-verified implementing office where shown.",
    temporalCoverage: "2022/2026",
    license: "Government source, no license stated",
    credit:
      "Department of the Interior and Local Government (SubayBAYAN LIME-20 portal, RPMES/RBME project records and billboards)",
    limitations,
    lastChecked,
    nextReviewOn,
    columns: LOCAL_PROJECTS_COLUMNS,
    rows,
  });
}

function buildTownAccountsDataset(): BuiltDataset<TownAccountExportRow> {
  const record = getRecord<RawCoaAccountsData>("maddela-coa-accounts-2014-2025");
  if (record.data.unit !== "thousand Philippine pesos") {
    throw new Error(`Unexpected COA accounts unit: ${record.data.unit}`);
  }

  const rows: TownAccountExportRow[] = [...record.data.series]
    .sort((a, b) => a.year - b.year)
    .map((entry) => {
      const yearSources = [
        `coa-afr-lgu-${entry.year}-volume-1`,
        `coa-afr-lgu-${entry.year}-volume-2`,
      ];
      for (const sourceId of yearSources) {
        if (!record.sourceIds.includes(sourceId)) {
          throw new Error(`Missing COA source ${sourceId} in ${record.id}`);
        }
      }
      return {
        calendar_year: entry.year,
        assets_thousand_php: entry.assets,
        liabilities_thousand_php: entry.liabilities,
        revenue_thousand_php: entry.revenue,
        expenses_thousand_php: entry.expenses,
        audit_opinion: entry.opinion,
        record_id: record.id,
        source_ids: yearSources,
        last_checked: record.lastVerified,
      };
    });

  return buildDataset({
    id: "town-accounts",
    title: "Maddela annual financial accounts and COA audit opinions (2014 to 2025)",
    description:
      "Annual assets, liabilities, revenue, and expenses in thousand Philippine pesos, plus Commission on Audit opinions for the Municipality of Maddela from 2014 to 2025.",
    temporalCoverage: "2014/2025",
    license:
      "Government source, no license stated (Commission on Audit Annual Financial Reports; archival PDF copies hosted by BetterGov.PH)",
    credit:
      "Commission on Audit (Annual Financial Reports for Local Government, Volumes I and II, 2014 to 2025); archival PDF copies hosted by BetterGov.PH",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: TOWN_ACCOUNTS_COLUMNS,
    rows,
  });
}

function buildBarangayAccountsDataset(): BuiltDataset<BarangayAccountExportRow> {
  const record = getRecord<RawCoaBarangayAccountsData>("maddela-coa-barangay-finances-2014-2025");
  if (record.data.unit !== "thousand Philippine pesos") {
    throw new Error(`Unexpected COA barangay accounts unit: ${record.data.unit}`);
  }

  const rows: BarangayAccountExportRow[] = [...record.data.series]
    .sort((a, b) => a.year - b.year)
    .map((entry) => {
      const yearSource =
        entry.year === 2019
          ? "coa-afr-lgu-2019-errata-1"
          : `coa-afr-lgu-${entry.year}-volume-1`;
      if (!record.sourceIds.includes(yearSource)) {
        throw new Error(`Missing COA barangay source ${yearSource} in ${record.id}`);
      }
      return {
        calendar_year: entry.year,
        barangay_count: entry.barangayCount,
        submitted_count: entry.submittedCount,
        assets_thousand_php: entry.assets,
        liabilities_thousand_php: entry.liabilities,
        equity_thousand_php: entry.equity,
        revenue_thousand_php: entry.revenue,
        expenses_thousand_php: entry.expenses,
        net_income_thousand_php: entry.netIncome,
        record_id: record.id,
        source_ids: [yearSource],
        last_checked: record.lastVerified,
      };
    });

  return buildDataset({
    id: "barangay-accounts",
    title: "Maddela combined barangay financial accounts (2014 to 2025)",
    description:
      "Combined annual assets, liabilities, equity, revenue, expenses, and net income in thousand Philippine pesos for Maddela's 32 barangays from Commission on Audit Annual Financial Reports (CY 2014 to 2025, including 2019 Errata).",
    temporalCoverage: "2014/2025",
    license:
      "Government source, no license stated for COA reports; BetterGov.PH archive copy published under CC0 1.0",
    credit:
      "Commission on Audit Annual Financial Reports for Local Government Units (CY 2014 to 2025, including 2019 Errata), archived by BetterGov.PH",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: BARANGAY_ACCOUNTS_COLUMNS,
    rows,
  });
}

// BIR's RDO No. 16 workbook legend prints "Comemrcial Regular" for CR.
// Normalize the display label cleanly while preserving the printed CR code.
const BIR_CLASSIFICATION_LABEL_OVERRIDES: Readonly<Record<string, string>> = {
  CR: "Commercial Regular",
};

function buildBirZonalValuesDataset(): BuiltDataset<BirZonalValueExportRow> {
  const record = getRecord<RawBirZonalValuesData>("bir-zonal-values-maddela");
  if (record.data.unit !== "PHP per square metre") {
    throw new Error(`Unexpected BIR zonal values unit: ${record.data.unit}`);
  }

  const barangayBySlug = new Map(
    record.data.barangays.map((entry) => [entry.barangaySlug, entry.name]),
  );
  const recordSourceIds = uniqueSorted(record.sourceIds);

  const rows: BirZonalValueExportRow[] = record.data.rows.map((item) => {
    const barangay = barangayBySlug.get(item.barangaySlug);
    if (!barangay) {
      throw new Error(`Missing PSA barangay match for BIR slug "${item.barangaySlug}"`);
    }
    const classificationLabel =
      BIR_CLASSIFICATION_LABEL_OVERRIDES[item.classification] ??
      record.data.legend[item.classification];
    if (!classificationLabel) {
      throw new Error(`Missing BIR legend label for classification "${item.classification}"`);
    }
    return {
      barangay,
      barangay_printed: item.barangayPrinted,
      street: item.street ?? null,
      vicinity: item.vicinity ?? null,
      classification_code: item.classification,
      classification_label: classificationLabel,
      value_php_per_sqm: item.valuePerSqm,
      department_order: record.data.departmentOrder,
      effectivity_date: record.data.effectivityDate,
      sheet: item.sheet,
      sheet_row: item.row,
      record_id: record.id,
      source_ids: [...recordSourceIds],
      last_checked: record.lastVerified,
    };
  });

  rows.sort(
    (a, b) =>
      compareAscii(a.barangay, b.barangay) ||
      a.sheet_row - b.sheet_row,
  );

  return buildDataset({
    id: "bir-zonal-values",
    title: "BIR zonal values in Maddela, Quirino (DO 030-2022)",
    description:
      "Schedule of Bureau of Internal Revenue zonal values per square metre across all 32 barangays of Maddela under RDO No. 16 Cabarroguis Department Order No. 030-2022 (effective 2022-06-24).",
    temporalCoverage: "2022/2026",
    license: "Government source, no license stated",
    credit:
      "Bureau of Internal Revenue, RDO No. 16 Cabarroguis, Department Order No. 030-2022",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: BIR_ZONAL_VALUES_COLUMNS,
    rows,
  });
}

function buildSchoolsDataset(): BuiltDataset<SchoolExportRow> {
  const record = getRecord<RawSchoolsData>("maddela-deped-schools-sy2025-2026");
  const rowSourceIds = uniqueSorted([
    "deped-enrollment-sy2025-2026-zip",
    "deped-school-characteristics-tech-notes-2025",
    "deped-machine-ready-files-index",
    "psa-psgc-2026q2-xlsx",
  ]);
  for (const sourceId of rowSourceIds) {
    if (!record.sourceIds.includes(sourceId)) {
      throw new Error(`Missing DepEd school source ${sourceId} in ${record.id}`);
    }
  }

  const rows: SchoolExportRow[] = record.data.schools.map((school) => ({
    school_id: school.schoolId,
    school_name: school.name,
    sector: school.sector,
    school_management: school.schoolManagement,
    district: school.district,
    barangay: school.barangay,
    barangay_psgc_code: school.barangayPsgcCode,
    street_address: school.streetAddress ?? null,
    level: school.level,
    curricular_offering: school.curricularOffering,
    school_year: record.data.schoolYear,
    enrollment_total: school.enrollment.total,
    enrollment_male: school.enrollment.male,
    enrollment_female: school.enrollment.female,
    enrollment_elementary: school.enrollment.elementary,
    enrollment_junior_high: school.enrollment.juniorHigh,
    enrollment_senior_high: school.enrollment.seniorHigh,
    record_id: record.id,
    source_ids: [...rowSourceIds],
    last_checked: record.lastVerified,
  }));

  rows.sort(
    (a, b) =>
      compareAscii(a.barangay, b.barangay) ||
      compareAscii(a.school_name, b.school_name) ||
      compareAscii(a.school_id, b.school_id),
  );

  return buildDataset({
    id: "schools",
    title: "Basic education schools in Maddela, Quirino (SY 2025 to 2026)",
    description:
      "All 41 formal basic education schools (36 public and 5 private) in Maddela from DepEd Project Bukas LIS enrollment data for SY 2025 to 2026, linked to PSA PSGC barangay codes.",
    temporalCoverage: "2025/2026",
    termsUrl: "https://www.deped.gov.ph/machine-ready-files/",
    license:
      "DepEd Project Bukas Terms of Use and Fair Use Policy (attribution to DepEd, editorial changes only, redistribution under the same terms, no DepEd endorsement, no school ranking; https://www.deped.gov.ph/machine-ready-files/)",
    credit:
      "Department of Education, Project Bukas Machine-Ready Files (SY 2025 to 2026)",
    limitations: [record.data.limitations],
    lastChecked: record.lastVerified,
    nextReviewOn: record.nextReviewOn,
    columns: SCHOOLS_COLUMNS,
    rows,
  });
}

function buildSourcesDataset(
  referencedSourceIds: readonly string[],
  nextReviewOn: string,
): BuiltDataset<SourceExportRow> {
  const sortedIds = uniqueSorted(referencedSourceIds);
  // Strict source allowlist: notes, verifier, sourceState, and archivePath are never exported.
  const rows: SourceExportRow[] = sortedIds.map((id) => {
    const source = getSource(id);
    return {
      source_id: source.id,
      title: source.title,
      publisher: source.publisher,
      url: source.url ?? null,
      document_type: source.documentType,
      published_at: source.publishedAt ?? null,
      effective_period: source.effectivePeriod ?? null,
      retrieved_at: source.retrievedAt,
      verified_at: source.verifiedAt,
      sha256: source.sha256 ?? null,
    };
  });

  const lastChecked = minIsoDate(rows.map((row) => row.verified_at));

  return buildDataset({
    id: "sources",
    title: "Source registry for BetterMaddela public data exports",
    description:
      "Public source citations, URLs, verification dates, and evidence file checksums referenced by the eight curated civic data tables under /data/.",
    temporalCoverage: "2014/2026",
    license:
      "Metadata index compiled by BetterMaddela (CC BY 4.0); linked government and third-party documents remain subject to their respective publishers' terms",
    credit:
      "BetterMaddela source registry citing PSA, DBM, DPWH, DILG SubayBAYAN, Commission on Audit, BIR, DepEd, OCHA Philippines HDX, People's Budget Coalition, and BetterGov.PH",
    limitations: [
      "Lists only the public sources cited by the eight data tables in /data/index.json. Sources for other site pages are listed on /sources/.",
    ],
    lastChecked,
    nextReviewOn,
    columns: SOURCES_COLUMNS,
    rows,
  });
}

interface ExportBundle {
  datasets: Map<DataExportId, BuiltDataset>;
  index: DataExportIndex;
  indexJson: string;
}

let cachedBundle: ExportBundle | null = null;

function buildAllExports(): ExportBundle {
  const barangays = buildBarangaysDataset();
  const nationalBudget = buildNationalBudgetDataset();
  const dpwhContracts = buildDpwhContractsDataset();
  const localProjects = buildLocalProjectsDataset();
  const townAccounts = buildTownAccountsDataset();
  const barangayAccounts = buildBarangayAccountsDataset();
  const birZonalValues = buildBirZonalValuesDataset();
  const schools = buildSchoolsDataset();

  const dataTables: BuiltDataset[] = [
    barangays,
    nationalBudget,
    dpwhContracts,
    localProjects,
    townAccounts,
    barangayAccounts,
    birZonalValues,
    schools,
  ];

  const referencedSourceIds: string[] = [];
  for (const table of dataTables) {
    for (const row of table.document.rows) {
      const ids = row.source_ids;
      if (Array.isArray(ids)) {
        for (const id of ids) referencedSourceIds.push(id);
      }
    }
  }

  const earliestNextReview = minIsoDate(dataTables.map((table) => table.catalog.nextReviewOn));
  const sourcesDataset = buildSourcesDataset(referencedSourceIds, earliestNextReview);

  const allTables: BuiltDataset[] = [...dataTables, sourcesDataset];
  const datasets = new Map<DataExportId, BuiltDataset>(
    allTables.map((table) => [table.id, table]),
  );

  const index: DataExportIndex = {
    schemaVersion: "1",
    site: SITE_URL,
    commit: process.env.VERCEL_GIT_COMMIT_SHA ?? null,
    notice: INDEPENDENT_PROJECT_NOTICE,
    datasets: allTables.map((table) => table.catalog),
  };
  const indexJson = serializeJson(index);

  return { datasets, index, indexJson };
}

function getBundle(): ExportBundle {
  if (!cachedBundle) {
    cachedBundle = buildAllExports();
  }
  return cachedBundle;
}

export function getDataExportIndex(): DataExportIndex {
  return getBundle().index;
}

export function getDataExportIndexJson(): string {
  return getBundle().indexJson;
}

export function getDataExportFile(
  id: DataExportId,
  format: DataExportFormat,
): {
  filename: string;
  contentType: string;
  content: string;
  bytes: number;
  sha256: string;
} {
  const dataset = getBundle().datasets.get(id);
  if (!dataset) {
    throw new Error(`Unknown public data export: ${String(id)}`);
  }
  if (format === "csv") {
    return {
      filename: `${id}.csv`,
      contentType: "text/csv; charset=utf-8",
      content: dataset.csv,
      bytes: dataset.catalog.csvBytes,
      sha256: dataset.catalog.csvSha256,
    };
  }
  return {
    filename: `${id}.json`,
    contentType: "application/json; charset=utf-8",
    content: dataset.json,
    bytes: dataset.catalog.jsonBytes,
    sha256: dataset.catalog.jsonSha256,
  };
}

export function createDatasetResponse(
  id: DataExportId,
  format: DataExportFormat,
): Response {
  const file = getDataExportFile(id, format);
  const headers: Record<string, string> = {
    "Content-Type": file.contentType,
  };
  if (format === "csv") {
    headers["Content-Disposition"] = `attachment; filename="${file.filename}"`;
  }
  return new Response(Buffer.from(file.content, "utf8"), { headers });
}

export function createIndexResponse(): Response {
  return new Response(Buffer.from(getDataExportIndexJson(), "utf8"), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
  });
}

/**
 * Compact catalog metadata without row payloads, safe to embed in `/sources`
 * while keeping the page weight well under 330 KB.
 */
export function getDownloadCatalog(): DataExportCatalogEntry[] {
  return getBundle().index.datasets;
}

/**
 * Compact per-dataset summary for contextual download links on `/budget`,
 * `/projects`, `/barangays`, `/services/tax-payments`, and `/services/education`.
 */
export function getDatasetSummary(id: DataExportId): DatasetSummary {
  const dataset = getBundle().datasets.get(id);
  if (!dataset) {
    throw new Error(`Unknown public data export: ${String(id)}`);
  }
  const { title, csvUrl, jsonUrl, rowCount, csvBytes, jsonBytes, license } = dataset.catalog;
  return { id, title, csvUrl, jsonUrl, rowCount, csvBytes, jsonBytes, license };
}

/**
 * Schema.org Organization JSON-LD for BetterMaddela. Explicitly uses
 * Organization (never GovernmentOrganization) with an independent-project notice.
 */
export function buildOrganizationJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "BetterMaddela",
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon.svg`,
    description: INDEPENDENT_PROJECT_NOTICE,
    areaServed: {
      "@type": "AdministrativeArea",
      name: "Maddela, Quirino, Philippines",
    },
    sameAs: ["https://github.com/Hendrizzzz/bettermaddela"],
  };
}

/**
 * Schema.org DataCatalog and Dataset JSON-LD referencing every table published
 * in `/data/index.json` with accurate license/usageInfo and CSV + JSON distributions.
 */
export function buildSourcesJsonLd(): Record<string, unknown> {
  const bundle = getBundle();
  const publisher = {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "BetterMaddela",
    url: `${SITE_URL}/`,
  };
  const spatialCoverage = {
    "@type": "Place",
    name: "Maddela, Quirino, Philippines",
  };

  const datasets = DATA_EXPORT_IDS.map((id) => {
    const built = bundle.datasets.get(id)!;
    const entry = built.catalog;
    return {
      "@type": "Dataset",
      "@id": `${SITE_URL}${entry.jsonUrl}`,
      identifier: entry.id,
      name: entry.title,
      description: entry.description,
      url: `${SITE_URL}/sources/`,
      isPartOf: { "@id": `${SITE_URL}/sources/#data-catalog` },
      temporalCoverage: built.temporalCoverage,
      spatialCoverage,
      dateModified: entry.lastChecked,
      creator: publisher,
      creditText: entry.credit,
      // Philippine government sources here state no blanket license; describe
      // reuse terms honestly inside a CreativeWork usageInfo object rather than
      // fabricating a CC URL.
      usageInfo: {
        "@type": "CreativeWork",
        name: "Licensing and reuse terms",
        text: entry.license,
        url: built.termsUrl ?? `${SITE_URL}/sources/#download`,
      },
      variableMeasured: entry.columns.map((column) =>
        column.unit ? `${column.name} (${column.unit})` : column.name,
      ),
      distribution: [
        {
          "@type": "DataDownload",
          encodingFormat: "text/csv",
          contentUrl: `${SITE_URL}${entry.csvUrl}`,
          contentSize: `${entry.csvBytes} B`,
        },
        {
          "@type": "DataDownload",
          encodingFormat: "application/json",
          contentUrl: `${SITE_URL}${entry.jsonUrl}`,
          contentSize: `${entry.jsonBytes} B`,
        },
      ],
    };
  });

  return {
    "@context": "https://schema.org",
    "@type": "DataCatalog",
    "@id": `${SITE_URL}/sources/#data-catalog`,
    name: "BetterMaddela Public Data Catalog",
    description:
      "Curated, source-linked civic datasets about Maddela, Quirino published by BetterMaddela, an independent volunteer-maintained civic-information project.",
    url: `${SITE_URL}/sources/`,
    publisher,
    spatialCoverage,
    dataset: datasets,
  };
}
