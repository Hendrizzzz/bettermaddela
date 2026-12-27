import type { Metadata } from "next";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMeta } from "@/components/RecordMeta";
import { officeNumber } from "@/components/government/BarangayPeople";
import {
  OfficialsDirectory,
  type DirectoryEntry,
  type DirectoryGroup,
} from "@/components/government/OfficialsDirectory";
import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";
import {
  BarangayMapSprite,
  BarangayMiniMap,
} from "@/components/government/BarangayMapSprite";

interface BarangayEntry {
  name: string;
  psgcCode: string;
  correspondenceCode: string;
  classification: "Urban" | "Rural";
  population: number;
}

interface BarangayDataset {
  barangayCount: number;
  barangays: BarangayEntry[];
}

interface OfficialEntry {
  barangay: string;
  position: string;
  termOrdinal: string | null;
  name: string;
  email: string | null;
  telephone: string | null;
}

interface OfficialsDataset {
  listingBasis: string;
  termBasis: string;
  officials: OfficialEntry[];
  limitations: string;
}

const barangayRecord = getRecord<BarangayDataset>("barangay-dataset-2026q2");
const officialsRecord = getRecord<OfficialsDataset>("maddela-barangay-officials-2026-dilg-bops");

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

// Groups run A to Z; any position outside
// the known map still renders (bucketed as an appointed officer) so the
// directory can never silently drop a listed person.
const directoryGroups: DirectoryGroup[] = [...barangayRecord.data.barangays].sort((a, b) => a.name.localeCompare(b.name)).flatMap((barangay) => {
  const entries = officialsRecord.data.officials.filter(
    (official) => official.barangay === barangay.name,
  );
  if (entries.length === 0) return [];
  const officeLine = officeNumber(entries);
  const directoryEntries: DirectoryEntry[] = entries
    .map((entry) => ({
      ...entry,
      ...(POSITION_META[entry.position] ?? { bucket: "officer" as const, order: 8 }),
    }))
    .sort((a, b) => a.order - b.order || a.name.localeCompare(b.name))
    .map(({ name, position, bucket, termOrdinal, email, telephone }) => ({
      name,
      position,
      bucket,
      termOrdinal,
      email,
      telephone,
    }));
  return [
    {
      barangay: barangay.name,
      slug: slugify(barangay.name),
      entries: directoryEntries,
      officeLine,
    },
  ];
});

// People, not rows: DILG lists one man in two seats.
const officialCount = new Set(officialsRecord.data.officials.map(({ name, barangay }) => `${name}, ${barangay}`)).size;

// Joined on PSGC: the boundary dataset spells some names differently.
const miniMapsBySlug: Record<string, ReactNode> = Object.fromEntries(
  barangayRecord.data.barangays.map((barangay) => [
    slugify(barangay.name),
    <BarangayMiniMap key={barangay.psgcCode} psgc={barangay.psgcCode} />,
  ]),
);

export const metadata: Metadata = {
  title: "Barangay officials directory",
  description:
    "Search every Maddela barangay official listed by DILG, by name, barangay or position.",
};

export default function BarangayOfficialsPage() {
  return (
    <>
      <PageHeader
        title="Barangay officials"
        description="Elected in October 2023. Secretaries and treasurers are appointed. A 2026 law moved the next barangay election to November 13, 2028."
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: "Government", href: "/government" },
          { label: "Barangay officials" },
        ]}
      />
      <section className="section section--lead">
        <div className="container">
          <BarangayMapSprite />
          <OfficialsDirectory
            groups={directoryGroups}
            totalCount={officialCount}
            barangayCount={directoryGroups.length}
            maps={miniMapsBySlug}
          />
          <p className="record-meta">
            Names are as listed in the DILG Barangay Officials Profiling System (Region 2 masterlist,
            December 2026). Some phone numbers are shared by several officials, others are listed for one official only. Seats missing from the source are left out, not shown as vacant.
          </p>
          <RecordMeta record={officialsRecord} />
        </div>
      </section>
    </>
  );
}
