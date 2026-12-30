import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { OrdinanceSearch } from "@/components/government/OrdinanceSearch";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { getRecord, getSource, records } from "@/data/civic";

export const metadata: Metadata = {
  title: "Ordinances",
  description: "Ordinances of the Maddela Sangguniang Bayan from 1980 to July 2020, searchable, with the town rules people ask about most: curfew, market days, videoke hours and helmets.",
};

interface Rule { key: string; number: string; approved: string; heading: string; rule: string; exceptions?: string; sourceId: string }
interface Entry { number: string; year: number; title: string; url: string; note?: string }

const rulesRecord = getRecord<{ rules: Rule[] }>("maddela-daily-ordinances-2011-2020");
const listRecord = getRecord<{ listed: number; entries: Entry[] }>("maddela-ordinance-list-1980-2020");
const { entries, listed } = listRecord.data;

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "1, January 13" is ordinance No. 1, approved January 13. Other numbers carry no date. */
const split = (entry: Entry) => {
  const match = entry.number.match(/^([^,]+),\s*([A-Z][a-z]+ \d{1,2})$/);
  return match ? { no: match[1], date: `${match[2]}, ${entry.year}`, month: MONTHS.indexOf(match[2].split(" ")[0]) } : { no: entry.number, date: String(entry.year), month: -1 };
};
/** Nearly every title starts with the same two words. Start the line with what the ordinance is about. */
const topic = (title: string) => {
  const rest = title.replace(/^(?:an ordinance|ordinance) (?=[a-z])/i, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

const years = entries.map((entry) => entry.year);
const first = Math.min(...years);
const last = Math.max(...years);
const newestMonth = Math.max(...entries.filter((entry) => entry.year === last).map((entry) => split(entry).month));
const newest = newestMonth >= 0 ? `${MONTHS[newestMonth]} ${last}` : String(last);
// Newest first; the list's own order within a year.
const ordered = entries.map((entry, index) => ({ entry, index })).sort((a, b) => b.entry.year - a.entry.year || a.index - b.index).map(({ entry }) => entry);

// The chart runs to the year we last checked the list, so the gap after it shows.
const chartEnd = Number(listRecord.lastVerified.slice(0, 4));
const perYear = new Map<number, number>();
for (const year of years) perYear.set(year, (perYear.get(year) ?? 0) + 1);
const span = Array.from({ length: chartEnd - first + 1 }, (_, index) => first + index);
const peak = Math.max(...perYear.values());
const peakYear = span.find((year) => perYear.get(year) === peak)!;
const W = 1100;
const bw = W / span.length;
const decadeTicks = span.filter((year) => year % 10 === 0 && year <= last);

const lawYears = records
  .filter((record) => record.type === "legal-instrument")
  .map((record) => (record.data as { date?: string; approved?: string }).date ?? (record.data as { approved?: string }).approved ?? record.effectiveFrom ?? "")
  .filter(Boolean)
  .map((date) => Number(date.slice(0, 4)));

const ruleYears = rulesRecord.data.rules.map((rule) => Number(rule.approved.slice(0, 4)));

function Paper({ rule }: { rule: Rule }) {
  const year = rule.approved.slice(0, 4);
  return (
    <a className="gov-paper" href={getSource(rule.sourceId).url} target="_blank" rel="noreferrer">
      {rule.number.includes(year) ? rule.number : `${rule.number}, ${year}`} <i className="bi bi-arrow-up-right" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export default function LegislativePage() {
  return (
    <>
      <PageHeader
        title="Ordinances"
        description="Local laws passed by the Sangguniang Bayan, the municipality's legislative body."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Ordinances" }]}
        kpis={[
          { value: <span data-count={listed}>{listed}</span>, label: "Ordinances on the town's list" },
          { value: first, label: "Oldest on the list" },
          { value: newest, label: "Newest on the list" },
        ]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="rise">Ordinances per year</h2>
              <p>From the town&apos;s own list, as saved by the Internet Archive in 2022.</p>
            </div>
          </div>
          <div className="gov-panel">
            <svg
              className="gov-viz"
              viewBox={`0 0 ${W} 260`}
              role="img"
              aria-label={`Ordinances on the town's list by year, ${first} to ${last}: ${span.filter((year) => year <= last).map((year) => `${year}, ${perYear.get(year) ?? 0}`).join("; ")}. Nothing after ${newest} is on the list.`}
            >
              <defs>
                <pattern id="gov-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                  <rect className="gov-hatch-bg" width="6" height="6" />
                  <line className="gov-hatch-line" x1="0" y1="0" x2="0" y2="6" />
                </pattern>
              </defs>
              <line className="gov-axis" x1="0" x2={W} y1="214" y2="214" />
              {span.map((year, index) => {
                const x = index * bw;
                if (year > last) return <rect key={year} x={x + 1} y="44" width={bw - 2} height="170" fill="url(#gov-hatch)" />;
                const n = perYear.get(year) ?? 0;
                const h = (n / peak) * 170;
                return (
                  <rect key={year} className="grow-y gov-bar" style={{ "--i": index % 20 } as CSSProperties} x={x + 2} y={214 - h} width={bw - 4} height={h} rx="1.5">
                    <title>{`${year}: ${n}`}</title>
                  </rect>
                );
              })}
              {decadeTicks.map((year) => <text key={year} x={(year - first) * bw + bw / 2} y="238" textAnchor="middle">{year}</text>)}
              {chartEnd > last && (
                <text className="gov-viz-strong" x={W - 4} y="34" textAnchor="end">Not online after {newest}</text>
              )}
              <text className="gov-val" x={(peakYear - first) * bw + bw / 2} y={214 - 170 - 8} textAnchor="middle">{peak}</text>
            </svg>
          </div>
          <p className="gov-alert">
            <i className="bi bi-exclamation-triangle" aria-hidden="true" />
            <span>
              Ordinances passed after {newest} have not been published online. To read one, <Link href="/contact#municipal">ask the municipality</Link> or the Office
              of the Sangguniang Bayan at the municipal hall.
            </span>
          </p>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <OrdinanceSearch total={entries.length} listed={listed}>
            {ordered.map((entry) => {
              const { no, date } = split(entry);
              return (
                <li key={entry.url + entry.number}>
                  <a className="gov-ord" href={entry.url} target="_blank" rel="noreferrer">
                    <span className="gov-ord-no">No. {no}<em>{date}</em></span>
                    <span className="gov-ord-t">{topic(entry.title)}{entry.note && <small> ({entry.note})</small>}</span>
                    <span className="gov-ord-pdf"><i className="bi bi-file-earmark-text" aria-hidden="true" /> PDF<span className="sr-only">, opens the scanned paper in a new tab</span></span>
                  </a>
                </li>
              );
            })}
          </OrdinanceSearch>
          <RecordMetaGroup records={[{ label: "the list", record: listRecord }]} />
        </div>
      </section>

      <section className="section" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="rise">Town rules people ask about</h2>
              <p>
                From ordinances approved {Math.min(...ruleYears)} to {Math.max(...ruleYears)}. A rule may since have been changed. <Link href="/contact#municipal">Ask the municipal hall</Link> which are still in force.
              </p>
            </div>
          </div>
          <ul className="gov-rules">
            {rulesRecord.data.rules.map((rule, index) => (
              <li key={rule.key} className="rise" style={{ "--i": index } as CSSProperties}>
                <h3>{rule.heading}</h3>
                <p>{rule.rule}</p>
                {rule.exceptions && <p className="fine">{rule.exceptions}</p>}
                <Paper rule={rule} />
              </li>
            ))}
          </ul>
          <RecordMetaGroup records={[{ label: "these rules", record: rulesRecord }]} />
        </div>
      </section>

      <NextSteps
        items={[
          { href: "/government", title: "The Sangguniang Bayan", text: "Who passes ordinances" },
          { href: "/legal-history", title: "Laws that shaped Maddela", text: `National laws about Maddela, ${Math.min(...lawYears)} to ${Math.max(...lawYears)}` },
          { href: `/sources#record-${listRecord.id}`, title: "Where the list comes from", text: `The archived town list of ${listed}, and what we changed` },
        ]}
      />
    </>
  );
}
