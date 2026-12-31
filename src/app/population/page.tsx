import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { AgeSex, HBars, LineChart, SectionHead } from "@/components/viz/money";
import { getRecord } from "@/data/civic";
import { historyRecord, places } from "@/lib/barangays";

const agta = getRecord<{ statement: string }>("maddela-agta-community");
const history = getRecord<{ series: { referenceDate: string; population: number }[] }>("population-history-2000-2024");
const growth = getRecord<{ series: { period: string; percent: number }[] }>("population-growth-rates");
const ages = getRecord<{
  referenceDate: string;
  total: number;
  ageGroups: { ageGroup: string; male: number; female: number }[];
  broadAges: { under15: number; age15to64: number; age65plus: number };
  derived: { medianAgeYears: number };
}>("maddela-age-sex-2020");
const births = getRecord<{ birthsByMothersResidence: { year: number; total: number }[]; deathsByResidence: { year: number; total: number }[] }>("maddela-vital-statistics-2023-2024");

export const metadata: Metadata = {
  title: "Population",
  description: "How many people live in Maddela, how the number has grown since 2000, how old they are, and how many live in each barangay.",
};

const format = (value: number) => value.toLocaleString("en-PH");
const year = (date: string) => date.slice(0, 4);

export default function PopulationPage() {
  const series = history.data.series;
  const first = series[0], last = series[series.length - 1];
  const recent = growth.data.series[growth.data.series.length - 1];
  const dates = historyRecord.data.referenceDates;
  const newest = dates.length - 1;
  const byBarangay = places
    .map((place) => ({ slug: place.slug, name: place.name, people: historyRecord.data.barangays.find((row) => row.psgcCode === place.psgc)!.population[newest] }))
    .sort((a, b) => b.people - a.people);
  const { under15, age15to64, age65plus } = ages.data.broadAges;
  const [older, newer] = births.data.birthsByMothersResidence;
  const deaths = births.data.deathsByResidence[births.data.deathsByResidence.length - 1];

  return (
    <>
      <PageHeader
        title="Population"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Statistics", href: "/statistics" }, { label: "Population" }]}
        kpis={[
          { value: <span data-count={last.population}>{format(last.population)}</span>, label: `People, ${year(last.referenceDate)} census` },
          { value: <span data-count={last.population - first.population}>+{format(last.population - first.population)}</span>, label: `People gained, ${year(first.referenceDate)} to ${year(last.referenceDate)}` },
          { value: `${recent.percent.toFixed(2)}%`, label: `Yearly growth, ${recent.period.replace("-", " to ")}` },
          { value: ages.data.derived.medianAgeYears.toFixed(1), label: `Median age in years, ${year(ages.data.referenceDate)}` },
        ]}
      />

      <section className="mn-band" data-r="">
        <div className="container">
          <SectionHead title="Population by census" sub="Philippine Statistics Authority. Each number is the count on one census day, not today’s number." />
          <div className="mn-panel">
            <LineChart
              yMax={Math.ceil((last.population * 1.15) / 1000) * 1000}
              label={`Population by census: ${series.map((entry) => `${year(entry.referenceDate)}, ${format(entry.population)}`).join("; ")}`}
              points={series.map((entry) => ({ x: Number(year(entry.referenceDate)) + (Number(entry.referenceDate.slice(5, 7)) - 1) / 12, y: entry.population, tick: year(entry.referenceDate), text: format(entry.population) }))}
            />
          </div>
          <details className="disclose disclose--inline mn-more">
            <summary>See the census dates and growth rates</summary>
            <div className="disclose-body mn-tables">
              <table>
                <thead><tr><th scope="col">Census day</th><th scope="col" className="numeric">People</th></tr></thead>
                <tbody>{series.map((entry) => <tr key={entry.referenceDate}><th scope="row"><time dateTime={entry.referenceDate}>{entry.referenceDate}</time></th><td className="numeric">{format(entry.population)}</td></tr>)}</tbody>
              </table>
              <table>
                <thead><tr><th scope="col">Period</th><th scope="col" className="numeric">Yearly growth</th></tr></thead>
                <tbody>{growth.data.series.map((entry) => <tr key={entry.period}><th scope="row">{entry.period.replace("-", " to ")}</th><td className="numeric">{entry.percent.toFixed(2)}%</td></tr>)}</tbody>
              </table>
            </div>
          </details>
          <Checked records={[history, growth]} />
        </div>
      </section>

      <section className="mn-band section--wash">
        <div className="container mn-grid2">
          <div className="mn-panel" data-r="">
            <h2>Age and sex, {year(ages.data.referenceDate)}</h2>
            <AgeSex
              rows={ages.data.ageGroups.map((entry) => ({ age: entry.ageGroup.replace("-", " to ").replace("+", " and over"), male: entry.male, female: entry.female }))}
              label={`People by age and sex in the ${year(ages.data.referenceDate)} census: ${ages.data.ageGroups.map((entry) => `${entry.ageGroup}, ${entry.male} male and ${entry.female} female`).join("; ")}`}
            />
            <Checked records={[ages]} />
          </div>
          <div className="mn-panel" data-r="">
            <h2>Children, adults and older people</h2>
            <p className="mn-sub">People counted in the {year(ages.data.referenceDate)} census, out of {format(ages.data.total)}.</p>
            <HBars
              label={`People by broad age group, ${year(ages.data.referenceDate)}`}
              rows={[
                { key: "young", label: "Under 15", value: under15, text: format(under15) },
                { key: "grown", label: "15 to 64", value: age15to64, text: format(age15to64) },
                { key: "older", label: "65 and over", value: age65plus, text: format(age65plus) },
              ]}
            />
            <h3 className="mn-panel-sub">Births and deaths</h3>
            <p>{format(newer.total)} babies were born to mothers living in Maddela in {newer.year}, down from {format(older.total)} in {older.year}. {format(deaths.total)} residents died in {deaths.year}.</p>
            <Checked records={[births]} />
          </div>
        </div>
      </section>

      <section className="mn-band" data-r="" id="barangays">
        <div className="container">
          <SectionHead
            title={`People in each barangay, ${year(dates[newest])}`}
            sub={`All ${byBarangay.length} barangays, largest first, from the ${year(dates[newest])} census.`}
            more={<Link className="text-link" href="/barangays">Open a barangay <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
          />
          <div className="mn-panel mn-panel--cols">
            <HBars label={`People in each barangay, ${year(dates[newest])} census`} rows={byBarangay.map((entry) => ({ key: entry.slug, label: entry.name, value: entry.people, text: format(entry.people) }))} />
          </div>
          <Checked records={[historyRecord]} />
        </div>
      </section>

      <section className="mn-band section--wash" data-r="">
        <div className="container">
          <SectionHead title="Indigenous communities" />
          <div className="mn-panel mn-panel--text">
            <p>{agta.data.statement}</p>
            <Checked records={[agta]} />
          </div>
        </div>
      </section>

      <NextSteps items={[
        { href: "/barangays", title: "Find your barangay", text: "Officials, schools, clinics and works in one place" },
        { href: "/statistics", title: "More statistics", text: "Poverty, homes, prices, storms and land" },
        { href: "/sources#download", title: "Download the numbers", text: "Every data table we publish, as CSV or JSON" },
      ]} />

      <PageSources records={[{ label: "Population", record: history }, { label: "Growth rates", record: growth }, { label: "Age and sex", record: ages }, { label: "Births and deaths", record: births }, { label: "People in each barangay", record: historyRecord }, { label: "Indigenous communities", record: agta }]} />
    </>
  );
}
