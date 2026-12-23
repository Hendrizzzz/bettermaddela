"use client";

import Link from "next/link";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";

export interface RecordLinkItem {
  id: string;
  label?: string;
  checked?: string;
  reviewBy?: string;
}

const day = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

/**
 * Quiet provenance row. Takes ids only, so record data stays on the server.
 * Labels come in the language of the page around them; only our own words switch.
 */
export function RecordLinks({ records }: { records: RecordLinkItem[] }) {
  const { language, t } = useLanguage();
  // The record whose review date comes first speaks for the row.
  const due = records.filter((record) => record.reviewBy).sort((a, b) => a.reviewBy!.localeCompare(b.reviewBy!))[0];
  const checked = records.flatMap((record) => record.checked ?? []).sort()[0];
  const locale = language === "fil" ? "fil-PH" : "en-PH";
  const grouped = records.some((record) => record.label);
  return (
    <p className="record-meta">
      {grouped && <span lang={language}>{t("record-group-label")} </span>}
      {records.map(({ id, label }, index) => (
        <span key={id}>
          {index > 0 && ", "}
          <Link href={`/sources#record-${id}`} lang={label ? undefined : language}>{label ?? t("record-view-sources")}</Link>
        </span>
      ))}
      {due && (
        <Until date={due.reviewBy!} after={<strong className="record-due" lang={language}>{t("record-due")} {day(due.checked!, locale)}.</strong>}>{null}</Until>
      )}
      {checked && <span className="print-only" lang={language}>{t("record-checked")} {day(checked, locale)}</span>}
    </p>
  );
}
