import { RecordLinks } from "@/components/RecordLinks";
import type { CivicRecord } from "@/data/civic";

export function RecordMeta({ record }: { record: CivicRecord }) {
  return <RecordLinks records={[{ id: record.id }]} />;
}

export function RecordMetaGroup({ records }: { records: { label: string; record: CivicRecord }[] }) {
  return <RecordLinks records={records.map(({ label, record }) => ({ label, id: record.id }))} />;
}
