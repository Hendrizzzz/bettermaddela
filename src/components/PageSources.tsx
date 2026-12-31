import type { ReactNode } from "react";
import { CheckedDates } from "@/components/Checked";
import { SourceNotes } from "@/components/SourceNotes";
import type { CivicRecord } from "@/data/civic";
import { getDatasetSummary, type DataExportId } from "@/lib/data-exports";

/** Server only: the overdue warning for facts nearby, with only the two dates it needs. */
export function Checked({ records }: { records: CivicRecord[] }) {
  return <CheckedDates dates={records.map(({ lastVerified, nextReviewOn }) => ({ lastVerified, nextReviewOn }))} />;
}

/** Server only: the closed "Sources and notes" at the foot of a page, with its records, notes and files. */
export function PageSources({ records, files = [], children }: {
  records: { label: string; record: CivicRecord }[];
  files?: { id: DataExportId; label: string }[];
  children?: ReactNode;
}) {
  const seen = new Set<string>();
  return (
    <SourceNotes
      records={records.filter(({ record }) => !seen.has(record.id) && seen.add(record.id)).map(({ label, record }) => ({ id: record.id, label }))}
      files={files.map(({ id, label }) => { const { csvUrl, jsonUrl } = getDatasetSummary(id); return { csvUrl, jsonUrl, label }; })}
    >
      {children}
    </SourceNotes>
  );
}
