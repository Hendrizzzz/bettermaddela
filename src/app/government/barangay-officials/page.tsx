import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { officeNumber } from "@/components/government/BarangayPeople";
import { OfficialsDirectory, type DirectoryEntry, type DirectoryGroup } from "@/components/government/OfficialsDirectory";
import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";

interface OfficialEntry {
  barangay: string;
  position: string;
  termOrdinal: string | null;
  name: string;
  email: string | null;
  telephone: string | null;
}

const barangayRecord = getRecord<{ barangays: { name: string }[] }>("barangay-dataset-2026q2");
const officialsRecord = getRecord<{ officials: OfficialEntry[] }>("maddela-barangay-officials-2026-dilg-bops");
const { officials } = officialsRecord.data;

const POSITION_META: Record<string, { bucket: DirectoryEntry["bucket"]; order: number }> = {
  "Punong Barangay": { bucket: "pb", order: 0 },
  "Sangguniang Barangay Member": { bucket: "sb", order: 1 },
  "SK Chairperson": { bucket: "sk", order: 2 },
  "SK Member": { bucket: "sk", order: 3 },
  "Barangay Secretary": { bucket: "officer", order: 4 },
  "Barangay Treasurer": { bucket: "officer", order: 5 },
  "SK Secretary": { bucket: "officer", order: 6 },
  "SK Treasurer": { bucket: "officer", order: 7 },
};

// Groups run A to Z; any position outside the known map still renders (as an appointed
// officer) so the directory can never silently drop a listed person.
const groups: DirectoryGroup[] = [...barangayRecord.data.barangays].sort((a, b) => a.name.localeCompare(b.name)).flatMap((barangay) => {
  const entries = officials.filter((official) => official.barangay === barangay.name);
  if (entries.length === 0) return [];
  return [{
    barangay: barangay.name,
    slug: slugify(barangay.name),
    officeLine: officeNumber(entries),
    entries: entries
      .map((entry) => ({ ...entry, ...(POSITION_META[entry.position] ?? { bucket: "officer" as const, order: 8 }) }))
      .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
      .map(({ name, position, bucket, termOrdinal, email, telephone }) => ({ name, position, bucket, termOrdinal, email, telephone })),
  }];
});

// People, not rows: DILG lists one man in two seats.
const people = new Set(officials.map(({ name, barangay }) => `${name}, ${barangay}`)).size;
const count = (...positions: string[]) => officials.filter((official) => positions.includes(official.position)).length;
const captains = officials.filter((official) => official.position === "Punong Barangay");
const terms = ["1st", "2nd", "3rd"].map((term) => ({ term, count: captains.filter((official) => official.termOrdinal === term).length }));
// The town centre opens first; any other barangay is one click away.
const initial = groups.find((group) => group.slug === "poblacion-norte")?.slug ?? groups[0].slug;
const checked = new Date(`${officialsRecord.lastVerified}T00:00:00+08:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });

export const metadata: Metadata = {
  title: "Barangay officials directory",
  description: "Search every Maddela barangay official listed by DILG, by name, barangay or position.",
};

export default function BarangayOfficialsPage() {
  const format = (value: number) => value.toLocaleString("en-PH");
  return (
    <>
      <PageHeader
        title="Barangay officials"
        description="Elected in October 2023. The next barangay election is on November 13, 2028."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Government", href: "/government" }, { label: "Barangay officials" }]}
        kpis={[
          { value: <span data-count={people}>{format(people)}</span>, label: `Officials in ${groups.length} barangays, ${checked}` },
          { value: count("Punong Barangay"), label: "Punong Barangay (barangay captain)" },
          { value: count("Sangguniang Barangay Member"), label: "Sangguniang Barangay members" },
          { value: count("SK Chairperson", "SK Member"), label: "SK Chairpersons and members" },
        ]}
      />

      <section className="section" data-r="">
        <div className="container">
          <OfficialsDirectory groups={groups} totalCount={people} initial={initial} />
          <Checked records={[officialsRecord]} />
        </div>
      </section>

      <section className="section section--wash" data-r="">
        <div className="container gov-grid2">
          <div className="gov-panel">
            <h2 className="rise">Punong Barangay by term</h2>
            <p className="gov-sub">How many of the {captains.length} are in their first, second or third term.</p>
            <ol className="gov-bars gov-terms">
              {terms.map(({ term, count: n }, index) => (
                <li key={term} className="is-won">
                  <span className="gov-bar-name">{term} term</span>
                  <span className="gov-bar-track" aria-hidden="true"><i className="grow-x" style={{ "--i": index, width: `${((n / captains.length) * 100).toFixed(1)}%` } as CSSProperties} /></span>
                  <span className="gov-bar-num">{n}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="gov-panel">
            <h2 className="rise">Is a name wrong or out of date?</h2>
            <p className="gov-sub">We copy names exactly as DILG lists them. Send the correct name and a source, and we check it before changing anything.</p>
            <p className="gov-actions">
              <Link className="btn btn-primary" href="/faq#wrong">Report a correction <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
              <Link className="btn btn-secondary" href="/privacy">Ask to remove your name</Link>
            </p>
          </div>
        </div>
      </section>

      <NextSteps
        items={[
          { href: "/government", title: "Municipal officials", text: "Municipal Mayor, Municipal Vice Mayor and the Sangguniang Bayan" },
          { href: "/barangays", title: `All ${groups.length} barangays`, text: "Map and population" },
          { href: `/sources#record-${officialsRecord.id}`, title: "Where the list comes from", text: "The DILG source, and how we copied it" },
        ]}
      />

      <PageSources records={[{ label: "DILG list of barangay officials", record: officialsRecord }]}>
        <p>Names as printed in the DILG Barangay Officials Profiling System, {checked}. Phone numbers and email addresses are shown only where the system lists them. Seats missing from the source are left out, not shown as vacant.</p>
        <p>Secretaries and treasurers are appointed, not elected. A 2026 law moved the next barangay election to November 13, 2028. Terms are counted in a row, as DILG lists them.</p>
      </PageSources>
    </>
  );
}
