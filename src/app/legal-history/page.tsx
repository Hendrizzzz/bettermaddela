import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Fold, Folds } from "@/components/layout/Folds";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { getRecord, getSource, records, type CivicRecord } from "@/data/civic";
import region from "@/data/atlas/region.json";
import { HISTORY_STEPS, TIMELINE_COPY } from "@/lib/legal-timeline";

export const metadata: Metadata = {
  title: "History of Maddela",
  description: "How Maddela's borders and institutions came to be, from the laws that made them, on a real satellite map.",
};

interface LegalData {
  instrument: string;
  exactTitle: string;
  date?: string;
  approved?: string;
  relevantProvision?: string;
  statedAction?: string;
  conditionalProvision?: string;
  effectivity: string;
  barangaysInSection1?: string[];
}
interface HistoryData { sections: { period: string; title: string; kind: string; text: string }[] }

const history = getRecord<HistoryData>("maddela-history-profile");
const borders = getRecord("maddela-border-history-map");
const satellite = getRecord("nueva-vizcaya-quirino-satellite-2021-2026");
const ordinances = getRecord<{ listed: number; entries: { year: number }[] }>("maddela-ordinance-list-1980-2020");
const barangays = getRecord<{ barangayCount: number }>("barangay-dataset-2026q2");
const legal = records.filter((record): record is CivicRecord<LegalData> => record.type === "legal-instrument");
const law = (id: string) => legal.find((record) => record.id === id)!;
const dateOf = (record: CivicRecord<LegalData>) => record.data.date ?? record.data.approved ?? record.effectiveFrom ?? "";
const yearOf = (record: CivicRecord<LegalData>) => dateOf(record).slice(0, 4);
const longDate = (value: string) => new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

const early = history.data.sections.find((section) => section.kind === "local-tradition")!;
const landscape = history.data.sections.find((section) => section.period.endsWith("2004"))!;
// The compilation's own caution is kept, shown as a note under the story.
const [earlyStory, earlyCaution] = (() => {
  const at = early.text.indexOf(" The compilation");
  return at > 0 ? [early.text.slice(0, at), early.text.slice(at + 1)] : [early.text, ""];
})();

/** One plain sentence per step. Names, years and numbers come from the records. */
function sentence(index: number): string {
  const step = HISTORY_STEPS[index];
  const first = law(step.laws[0]);
  const last = law(step.laws[step.laws.length - 1]);
  switch (index) {
    case 0: {
      const area = first.data.relevantProvision?.match(/area of ([\d,]+) hectares/)?.[1];
      return `${first.data.instrument} names Maddela among ten reorganized towns of Nueva Vizcaya and sets its border${area ? `, with ${area} hectares, more or less` : ""}.`;
    }
    case 1:
      return `Quirino becomes a subprovince of Nueva Vizcaya in ${yearOf(first)}, with Maddela in it, then a province of its own in ${yearOf(last)}, subject to a plebiscite.`;
    case 2:
      return `${first.data.instrument} provides for ${first.data.barangaysInSection1?.length ?? "the"} barangays then in Maddela to form Nagtipunan, subject to a plebiscite.`;
    case 3: {
      const proclamation = landscape.text.match(/^Proclamation No\. \d+/)?.[0] ?? "A proclamation";
      return `${proclamation} creates the Quirino Protected Landscape across parts of Maddela and nearby towns. ${first.data.instrument} redraws it in ${yearOf(first)}.`;
    }
    default:
      return `${first.data.instrument} makes the Maddela Institute of Technology part of the new Quirino State University.`;
  }
}

const steps = HISTORY_STEPS.map((step, index) => {
  const years = [step.profileYear, ...step.laws.map((id) => yearOf(law(id)))].filter((year): year is string => Boolean(year));
  const from = years[0], to = years[years.length - 1];
  return { title: step.title, years: from === to ? from : `${from} to ${to}`, text: sentence(index) };
});

const lawsByDate = [...legal].sort((a, b) => dateOf(a).localeCompare(dateOf(b)));
const ordinanceYears = ordinances.data.entries.map(({ year }) => year).filter(Number.isFinite);

// The map shows the part of the region picture around Maddela.
const VIEW = { x: 380, y: 200, width: 600, height: 500 };
const at = (x: number, y: number): CSSProperties => ({ left: `${((x - VIEW.x) / VIEW.width) * 100}%`, top: `${((y - VIEW.y) / VIEW.height) * 100}%` });

function LawRow({ record }: { record: CivicRecord<LegalData> }) {
  const { data } = record;
  const url = getSource(record.sourceIds[0]).url;
  const copy = TIMELINE_COPY[record.id];
  return (
    <li>
      <details className="disclose hist-law">
        <summary>
          <time dateTime={dateOf(record)}>{yearOf(record)}</time>
          <span><strong>{copy?.label ?? data.instrument}</strong>{copy && <span>{copy.sentence}</span>}</span>
        </summary>
        <div className="disclose-body">
          <p><strong>{data.instrument}</strong>, {longDate(dateOf(record))}</p>
          <p>{data.exactTitle}</p>
          {(data.relevantProvision ?? data.statedAction) && <p>{data.relevantProvision ?? data.statedAction}</p>}
          {data.conditionalProvision && <p>{data.conditionalProvision}</p>}
          <p>{data.effectivity}</p>
          {url && <p><a className="text-link" href={url} target="_blank" rel="noreferrer">Read the full text <i className="bi bi-arrow-up-right" aria-hidden="true" /></a></p>}
          <Checked records={[record]} />
        </div>
      </details>
    </li>
  );
}

export default function HistoryPage() {
  return (
    <>
      <PageHeader
        title="History"
        description="How Maddela's borders and institutions came to be, from the laws that made them."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "History" }]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="hist-grid">
            <figure className="hist-box rise">
              <div className="hist-frame">
                <svg
                  viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`}
                  role="img"
                  aria-label={`Maddela's border in 1950, drawn from the words of ${law(HISTORY_STEPS[0].laws[0]).data.instrument}, compared with today's border. In 1983 a law provided for barangays of Maddela to form Nagtipunan.`}
                >
                  <image href="/assets/images/satellite/region.webp" width={region.width} height={region.height} preserveAspectRatio="none" />
                  <rect width={region.width} height={region.height} className="hist-shade" />
                  <path className="hist-nagtipunan fade" style={{ "--i": 6 } as CSSProperties} d={region.nagtipunan} />
                  <path className="hist-1950-case draw" pathLength={1} d={region.maddela1950} />
                  <path className="hist-1950 draw" pathLength={1} d={region.maddela1950} />
                  <path className="hist-today fade" style={{ "--i": 10 } as CSSProperties} d={region.maddela} />
                </svg>
                <span className="hist-label" style={at(640, 330)} aria-hidden="true">Maddela today</span>
                <span className="hist-label" style={at(520, 560)} aria-hidden="true">Nagtipunan</span>
                <span className="hist-label hist-label--1950" style={at(770, 275)} aria-hidden="true">1950 border</span>
              </div>
              <figcaption className="hist-legend">
                <span><i className="hist-key hist-key--1950" aria-hidden="true" />1950, approximate</span>
                <span><i className="hist-key hist-key--today" aria-hidden="true" />Today</span>
                <span><i className="hist-key hist-key--nagtipunan" aria-hidden="true" />Nagtipunan, since 1983</span>
              </figcaption>
            </figure>
            <ol className="tl">
              {steps.map((step, index) => (
                <li key={step.title} className="rise" style={{ "--i": index + 1 } as CSSProperties}>
                  <span className="tl-y">{step.years}</span>
                  <div>
                    <h2>{step.title}</h2>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <p className="fine hist-note">
            The 1950 border is drawn from the bearings and distances in item 9 of {law(HISTORY_STEPS[0].laws[0]).data.instrument}, so it is approximate.
            Today&apos;s border: OCHA COD-AB.
          </p>
        </div>
      </section>

      <section className="section section--wash" data-r="">
        <div className="container pg-grid2">
          <div className="pg-panel rise">
            <h2>Before 1950</h2>
            <p className="pg-sub">{earlyStory}</p>
            {earlyCaution && <p className="fine">{earlyCaution}</p>}
            <Checked records={[history]} />
          </div>
          <div className="pg-panel rise" style={{ "--i": 1 } as CSSProperties}>
            <h2>Know more of this history?</h2>
            <p className="pg-sub">Old documents, photos with permission, or a correction with a source help fill the gaps.</p>
            <Link className="btn btn-primary" href="/faq/#wrong">Share a source <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
        </div>
      </section>

      <section className="section" data-r="">
        <div className="container">
          <Folds>
            <Fold id="laws" level={2} title="Every law about Maddela we found" note={`${lawsByDate.length} national laws, oldest first, each with its exact title and full text`}>
              <ul className="hist-laws">{lawsByDate.map((record) => <LawRow key={record.id} record={record} />)}</ul>
            </Fold>
          </Folds>
        </div>
      </section>

      <NextSteps
        items={[
          { href: "/legislative/", title: "Ordinances", text: `${ordinances.data.listed} measures, ${Math.min(...ordinanceYears)} to ${Math.max(...ordinanceYears)}` },
          { href: "/statistics/", title: "Population since 2000", text: "Census counts and age" },
          { href: "/barangays/", title: `The ${barangays.data.barangayCount} barangays`, text: "Where people live today" },
        ]}
      />

      <PageSources records={[{ label: "1950 and present borders", record: borders }, { label: "Satellite image", record: satellite }, { label: "Local history", record: history }, ...lawsByDate.map((record) => ({ label: record.data.instrument, record }))]}>
        <p>The lines on the map are not a survey.</p>
      </PageSources>
    </>
  );
}
