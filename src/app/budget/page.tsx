import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { BudgetStages } from "@/components/BudgetStages";
import { Fold, Folds } from "@/components/layout/Folds";
import { Checked, PageSources } from "@/components/PageSources";
import { BudgetCoins } from "@/components/viz/BudgetCoins";
import { Columns, HBars, LineChart, millions, MoneyFlow, SectionHead, type Stream } from "@/components/viz/money";
import { TownBooks } from "@/components/viz/TownBooks";
import { getRecord, getSource, records, type CivicRecord } from "@/data/civic";
import { places } from "@/lib/barangays";
import { enactedBudget, enactedLines, nextBudget, nextLines } from "@/lib/national-budget";
import { plainDashes } from "@/lib/plain-text";
import { allWorks } from "@/lib/works";

interface ProcurementData {
  items: {
    id: string;
    title: string;
    procuringEntity: string;
    referenceNumber: string;
    amountLabel: string;
    amount: number;
    currency: string;
    quantity?: string;
    publishedAt: string;
    closingDate?: string;
    stage: string;
    stageAsOf: string;
    canonicalUrl: string;
    limitations: string;
  }[];
  limitations: string;
}

const procurementRecord = getRecord<ProcurementData>("maddela-procurement-register");

export const metadata: Metadata = {
  title: "Budget",
  description: "Where Maddela\u2019s money comes from and where it goes, drawn from the town\u2019s own yearly statements.",
};

const audited = getRecord<{ series: { year: number; assets: number; liabilities: number; revenue: number; expenses: number; opinion: string }[] }>("maddela-coa-accounts-2014-2025");
const barangayBooks = getRecord<{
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
}>("maddela-coa-barangay-finances-2014-2025");

// These have their own picture on this page.
const DRAWN = new Set([enactedBudget.id, nextBudget.id, audited.id, barangayBooks.id]);
const disclosureRecords = records
  .filter((record): record is CivicRecord<Record<string, unknown>> => record.type === "transparency-document" && !DRAWN.has(record.id))
  .sort((a, b) => a.label.localeCompare(b.label));

type Disclosure = CivicRecord<Record<string, unknown>>;

// Groups follow the reviewed record ids; anything unmatched still renders.
const GROUPS: { title: string; test: RegExp }[] = [
  { title: "Yearly money statements", test: /-fdp-(abr|sre)-/ },
  { title: "What each office planned to buy", test: /-fdp-app-/ },
  { title: "Rice assistance, 2026", test: /-rice-2026-/ },
];

const groupedDisclosures = [
  ...GROUPS.map(({ title, test }) => ({
    title,
    records: disclosureRecords.filter((record) => test.test(record.id)).reverse(),
  })),
  {
    title: "Grants to Maddela",
    records: disclosureRecords.filter((record) => !GROUPS.some(({ test }) => test.test(record.id))),
  },
].filter((group) => group.records.length > 0);

const MONEY_KEY =
  /(amount|cost|balance|receipt|expenditure|income|allotment|appropriation|resources|assets|amortization|paid|released|undrawn|arrears|interest|principal|outlay|fund)/i;
const NOT_MONEY = new Set(["interestRate", "termYears", "bytes"]);
const SKIP_KEYS = new Set([
  "limitations", "currencyUnit", "currency", "file", "sha256", "bytes", "servedUnmodified",
  "postingPeriod", "reportingPeriod", "asOfDatePrinted",
  // Staff who prepared or signed a plan. A name beside a peso amount reads like money that person got.
  "preparedBy", "bacSignatories",
]);
const ACRONYMS: Record<string, string> = {
  lgu: "LGU", ndsc: "NDSC", bc: "BC", ldrrmf: "LDRRMF", fdpp: "FDPP", blgf: "BLGF", mctc: "MCTC", sre: "SRE", bac: "BAC", grt: "GRT",
};

function humanizeKey(key: string) {
  const words = key
    .replace(/([A-Z])/g, " $1")
    .toLowerCase()
    .trim()
    .split(" ")
    .map((word) => ACRONYMS[word] ?? word)
    .join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function formatMoney(value: number, currency = "PHP") {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency, maximumFractionDigits: 2 }).format(value);
}

function formatMillions(value: number) {
  return `₱${new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(value / 1_000_000)}M`;
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
}

function longDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
}

function plainPeriod(value: string) {
  return value
    .replace(/CALENDAR YEAR/g, "calendar year")
    .replace(/QUARTER (\d) CY (\d{4})/g, "quarter $1 of $2")
    .replace(/QUARTER/g, "quarter")
    .replace(/^\d\w+ Qtr\.\s*/, "");
}

function periodLine(data: Record<string, unknown>) {
  const parts: string[] = [];
  if (typeof data.reportingPeriod === "string") parts.push(`Covers ${plainPeriod(data.reportingPeriod)}`);
  else if (typeof data.asOfDatePrinted === "string") parts.push(`As of ${plainPeriod(data.asOfDatePrinted)}`);
  else if (typeof data.postingPeriod === "string") parts.push(`Posted in ${plainPeriod(data.postingPeriod)}`);
  else if (typeof data.documentDate === "string") parts.push(`Dated ${formatDate(data.documentDate)}`);
  return parts.join("");
}

type LineItem = Record<string, unknown>;

function isLineItemArray(value: unknown): value is LineItem[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        (("office" in item && typeof item.amount === "number") ||
          ("project" in item && typeof item.estimatedCost === "number")),
    )
  );
}

function DataValue({ name, value }: { name: string; value: unknown }) {
  if (name === "interestRate" && typeof value === "number") {
    return <>{new Intl.NumberFormat("en-PH", { style: "percent", maximumFractionDigits: 2 }).format(value)}</>;
  }
  if (name === "fiscalYear") return <>{String(value)}</>;
  if (name === "termYears") return <>{String(value)} years</>;
  if (typeof value === "number") return <>{formatMoney(value)}</>;
  if (typeof value === "string") {
    return <>{/^\d{4}-\d{2}-\d{2}$/.test(value) ? formatDate(value) : plainDashes(value)}</>;
  }
  if (Array.isArray(value)) {
    return (
      <>
        {value
          .map((item) =>
            typeof item === "object" && item !== null && "name" in item && "role" in item
              ? `${item.name} (${item.role})`
              : String(item),
          )
          .join("; ")}
      </>
    );
  }
  return <>{String(value)}</>;
}

function LineItemBars({ items }: { items: LineItem[] }) {
  const values = items.map((item) =>
    typeof item.amount === "number" ? item.amount : (item.estimatedCost as number),
  );
  const max = Math.max(...values);
  return (
    <ul className="bars">
      {items.map((item, index) => (
        <li key={index}>
          <span className="bars-head">
            <span>{typeof item.office === "string" ? item.office : String(item.project)}</span>
            <span>{formatMoney(values[index])}</span>
          </span>
          <span className="bars-track" aria-hidden="true">
            <span className="bars-fill" style={{ width: `${max > 0 ? (values[index] / max) * 100 : 0}%` }} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const LIST_TITLES: Record<string, string> = {
  items: "The most each office planned to spend on purchases",
  infrastructureProjects: "The most the town planned to spend on building",
};

// At most one headline figure per record: an explicit primary key when present,
// otherwise only when exactly one printed peso field exists. Never summed or
// combined across keys or records.
const HEADLINE_KEY = "amountApproved";

function getHeadline(data: Record<string, unknown>) {
  const moneyEntries = Object.entries(data).filter(
    ([key, value]) => typeof value === "number" && MONEY_KEY.test(key) && !NOT_MONEY.has(key),
  );
  const preferred =
    moneyEntries.find(([key]) => key === HEADLINE_KEY) ?? (moneyEntries.length === 1 ? moneyEntries[0] : undefined);
  return preferred ? { key: preferred[0], value: preferred[1] as number } : null;
}

function DisclosureEntry({ record }: { record: Disclosure }) {
  const entries = Object.entries(record.data);
  const barArrays = entries.flatMap(([key, value]) => (isLineItemArray(value) ? [{ key, value }] : []));
  const scalarRows = entries.filter(([key, value]) => !SKIP_KEYS.has(key) && !isLineItemArray(value));
  const headline = getHeadline(record.data);
  const { file, limitations } = record.data;

  return (
    <details className="row ledger disclose" id={`disclosure-${record.id}`}>
      <summary>
        <span className="ledger-head">
          <span>
            <h4 className="ledger-title">{plainDashes(record.label)}</h4>
            <span className="fine">{periodLine(record.data)}</span>
          </span>
          {headline && (
            <span className="amount">
              {formatMoney(headline.value)}
              <span className="amount-label">{headline.key === "amount" ? "Amount" : humanizeKey(headline.key)}</span>
            </span>
          )}
        </span>
      </summary>
      <div className="disclose-body">
        {barArrays.map(({ key, value }) => (
          <div key={key}>
            <h5 className="bars-title">{LIST_TITLES[key] ?? humanizeKey(key)}</h5>
            <LineItemBars items={value} />
          </div>
        ))}
        <dl className="facts">
          {scalarRows.map(([key, value]) => (
            <div key={key}>
              <dt>{humanizeKey(key)}</dt>
              <dd><DataValue name={key} value={value} /></dd>
            </div>
          ))}
        </dl>
        {typeof file === "string" && (
          <p>
            <a className="text-link" href={file} target="_blank" rel="noopener noreferrer">
              Open the document (PDF) <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </a>
          </p>
        )}
        {typeof limitations === "string" && <p className="fine">{limitations}</p>}
        <p><Link className="text-link" href={`/sources#record-${record.id}`}>Where this comes from <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
        <Checked records={[record]} />
      </div>
    </details>
  );
}

interface YearStatement {
  localSourcesActual: number;
  nationalTaxAllotmentActual: number;
  totalCurrentOperatingIncomeActual: number;
  totalCurrentOperatingExpendituresActual: number;
  capitalInvestmentExpendituresActual: number;
  loanAmortizationPaymentActual: number;
  continuingAppropriationDeducted: number;
  cashBalanceBeginning: number;
  cashBalanceEnd: number;
}

const year2025 = getRecord<YearStatement & { externalSourcesActual: number; acquisitionOfLoansActualGeneralFund: number }>("maddela-fdp-sre-cy2025");
const year2024 = getRecord<YearStatement & { acquisitionOfLoansActual: number }>("maddela-fdp-sre-cy2024");
const shares = getRecord<{ series: { year: number; amount: number }[] }>("maddela-ira-share-history");
const plan2026 = getRecord<{
  items: { office: string; amount: number }[];
  infrastructureProjects: { project: string; estimatedCost: number }[];
}>("maddela-fdp-app-fy2026");

// Display names for the longest lines of the 2026 plan. Anything else keeps its printed name.
const PLAN_NAMES: Record<string, string> = {
  "Concreting of Barangay Road/FTMR (Agricultural Production Area)": "Paving barangay and farm roads",
  "Opening of Barangay Road/FTMR (Agricultural Production Area)": "Opening new barangay and farm roads",
  "Construction/Improvement of Drainage System: Construction of Drainage Canal Along A. Bonifacio St.": "Drainage canal, A. Bonifacio St.",
  "Office of the MSWDO": "Social welfare purchases",
  "Office of the Mayor": "Mayor\u2019s office purchases",
  "Office of the Mun. Agriculturist": "Agriculture purchases",
  "Office of the MENRO": "Environment purchases",
  "Office of the MDRRMO": "Disaster readiness purchases",
};

// Where each year's lines are printed, opening at the first page that names Maddela.
const MEGABYTES: Record<string, string> = { "dbm-gaa-2024-dpwh-projects": "400 MB", "dbm-gaa-2021-dpwh-projects": "70 MB", "dbm-gaa-2020-dpwh-projects": "69 MB" };
const budgetDocuments = [...enactedBudget.data.items, ...nextBudget.data.items.filter((item) => item.amount !== null)].reduce<Record<number, { href: string; size: string }[]>>((found, { year, document, page }) => {
  const source = getSource(document);
  found[year] ??= [];
  if (!found[year].some(({ href }) => href.startsWith(source.url!))) {
    found[year].push({ href: `${source.url}#page=${page}`, size: `${source.title.replace(/^.*?, /, "")} (PDF${MEGABYTES[document] ? `, ${MEGABYTES[document]}` : ""})` });
  }
  return found;
}, {});
const setAside = enactedLines.reduce((sum, { amount }) => sum + amount, 0);

const books = audited.data.series.map((entry) => ({ year: entry.year, owns: entry.assets * 1000, owes: entry.liabilities * 1000 }));
const audit = audited.data.series[audited.data.series.length - 1];
const beforeLoans = audited.data.series.find(({ year }) => year === 2023)!;
const inMillions = (thousands: number) => `₱${Math.round(thousands / 1000).toLocaleString("en-PH")}`;
const inTenthsMillions = (thousands: number) =>
  `₱${new Intl.NumberFormat("en-PH", { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(thousands / 1000)}`;
const latestBarangayBooks = barangayBooks.data.series[barangayBooks.data.series.length - 1];
const partialBarangayYears = barangayBooks.data.series
  .filter((entry) => entry.submittedCount < entry.barangayCount)
  .map((entry, index) => `${entry.year} counts ${entry.submittedCount} of ${entry.barangayCount}${index === 0 ? " barangays" : ""}`)
  .join(" and ");

const wholeMillions = (value: number) => `₱${Math.round(value / 1e6)}M`;

export default function BudgetPage() {
  const now = year2025.data;

  // Every peso the town had in 2025, and every place it went. Both sides add up to the same total.
  const into: Stream[] = [
    { label: "National tax allotment", value: now.nationalTaxAllotmentActual, fill: "river" },
    { label: "Loans", value: now.acquisitionOfLoansActualGeneralFund, fill: "coral" },
    { label: "Cash at start of year", value: now.cashBalanceBeginning, fill: "sage" },
    { label: "Local taxes and fees", value: now.localSourcesActual, fill: "forest" },
    { label: "Grants and aid", value: now.externalSourcesActual - now.nationalTaxAllotmentActual, fill: "tint" },
  ];
  const out: Stream[] = [
    { label: "Operating expenses", value: now.totalCurrentOperatingExpendituresActual, fill: "river" },
    { label: "Capital investment", value: now.capitalInvestmentExpendituresActual, fill: "forest" },
    { label: "Cash at end of year", value: now.cashBalanceEnd, fill: "sage" },
    { label: "Kept for past commitments", value: now.continuingAppropriationDeducted, fill: "tint" },
    { label: "Loan repayments", value: now.loanAmortizationPaymentActual, fill: "coral" },
  ];
  const total = into.reduce((sum, stream) => sum + stream.value, 0);
  const listed = (streams: Stream[]) => streams.map((stream) => `${stream.label} ${millions(stream.value)}`).join(", ");

  // Announced shares for 2008 to 2014, then what the town reported receiving. No figure was published between.
  const national = [
    ...shares.data.series.map(({ year, amount }) => ({ x: year, y: amount, tick: String(year), text: wholeMillions(amount) })),
    { x: 2024, y: year2024.data.nationalTaxAllotmentActual, tick: "2024", text: wholeMillions(year2024.data.nationalTaxAllotmentActual) },
    { x: 2025, y: now.nationalTaxAllotmentActual, tick: "2025", text: wholeMillions(now.nationalTaxAllotmentActual) },
  ];
  const dashedAfter = national.flatMap((point, index) => (index < national.length - 1 && national[index + 1].x - point.x > 1 ? [index] : []));

  const plan = [
    ...plan2026.data.infrastructureProjects.map(({ project, estimatedCost }) => ({ name: project, amount: estimatedCost })),
    ...plan2026.data.items.map(({ office, amount }) => ({ name: office, amount })),
  ].sort((a, b) => b.amount - a.amount).slice(0, 6);

  const firstWork = Math.min(...allWorks.map((work) => work.year)), lastWork = Math.max(...allWorks.map((work) => work.year));
  const series = barangayBooks.data.series;

  return (
    <>
      <PageHeader
        title="Budget and finances"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Budget" }]}
        kpis={[
          { value: <span data-count={Math.round(total / 1e6)}>{formatMillions(total)}</span>, label: "Available in 2025" },
          { value: <span data-count={Math.round(now.nationalTaxAllotmentActual / 1e6)}>{formatMillions(now.nationalTaxAllotmentActual)}</span>, label: "National tax allotment, 2025" },
          { value: <span data-count={Math.round(now.capitalInvestmentExpendituresActual / 1e6)}>{formatMillions(now.capitalInvestmentExpendituresActual)}</span>, label: "Capital investment, 2025" },
          { value: <span data-count={Math.round(now.cashBalanceEnd / 1e6)}>{formatMillions(now.cashBalanceEnd)}</span>, label: "Cash at end of 2025" },
        ]}
      />

      <section className="mn-band" data-r="">
        <div className="container">
          <SectionHead title="Where the money came from and where it went, 2025" sub="Statement of Receipts and Expenditures, full year." />
          <div className="mn-panel mn-panel--flow">
            <MoneyFlow into={into} out={out} centre={[millions(total), "in 2025"]} label={`Money in 2025: ${listed(into)}. Money out: ${listed(out)}.`} />
          </div>
          <Checked records={[year2025]} />
        </div>
      </section>

      <section className="mn-band section--wash">
        <div className="container mn-grid2">
          <div className="mn-panel" data-r="">
            <h2>National tax allotment</h2>
            <p className="mn-sub">Share of national taxes received each year. Dashed: years with no published figure.</p>
            <LineChart
              points={national}
              even
              dashedAfter={dashedAfter}
              wide={[560, 260]}
              narrow={[330, 230]}
              label={`National tax allotment by year: ${national.map(({ tick, text }) => `${tick}, ${text}`).join("; ")}. No figure was published for the years between.`}
            />
            <Checked records={[shares, year2024, year2025]} />
          </div>
          <div className="mn-panel" data-r="">
            <h2>Largest items, 2026 procurement plan</h2>
            <p className="mn-sub">Annual Procurement Plan. A plan sets a ceiling; it is not spending.</p>
            <HBars
              label="Largest items in the 2026 procurement plan"
              rows={plan.map(({ name, amount }) => ({ key: name, label: PLAN_NAMES[name] ?? name, value: amount, text: formatMillions(amount) }))}
            />
            <Checked records={[plan2026]} />
          </div>
        </div>
      </section>

      <section className="mn-band" data-r="" id="barangay-books">
        <div className="container">
          <SectionHead
            title="Barangay finances"
            sub={`Combined income of all ${barangayBooks.data.barangayCount} barangays, from Commission on Audit reports. Lighter: years with incomplete reports.`}
          />
          <div className="mn-panel">
            <Columns
              label={`Combined income of Maddela’s ${barangayBooks.data.barangayCount} barangays by year: ${series.map((entry) => `${entry.year}, ${inTenthsMillions(entry.revenue)} million${entry.submittedCount < entry.barangayCount ? ` (${entry.submittedCount} of ${entry.barangayCount} barangays)` : ""}`).join("; ")}`}
              columns={series.map((entry) => ({
                key: String(entry.year),
                tick: String(entry.year),
                text: `₱${Math.round(entry.revenue / 1000)}M`,
                parts: [{ value: entry.revenue * 1000, fill: entry.submittedCount < entry.barangayCount ? "sage" : "river" }],
              }))}
            />
          </div>
          <details className="disclose disclose--inline mn-more">
            <summary>See all {series.length} years in a table</summary>
            <div className="disclose-body">
              <div className="table-scroll table-scroll--year" role="region" aria-label="Combined barangay accounts by year, scrolls sideways" tabIndex={0}>
                <table>
                  <caption className="sr-only">Combined Commission on Audit accounts of Maddela’s {barangayBooks.data.barangayCount} barangays from {series[0].year} to {latestBarangayBooks.year}, in million pesos</caption>
                  <thead>
                    <tr>
                      <th scope="col">Year</th>
                      <th scope="col" className="numeric">Barangays</th>
                      <th scope="col" className="numeric">Assets</th>
                      <th scope="col" className="numeric">Liabilities</th>
                      <th scope="col" className="numeric">Income</th>
                      <th scope="col" className="numeric">Spending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...series].reverse().map((entry) => (
                      <tr key={entry.year}>
                        <th scope="row">{entry.year}</th>
                        <td className="numeric">{entry.submittedCount}/{entry.barangayCount}</td>
                        <td className="numeric">{inTenthsMillions(entry.assets)}M</td>
                        <td className="numeric">{inTenthsMillions(entry.liabilities)}M</td>
                        <td className="numeric">{inTenthsMillions(entry.revenue)}M</td>
                        <td className="numeric">{inTenthsMillions(entry.expenses)}M</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="fine">Amounts are in million pesos, rounded from the Commission on Audit’s printed thousand-peso totals. Assets and liabilities are counted on December 31 of each year.</p>
            </div>
          </details>
          <Checked records={[barangayBooks]} />
        </div>
      </section>

      <section className="mn-band section--wash">
        <div className="container">
          <SectionHead title="More on the money" />
          <Folds>
            <Fold id="amounts" title="Exact amounts, 2025" note="Every line of the chart above, to the centavo">
              <div className="mn-tables">
              {([["Money in", into], ["Money out", out]] as const).map(([title, streams]) => (
                <table key={title}>
                  <thead><tr><th scope="col">{title}</th><th scope="col" className="numeric">2025</th></tr></thead>
                  <tbody>{streams.map((stream) => <tr key={stream.label}><th scope="row">{stream.label}</th><td className="numeric">{formatMoney(stream.value)}</td></tr>)}</tbody>
                </table>
              ))}
            </div>
            </Fold>
            <Fold id="books" title="What the municipality owns and owes" note={`Audited accounts, ${audited.data.series[0].year} to ${audit.year}. At the end of ${audit.year} it owned ${inMillions(audit.assets)} million and owed ${inMillions(audit.liabilities)} million.`}>
              <div data-r="">
                <div className="mn-panel">
                  <TownBooks years={books} />
                </div>
                <details className="disclose disclose--inline mn-more">
                  <summary>See income and spending by year</summary>
                  <div className="disclose-body">
                    <table>
                      <thead><tr><th scope="col">Year</th><th scope="col" className="numeric">Income</th><th scope="col" className="numeric">Spending</th></tr></thead>
                      <tbody>{[...audited.data.series].reverse().map((entry) => (
                        <tr key={entry.year}><th scope="row">{entry.year}</th><td className="numeric">{inMillions(entry.revenue)}M</td><td className="numeric">{inMillions(entry.expenses)}M</td></tr>
                      ))}</tbody>
                    </table>
                    <p className="fine">Audit reports count income when it is earned, not when it is paid, so these differ from the statement at the top of the page.</p>
                  </div>
                </details>
                <Checked records={[audited, year2024, year2025]} />
              </div>
            </Fold>
            <Fold id="national" title="National budget lines for Maddela" note={`₱${(setAside / 1e9).toFixed(1)} billion set aside for projects here, ${enactedLines[0].year} to ${Math.max(...enactedLines.map(({ year }) => year))}. Set aside does not mean spent.`}>
              <div data-r="">
                <div className="mn-panel">
                  <BudgetCoins lines={enactedLines} next={nextLines} nextAsOf={longDate(nextBudget.data.asOf)} nextChecked={longDate(nextBudget.lastVerified)} documents={budgetDocuments} barangays={places.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))} />
                </div>
                <Checked records={[enactedBudget, nextBudget]} />
                <div className="mn-panel mn-panel--stages">
                  <BudgetStages />
                </div>
              </div>
            </Fold>
            <Fold id="documents" title="Budget documents" note="Statements, plans and purchase notices we read">
              <div className="mn-docs">
                {groupedDisclosures.map((group) => (
                  <details className="row disclose ledger-fold" key={group.title}>
                    <summary><h3>{group.title}</h3><span className="fine">{group.records.length} {group.records.length === 1 ? "file" : "files"}</span></summary>
                    <div className="rows">
                      {group.records.map((record) => <DisclosureEntry key={record.id} record={record} />)}
                    </div>
                  </details>
                ))}
                <details className="row disclose ledger-fold">
                  <summary><h3>Selected purchases</h3><span className="fine">{procurementRecord.data.items.length} notices</span></summary>
                  <div className="rows">
                    {procurementRecord.data.items.map((item) => (
                      <details className="row ledger disclose" key={item.id}>
                        <summary>
                          <span className="ledger-head">
                            <span>
                              <h4 className="ledger-title">{item.title}</h4>
                              <span className="fine">{item.stage}, {formatDate(item.stageAsOf)}</span>
                            </span>
                            <span className="amount">
                              {formatMoney(item.amount, item.currency)}
                              <span className="amount-label">{item.amountLabel}</span>
                            </span>
                          </span>
                        </summary>
                        <div className="disclose-body">
                          <dl className="facts">
                            <div><dt>Buyer</dt><dd>{item.procuringEntity}</dd></div>
                            <div><dt>Reference</dt><dd>{item.referenceNumber}</dd></div>
                            <div><dt>Published</dt><dd><time dateTime={item.publishedAt}>{formatDate(item.publishedAt)}</time></dd></div>
                            {item.closingDate && <div><dt>Closed</dt><dd><time dateTime={item.closingDate}>{formatDate(item.closingDate)}</time></dd></div>}
                            {item.quantity && <div><dt>Quantity</dt><dd>{item.quantity}</dd></div>}
                          </dl>
                          <p className="fine">{item.limitations}</p>
                          <p>
                            <a className="text-link" href={item.canonicalUrl} target="_blank" rel="noopener noreferrer">
                              Open the notice <i className="bi bi-arrow-up-right" aria-hidden="true" />
                            </a>
                          </p>
                        </div>
                      </details>
                    ))}
                  </div>
                  <p className="fine">{procurementRecord.data.limitations}</p>
                  <Checked records={[procurementRecord]} />
                </details>
              </div>
            </Fold>
          </Folds>
        </div>
      </section>

      <NextSteps items={[
        { href: "/projects", title: "Where capital money went", text: `${allWorks.length} roads, buildings, water works and bridges, ${firstWork} to ${lastWork}` },
        { href: "/sources#download", title: "Download the statements", text: "Town and barangay accounts and budget lines, as CSV or JSON" },
        { href: "/contact", title: "Ask about a figure", text: "Town office contacts, and how to report a mistake here" },
      ]} />

      <PageSources
        records={[
          { label: "2025 receipts and spending", record: year2025 }, { label: "2024 receipts and spending", record: year2024 }, { label: "National tax shares, 2008 to 2014", record: shares },
          { label: "2026 procurement plan", record: plan2026 }, { label: "Barangay accounts", record: barangayBooks }, { label: "Audit reports", record: audited },
          { label: "National budgets, 2020 to 2026", record: enactedBudget }, { label: "2027 national budget, draft", record: nextBudget }, { label: "Purchase notices", record: procurementRecord },
        ]}
        files={[{ id: "town-accounts", label: "Town accounts" }, { id: "barangay-accounts", label: "Barangay accounts" }, { id: "national-budget", label: "National budget lines" }]}
      >
        <p>The municipality reported the 2025 amounts itself. Tax allotments for 2008 to 2014 are shares announced by the budget department; 2024 and 2025 are amounts the town reported receiving. Not adjusted for rising prices.</p>
        <p>Barangay accounts: separate from the town hall accounts and not individual barangay budgets. {partialBarangayYears}; 2019 uses the commission’s March 2021 errata.</p>
        <p>At the end of {beforeLoans.year} it owed {inMillions(beforeLoans.liabilities)} million. The town then reported borrowing {inMillions((year2024.data.acquisitionOfLoansActual + now.acquisitionOfLoansActualGeneralFund) / 1000)} million in 2024 and 2025. Auditors found the {audit.year} accounts fairly stated; from {audited.data.series[0].year} to {audit.year - 1} they had reservations every year. A clean opinion is not proof that nothing was wasted.</p>
        <p>Repairs on long national roads that only carry Maddela’s name are left out, because the spot may be in another town. Lines found with the <a href="https://budget.bettergov.ph" target="_blank" rel="noreferrer">People’s Budget</a> data by the People’s Budget Coalition and BetterGov.PH (CC BY 4.0), then checked one by one against the printed budget.</p>
        <p>The money statements and buying plans came from the national disclosure site, which was offline on December 23, 2026. We read them on August 23, 2026, and removed four records we could not check again, including the market loan and the annual budget.</p>
      </PageSources>
    </>
  );
}
