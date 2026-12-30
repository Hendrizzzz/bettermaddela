import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { BudgetStages } from "@/components/BudgetStages";
import { DataLinks } from "@/components/DataLinks";
import { RecordMeta, RecordMetaGroup } from "@/components/RecordMeta";
import { BudgetCoins } from "@/components/viz/BudgetCoins";
import { Trend } from "@/components/viz/charts";
import { Figure } from "@/components/viz/Figure";
import { TownBooks } from "@/components/viz/TownBooks";
import { Blocks, MoneyRiver, type Stream } from "@/components/viz/scenes";
import { getRecord, getSource, records, type CivicRecord } from "@/data/civic";
import { places } from "@/lib/barangays";
import { enactedBudget, enactedLines, nextBudget, nextLines } from "@/lib/national-budget";
import { photo } from "@/lib/photos";
import { plainDashes } from "@/lib/plain-text";
import { outOf } from "@/lib/share";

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
        <RecordMeta record={record} />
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
const census = getRecord<{ population: number }>("population-2024-popcen");

// Display names for the longest lines of the 2026 plan. Anything else keeps its printed name.
const PLAN_NAMES: Record<string, { label: string; icon: string; photo?: string }> = {
  "Concreting of Barangay Road/FTMR (Agricultural Production Area)": { label: "Paving barangay and farm roads", icon: "bi-signpost-2", photo: "subaybayan-photo-3236" },
  "Opening of Barangay Road/FTMR (Agricultural Production Area)": { label: "Opening new barangay and farm roads", icon: "bi-sign-turn-right", photo: "subaybayan-photo-39986" },
  "Construction/Improvement of Drainage System: Construction of Drainage Canal Along A. Bonifacio St.": { label: "Drainage canal, A. Bonifacio St.", icon: "bi-water", photo: "subaybayan-photo-35124" },
  "Office of the MSWDO": { label: "Social welfare purchases", icon: "bi-people" },
  "Office of the Mayor": { label: "Mayor\u2019s office purchases", icon: "bi-building" },
  "Office of the Mun. Agriculturist": { label: "Agriculture purchases", icon: "bi-flower1" },
  "Office of the MENRO": { label: "Environment purchases", icon: "bi-tree" },
  "Office of the MDRRMO": { label: "Disaster readiness purchases", icon: "bi-shield-check" },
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

export default function BudgetPage() {
  const now = year2025.data;
  const income = now.totalCurrentOperatingIncomeActual;
  const outside = Math.round((now.externalSourcesActual / income) * 100);
  const otherOutside = now.externalSourcesActual - now.nationalTaxAllotmentActual;

  // Every peso the town had in 2025, and every place it went. Both sides add up to the same total.
  const into: Stream[] = [
    { value: now.nationalTaxAllotmentActual, tone: "river", label: "National tax share", lines: ["National", "tax share"] },
    { value: otherOutside, tone: "sky", label: "Grants and other help", lines: ["Grants and", "other help"] },
    { value: now.localSourcesActual, tone: "forest", label: "Raised in Maddela", lines: ["Raised in", "Maddela"] },
    { value: now.acquisitionOfLoansActualGeneralFund, tone: "coral", label: "Borrowed", lines: ["Borrowed"] },
    { value: now.cashBalanceBeginning, tone: "tint", label: "Left from 2024", lines: ["Left from", "2024"] },
  ];
  const out: Stream[] = [
    { value: now.totalCurrentOperatingExpendituresActual, tone: "river", label: "Running the town", lines: ["Running", "the town"] },
    { value: now.capitalInvestmentExpendituresActual, tone: "forest", label: "Building, equipment", lines: ["Building,", "equipment"] },
    { value: now.loanAmortizationPaymentActual, tone: "coral", label: "Paying loans", lines: ["Paying loans"] },
    { value: now.continuingAppropriationDeducted, tone: "sky", label: "Set aside for earlier plans", lines: ["Set aside for", "earlier plans"] },
    { value: now.cashBalanceEnd, tone: "tint", label: "Still in the bank", lines: ["Still in", "the bank"] },
  ];
  const outShares = outOf(out.map((stream) => stream.value));
  const total = into.reduce((sum, stream) => sum + stream.value, 0);
  const listed = (streams: Stream[]) => outOf(streams.map((stream) => stream.value)).map((amount, index) => `${amount} pesos, ${streams[index].label.toLowerCase()}`).join("; ");

  const national = [
    ...shares.data.series.map(({ year, amount }) => ({ x: year, y: amount, label: String(year), text: `₱${Math.round(amount / 1e6)}M`})),
    { x: 2024, y: year2024.data.nationalTaxAllotmentActual, label: "2024", gap: true, text: `₱${Math.round(year2024.data.nationalTaxAllotmentActual / 1e6)}M`},
    { x: 2025, y: now.nationalTaxAllotmentActual, label: "2025", text: `₱${Math.round(now.nationalTaxAllotmentActual / 1e6)}M`},
  ];

  const plan = [
    ...plan2026.data.infrastructureProjects.map(({ project, estimatedCost }) => ({ name: project, amount: estimatedCost, build: true })),
    ...plan2026.data.items.map(({ office, amount }) => ({ name: office, amount, build: false })),
  ].sort((a, b) => b.amount - a.amount).slice(0, 6);

  return (
    <>
      <PageHeader title="Where the money goes" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Budget" }]} />

      <section className="section section--lead">
        <div className="container figs">
          <Figure
            wide
            sources={<RecordMeta record={year2025} />}
            title={<>For every ₱100 the town had, ₱{outShares[0]} ran the town and <span className="text-forest">₱{outShares[1]} built things</span></>}
            note={<>The town had ₱{Math.round(total / 1e6)} million to use in 2025, counting loans and money left from 2024. Of what it earned that year, ₱{outside} of every ₱100 came from outside Maddela. All the money mixes in the middle. The town reported these amounts itself.</>}
            moreLabel="See the exact amounts"
            more={
              <div className="cols-two">
                {([["Money in", into], ["Where it went", out]] as const).map(([title, streams]) => (
                  <table key={title}>
                    <thead><tr><th scope="col">{title}</th><th scope="col" className="numeric">2025</th></tr></thead>
                    <tbody>{streams.map((stream) => <tr key={stream.label}><th scope="row">{stream.label}</th><td className="numeric">{formatMillions(stream.value)}</td></tr>)}</tbody>
                  </table>
                ))}
              </div>
            }
          >
            <MoneyRiver into={into} out={out} label={`Out of every 100 pesos. Money in: ${listed(into)}. Where it went: ${listed(out)}.`} />
          </Figure>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container figs">
          <Figure
            wide
            sources={<RecordMeta record={plan2026} />}
            title="Roads top the town’s 2026 shopping list"
            note={<>The six largest lines in the 2026 buying plan. A bigger block costs more. A plan is a ceiling, not money already spent. The photos show finished town projects of the same kind. <Link href="/projects">See roads and other works on record</Link>.</>}
          >
            <Blocks
              label={`Largest lines in the 2026 buying plan: ${plan.map(({ name, amount }) => `${PLAN_NAMES[name]?.label ?? name}, ${formatMillions(amount)}`).join("; ")}`}
              blocks={plan.map(({ name, amount, build }) => ({
                key: name,
                label: PLAN_NAMES[name]?.label ?? name,
                icon: PLAN_NAMES[name]?.icon ?? "bi-box",
                value: amount,
                text: formatMillions(amount),
                tone: build ? "river" : "forest",
                photo: PLAN_NAMES[name]?.photo && photo(PLAN_NAMES[name].photo!).file,
              }))}
            />
          </Figure>

          <Figure
            wide
            sources={<RecordMetaGroup records={[{ label: "national shares", record: shares }, { label: "2024", record: year2024 }, { label: "2025", record: year2025 }]} />}
            title={`The national share grew from ₱${Math.round(national[0].y / 1e6)} million to ₱${Math.round(now.nationalTaxAllotmentActual / 1e6)} million`}
            note="The gap is years we have no record for. 2008 to 2014 are shares announced by the budget department; 2024 and 2025 are amounts the town reported receiving. The amounts are not adjusted for rising prices."
          >
            <Trend points={national} label={`National tax share by year: ${national.map(({ label, text }) => `${label}, ${text}`).join("; ")}`} />
          </Figure>

          <Figure
            wide
            id="books"
            sources={<RecordMetaGroup records={[{ label: "audit reports", record: audited }, { label: "2024 loan", record: year2024 }, { label: "2025 loan", record: year2025 }]} />}
            title={<>At the end of {audit.year} the town owned {inMillions(audit.assets)} million and <span className="text-coral">owed {inMillions(audit.liabilities)} million</span></>}
            note={<>At the end of {beforeLoans.year} it owed {inMillions(beforeLoans.liabilities)} million. The town then reported borrowing {inMillions((year2024.data.acquisitionOfLoansActual + now.acquisitionOfLoansActualGeneralFund) / 1000)} million in 2024 and 2025. Auditors found the {audit.year} accounts fairly stated. From {audited.data.series[0].year} to {audit.year - 1} they had reservations every year. A clean opinion is not proof that nothing was wasted.</>}
            moreLabel="See income and spending by year"
            more={
              <>
                <table>
                  <thead><tr><th scope="col">Year</th><th scope="col" className="numeric">Income</th><th scope="col" className="numeric">Spending</th></tr></thead>
                  <tbody>{[...audited.data.series].reverse().map((entry) => (
                    <tr key={entry.year}><th scope="row">{entry.year}</th><td className="numeric">{inMillions(entry.revenue)}M</td><td className="numeric">{inMillions(entry.expenses)}M</td></tr>
                  ))}</tbody>
                </table>
                <p className="fine">Audit reports count income when it is earned, not when it is paid. So these differ from the ₱100 picture above.</p>
              </>
            }
          >
            <TownBooks years={books} />
            <DataLinks files={[{ id: "town-accounts", label: "town accounts" }]} />
          </Figure>

          <Figure
            wide
            id="barangay-books"
            sources={<RecordMeta record={barangayBooks} />}
            title={<>Maddela’s {latestBarangayBooks.barangayCount} barangays combined took in <span className="text-forest">{inTenthsMillions(latestBarangayBooks.revenue)} million</span> and spent {inTenthsMillions(latestBarangayBooks.expenses)} million in {latestBarangayBooks.year}</>}
            note={`Combined totals for all ${barangayBooks.data.barangayCount} barangays from Commission on Audit reports, separate from the town hall accounts above and not individual barangay budgets. ${partialBarangayYears}; 2019 uses the commission’s March 2021 errata.`}
            moreLabel={`See all ${barangayBooks.data.series.length} years`}
            more={
              <>
                <div className="table-scroll table-scroll--year" role="region" aria-label="Combined barangay accounts by year, scrolls sideways" tabIndex={0}>
                  <table>
                    <caption className="sr-only">Combined Commission on Audit accounts of Maddela’s {barangayBooks.data.barangayCount} barangays from {barangayBooks.data.series[0].year} to {latestBarangayBooks.year}, in million pesos</caption>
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
                      {[...barangayBooks.data.series].reverse().map((entry) => (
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
              </>
            }
          >
            <p className="key" aria-hidden="true">
              <span><i className="tone-forest" />Combined income of all {barangayBooks.data.barangayCount} barangays</span>
              <span>In million pesos</span>
            </p>
            <Trend
              tone="forest"
              points={barangayBooks.data.series.map((entry) => ({
                x: entry.year,
                y: entry.revenue * 1000,
                label: String(entry.year),
                text: `${inTenthsMillions(entry.revenue)}M`,
              }))}
              label={`Combined income of Maddela’s ${barangayBooks.data.barangayCount} barangays by year: ${barangayBooks.data.series.map((entry) => `${entry.year}, ${inTenthsMillions(entry.revenue)} million${entry.submittedCount < entry.barangayCount ? ` (${entry.submittedCount} of ${entry.barangayCount} barangays)` : ""}`).join("; ")}`}
            />
            <DataLinks files={[{ id: "barangay-accounts", label: "combined barangay accounts" }]} />
          </Figure>
        </div>
      </section>

      <section className="section" id="national">
        <div className="container figs">
          <Figure
            wide
            sources={<RecordMetaGroup records={[{ label: "2020 to 2026 budgets", record: enactedBudget }, { label: "2027 draft", record: nextBudget }]} />}
            title={<>The national budget set aside <span className="text-forest">₱{(setAside / 1e9).toFixed(1)} billion</span> for Maddela from {enactedLines[0].year} to {Math.max(...enactedLines.map(({ year }) => year))}</>}
            note="This money is on top of the town’s own budget. Set aside does not mean spent or built. Repairs on long national roads that only carry Maddela’s name are left out, because the spot may be in another town."
          >
            <BudgetCoins lines={enactedLines} next={nextLines} nextAsOf={longDate(nextBudget.data.asOf)} nextChecked={longDate(nextBudget.lastVerified)} documents={budgetDocuments} barangays={places.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))} />
            <p className="fine">Lines found with the <a href="https://budget.bettergov.ph" target="_blank" rel="noreferrer">People’s Budget</a> data by the People’s Budget Coalition and BetterGov.PH (CC BY 4.0), then checked one by one against the printed budget.</p>
            <DataLinks files={[{ id: "national-budget", label: "2020 to 2026 national budget lines" }]} />
          </Figure>
          <BudgetStages />
        </div>
      </section>

      <section className="section section--wash" aria-labelledby="disclosure-heading">
        <div className="container">
          <div className="section-head">
            <h2 id="disclosure-heading">See the documents</h2>
          </div>
          <p className="note">
            The money statements and buying plans came from the national disclosure site, which was offline on December 23, 2026.
            We read them on August 23, 2026. We removed four records we could not check again, including the market loan and the annual budget.
          </p>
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
            <p className="record-meta">{procurementRecord.data.limitations}</p>
            <RecordMeta record={procurementRecord} />
          </details>
        </div>
      </section>
    </>
  );
}
