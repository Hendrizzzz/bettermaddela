import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { records } from "@/data/civic";
import { TIMELINE_COPY } from "@/lib/legal-timeline";

export const metadata: Metadata = {
  title: "Ordinances",
  description: "National laws that shaped Maddela, and what we still need to publish local ordinances.",
};

const laws = records
  .filter((record) => record.type === "legal-instrument")
  .map((record) => {
    const data = record.data as { date?: string; approved?: string };
    const date = data.date ?? data.approved ?? record.effectiveFrom ?? "";
    return { id: record.id, name: record.label, year: date.slice(0, 4), copy: TIMELINE_COPY[record.id] };
  })
  .sort((a, b) => a.year.localeCompare(b.year));

export default function LegislativePage() {
  return (
    <>
      <PageHeader
        title="Ordinances"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Ordinances" }]}
      />

      <section className="section section--lead">
        <div className="container">
          <div className="note">
            <h2>No local ordinances published yet</h2>
            <p>
              We have not found a complete official copy of any Maddela ordinance or resolution. <Link href="/contact">Ask the municipal office</Link> for a copy.
            </p>
          </div>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <h2>National laws about Maddela</h2>
            <Link className="text-link" href="/legal-history">
              Read the full story <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
          <ul className="rows">
            {laws.map((law) => (
              <li className="row" key={law.id}>
                <Link className="news-row" href={`/sources#record-${law.id}`}>
                  <span className="law-year">{law.year}</span>
                  <div>
                    <h3>{law.copy?.label ?? law.name}</h3>
                    <p>{law.copy?.sentence}</p>
                    <p className="fine">{law.name}</p>
                  </div>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
