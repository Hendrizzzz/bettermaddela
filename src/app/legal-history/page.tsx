import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { BorderHistory } from "@/components/maps/BorderHistory";
import { RecordMeta, RecordMetaGroup } from "@/components/RecordMeta";
import { getRecord, getSource, records, type CivicRecord } from "@/data/civic";
import { TIMELINE_COPY } from "@/lib/legal-timeline";

export const metadata: Metadata = {
  title: "History of Maddela",
  description: "How Maddela went from a Nueva Vizcaya town to part of Quirino, on a real map with the laws behind it.",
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
}
interface HistoryData { sections: { period: string; title: string; kind: string; text: string }[] }

const history = getRecord<HistoryData>("maddela-history-profile");
const aerial = getRecord<{ file: string; author: string; sourcePage: string; licenseUrl: string }>("maddela-aerial-photo-2012-commons");
const borders = getRecord("maddela-border-history-map");
const satellite = getRecord("nueva-vizcaya-quirino-satellite-2021-2026");
const legal = records.filter((record): record is CivicRecord<LegalData> => record.type === "legal-instrument");
const dateOf = (record: CivicRecord<LegalData>) => record.data.date ?? record.data.approved ?? record.effectiveFrom ?? "";
const longDate = (value: string) => new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

function LawDetails({ record }: { record: CivicRecord<LegalData> }) {
  const { data } = record;
  const url = getSource(record.sourceIds[0]).url;
  return (
    <div className="disclose-body">
      <p><strong>{data.instrument}</strong>, {longDate(dateOf(record))}</p>
      <p>{data.exactTitle}</p>
      {(data.relevantProvision ?? data.statedAction) && <p>{data.relevantProvision ?? data.statedAction}</p>}
      {data.conditionalProvision && <p>{data.conditionalProvision}</p>}
      <p>{data.effectivity}</p>
      {record.notes && <p className="fine">{record.notes}</p>}
      {url && <p><a className="text-link" href={url} target="_blank" rel="noreferrer">Read the full text <i className="bi bi-arrow-up-right" aria-hidden="true" /></a></p>}
      <RecordMeta record={record} />
    </div>
  );
}

export default function HistoryPage() {
  const early = history.data.sections.find((section) => section.kind === "local-tradition")!;
  const landscape = history.data.sections.find((section) => section.period.endsWith("2004"))!;
  const entries = [
    ...legal.map((record) => ({ year: dateOf(record).slice(0, 4), date: dateOf(record), title: TIMELINE_COPY[record.id].label, text: TIMELINE_COPY[record.id].sentence, record })),
    { year: "2004", date: "2004-02-09", title: landscape.title, text: landscape.text, record: null },
  ].sort((a, b) => a.date.localeCompare(b.date));

  return (
    <>
      <PageHeader title="How Maddela came to be" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Ordinances", href: "/legislative" }, { label: "History" }]} />

      <section className="section section--lead">
        <div className="container">
          <h2 className="sr-only">Four steps</h2>
          <BorderHistory />
          <p className="fig-note">
            The 1950 line follows the directions written in the order, which were measured by scale and protractor, so it is approximate.
            The other pictures use today&apos;s borders on a recent satellite image. None of them is a survey.
          </p>
          <RecordMetaGroup records={[{ label: "borders", record: borders }, { label: "satellite image", record: satellite }]} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container tale">
          <div>
            <h2>Before 1950, local memory</h2>
            <p>{early.text}</p>
            <figure className="photo tale-photo">
              <img src={aerial.data.file} alt="Maddela town between rice fields and the bends of the Cagayan River, seen from an airplane" loading="lazy" />
              <figcaption>
                Maddela from an airplane, April 2012. Photo by <a href={aerial.data.sourcePage} target="_blank" rel="noreferrer">{aerial.data.author}</a>,{" "}
                <a href={aerial.data.licenseUrl} target="_blank" rel="noreferrer">CC BY-SA 3.0</a>.
              </figcaption>
            </figure>
          </div>
          <div>
            <h2>What the law books show</h2>
            <ol className="years">
              {entries.map((entry) => (
                <li key={`${entry.date}-${entry.title}`}>
                  <time dateTime={entry.date}>{entry.year}</time>
                  <div>
                    <h3>{entry.title}</h3>
                    <p>{entry.text}</p>
                    {entry.record && (
                      <details className="disclose disclose--inline">
                        <summary>Read the law</summary>
                        <LawDetails record={entry.record} />
                      </details>
                    )}
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <Link className="next-page" href="/visit">
            <img src="/assets/images/dpwh-governors-rapids-road-2026-03.jpg" alt="" loading="lazy" />
            <span><strong>Places to see today</strong>Rapids, waterfalls, caves and the festival</span>
            <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
          <RecordMetaGroup records={[{ label: "history", record: history }]} />
        </div>
      </section>
    </>
  );
}
