import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { DataLinks } from "@/components/DataLinks";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { BarangayChoropleth, BarangayPicker } from "@/components/maps/BarangayChoropleth";
import { getRecord } from "@/data/civic";
import { atlas } from "@/lib/atlas";
import { historyRecord, householdRecord, pick, places } from "@/lib/barangays";

const barangayRecord = getRecord<{ barangayCount: number }>("barangay-dataset-2026q2");
const boundariesRecord = getRecord<{ attribution: string }>("maddela-barangay-boundaries-codab-2026-08");
const coaRecord = getRecord<{ series: { year: number }[] }>("maddela-coa-barangay-finances-2014-2025");

const format = (value: number) => value.toLocaleString("en-PH");
const year = (date: string) => date.slice(0, 4);
const [firstDate] = historyRecord.data.referenceDates;
const lastDate = historyRecord.data.referenceDates[historyRecord.data.referenceDates.length - 1];

/** Largest first, with the first census we hold for comparison. */
const rows = [...places]
  .map((place) => ({ ...place, past: pick(historyRecord.data.barangays, place.psgc).population[0] }))
  .sort((a, b) => b.population - a.population);
const total = rows.reduce((sum, row) => sum + row.population, 0);
const most = rows[0], fewest = rows[rows.length - 1];
const top = Math.max(...rows.map((row) => Math.max(row.population, row.past)));

/** Five shades, each holding about a fifth of the barangays. */
const sorted = rows.map((row) => row.population).sort((a, b) => a - b);
const breaks = [0.2, 0.4, 0.6, 0.8].map((share) => sorted[Math.floor(share * (sorted.length - 1))]);
const step = (value: number) => breaks.filter((limit) => value > limit).length;
const steps = [
  `up to ${format(breaks[0])}`,
  ...breaks.slice(1).map((limit, index) => `${format(breaks[index] + 1)} to ${format(limit)}`),
  `over ${format(breaks[3])}`,
];

/** The map frames the town's outline with a little air. */
const outlineNumbers = (atlas.outline.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
const xs = outlineNumbers.filter((_, index) => index % 2 === 0), ys = outlineNumbers.filter((_, index) => index % 2 === 1);
const PAD = 6;
const viewBox = [Math.min(...xs) - PAD, Math.min(...ys) - PAD, Math.max(...xs) - Math.min(...xs) + PAD * 2, Math.max(...ys) - Math.min(...ys) + PAD * 2].map((value) => value.toFixed(1)).join(" ");
/** Names only on the two most populous barangays that are large enough on the map to hold one. */
const labels = rows.filter((row) => row.reach >= 20).slice(0, 2).map((row) => ({ slug: row.slug, name: row.name, x: row.center[0], y: row.center[1] }));

const coaYears = coaRecord.data.series.map((entry) => entry.year);

export const metadata: Metadata = {
  title: "Barangays",
  description: `The ${barangayRecord.data.barangayCount} barangays of Maddela on one map, with how many people live in each in ${year(lastDate)} and in ${year(firstDate)}.`,
};

function Bar({ row, index }: { row: (typeof rows)[number]; index: number }) {
  return (
    <li className="brgys-bar">
      <Link href={`/government/barangays/${row.slug}`}>{row.name}</Link>
      <span className="brgys-track" aria-hidden="true">
        <i className="brgys-fill grow-x" style={{ "--i": index % 16, width: `${((row.population / top) * 100).toFixed(1)}%` } as React.CSSProperties} />
        <i className="brgys-tick fade" style={{ "--i": (index % 16) + 10, left: `${((row.past / top) * 100).toFixed(1)}%` } as React.CSSProperties} />
      </span>
      <span className="brgys-num">
        {format(row.population)}
        <span className="sr-only"> people in {year(lastDate)}, {format(row.past)} in {year(firstDate)}</span>
      </span>
    </li>
  );
}

export default function BarangaysPage() {
  return (
    <>
      <PageHeader
        title={`${barangayRecord.data.barangayCount} barangays`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Barangays" }]}
        kpis={[
          { value: format(total), label: `People, ${year(lastDate)} census` },
          { value: format(householdRecord.data.householdsTotal), label: `Households, ${year(householdRecord.data.referenceDate)}` },
          { value: most.name, label: `Most people, ${format(most.population)}` },
          { value: fewest.name, label: `Fewest people, ${format(fewest.population)}` },
        ]}
      />

      <section className="section brgys-map" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Where people live</h2>
              <p>Darker means more people. Choose a barangay on the map to open its page.</p>
            </div>
            <BarangayPicker places={rows.map(({ slug, name }) => ({ slug, name }))} />
          </div>
          <div className="choro-wrap">
            <BarangayChoropleth
              places={places.map(({ slug, name, d, population, homes }) => ({ slug, name, d, population, homes, step: step(population) }))}
              outline={atlas.outline}
              viewBox={viewBox}
              labels={labels}
              label={`Map of Maddela's ${places.length} barangays shaded by people in ${year(lastDate)}. Darker means more people. ${most.name} has the most, ${fewest.name} the fewest. Every barangay is listed with its number below.`}
            />
            <div className="choro-side">
              <p className="choro-key-title">People, {year(lastDate)}</p>
              <ul className="choro-steps">
                {steps.map((text, index) => <li key={text}><i className={`choro-step-${index}`} aria-hidden="true" />{text}</li>)}
              </ul>
              <p className="fine">Borders: {boundariesRecord.data.attribution}, simplified. Population: PSA {year(lastDate)} census.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--wash brgys-list" data-r="">
        <div className="container">
          <div className="section-head">
            <h2>Every barangay, largest first</h2>
            <p className="brgys-key" aria-hidden="true">
              <span><i className="brgys-key-fill" />{year(lastDate)}</span>
              <span><i className="brgys-key-tick" />{year(firstDate)}</span>
            </p>
          </div>
          <div className="brgys-cols">
            <ol>{rows.slice(0, Math.ceil(rows.length / 2)).map((row, index) => <Bar key={row.slug} row={row} index={index} />)}</ol>
            <ol start={Math.ceil(rows.length / 2) + 1}>{rows.slice(Math.ceil(rows.length / 2)).map((row, index) => <Bar key={row.slug} row={row} index={index + 16} />)}</ol>
          </div>
          <p className="fine">Bars show people in the {year(lastDate)} census; the dark line marks the {year(firstDate)} census. A name opens that barangay&rsquo;s officials, schools, clinics and land.</p>
          <DataLinks files={[{ id: "barangays", label: "barangay population and households" }]} />
          <RecordMetaGroup records={[
            { label: "population", record: barangayRecord },
            { label: "past population", record: historyRecord },
            { label: "households", record: householdRecord },
            { label: "boundaries", record: boundariesRecord },
          ]} />
        </div>
      </section>

      <NextSteps items={[
        { href: "/", title: "See every barangay from space", text: "The satellite map on Home names each barangay and opens its page" },
        { href: "/government/barangay-officials", title: "Barangay officials", text: `Punong Barangay, kagawad and SK of all ${barangayRecord.data.barangayCount} barangays` },
        { href: "/budget#barangay-books", title: "Barangay finances", text: `Combined accounts of the ${barangayRecord.data.barangayCount} barangays, ${coaYears[0]} to ${coaYears[coaYears.length - 1]}` },
      ]} />
    </>
  );
}
