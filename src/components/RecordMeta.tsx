import { RecordLinks } from "@/components/RecordLinks";
import type { CivicRecord } from "@/data/civic";

/** What a sources row needs to notice that a review is overdue. */
export const reviewDates = ({ lastVerified, nextReviewOn }: CivicRecord) => ({ checked: lastVerified, reviewBy: nextReviewOn });

export function RecordMeta({ record }: { record: CivicRecord }) {
  return <RecordLinks records={[{ id: record.id, ...reviewDates(record) }]} />;
}

export function RecordMetaGroup({ records }: { records: { label: string; record: CivicRecord }[] }) {
  return <RecordLinks records={records.map(({ label, record }) => ({ label, id: record.id, ...reviewDates(record) }))} />;
}
