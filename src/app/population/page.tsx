import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { Fold, Folds } from "@/components/layout/Folds";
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
        description={`${format(last.population)} people lived in Maddela in the ${year(last.referenceDate)} census, ${format(last.population - first.population)} more than in ${year(first.referenceDate)}. In ${year(ages.data.referenceDate)}, half of the people were younger than ${ages.data.derived.medianAgeYears.toFixed(1)}.`}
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

      <section className="mn-band section--wash" data-r="" id="ages">
        <div className="container">
          <SectionHead
            title={`How old people are, ${year(ages.data.referenceDate)}`}
            sub={`${format(under15)} children under 15 and ${format(age65plus)} people aged 65 and over, out of ${format(ages.data.total)} counted.`}
          />
              <div className="mn-panel">
            <HBars
              label={`People by broad age group, ${year(ages.data.referenceDate)}`}
              rows={[
                { key: "young", label: "Under 15", value: under15, text: format(under15) },
                { key: "grown", label: "15 to 64", value: age15to64, text: format(age15to64) },
                { key: "older", label: "65 and over", value: age65plus, text: format(age65plus) },
              ]}
            />
            <AgeSex
              rows={ages.data.ageGroups.map((entry) => ({ age: entry.ageGroup.replace("-", " to ").replace("+", " and over"), male: entry.male, female: entry.female }))}
              label={`People by age and sex in the ${year(ages.data.referenceDate)} census: ${ages.data.ageGroups.map((entry) => `${entry.ageGroup}, ${entry.male} male and ${entry.female} female`).join("; ")}`}
            />
              </div>
              <Checked records={[ages]} />
        </div>
      </section>

      <section className="mn-band">
        <div className="container">
          <SectionHead title="More about the people" />
          <Folds>
            <Fold id="barangays" title={`People in each barangay, ${year(dates[newest])}`} note={`All ${byBarangay.length} barangays, largest first`}>
              <div className="mn-panel mn-panel--cols">
                <HBars label={`People in each barangay, ${year(dates[newest])} census`} rows={byBarangay.map((entry) => ({ key: entry.slug, label: entry.name, value: entry.people, text: format(entry.people) }))} />
              </div>
              <p><Link className="text-link" href="/barangays">Compare with {year(dates[0])} and open a barangay <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
              <Checked records={[historyRecord]} />
            </Fold>
            <Fold id="births" title="Births and deaths" note={`${format(newer.total)} births and ${format(deaths.total)} deaths of residents in ${newer.year}`}>
            <p>{format(newer.total)} babies were born to mothers living in Maddela in {newer.year}, down from {format(older.total)} in {older.year}. {format(deaths.total)} residents died in {deaths.year}.</p>
            <Checked records={[births]} />
            </Fold>
            <Fold id="indigenous" title="Indigenous communities" note="The Agta in Maddela">
              <p>{agta.data.statement}</p>
              <Checked records={[agta]} />
            </Fold>
          </Folds>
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
