"use client";

import Link from "next/link";
import { useLanguage } from "@/contexts/LanguageContext";

export interface RecordLinkItem {
  id: string;
  label?: string;
}

/** Quiet provenance row. Takes ids only, so record data stays on the server. */
export function RecordLinks({ records }: { records: RecordLinkItem[] }) {
  const { t } = useLanguage();
  const grouped = records.some((record) => record.label);
  return (
    <p className="record-meta">
      {grouped && `${t("record-group-label")} `}
      {records.map(({ id, label }, index) => (
        <span key={id}>
          {index > 0 && ", "}
          <Link href={`/sources#record-${id}`}>{label ?? t("record-view-sources")}</Link>
        </span>
      ))}
    </p>
  );
}
