"use client";

import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";

const day = (value: string, locale: string) =>
  new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

/** What this needs from a record, so the rest of it stays on the server. */
export interface CheckedRecord { lastVerified: string; nextReviewOn: string }

/**
 * Stands beside facts that can change. It says nothing while they are inside their review date,
 * and warns the reader once that date has passed. Paper always gets the date we last checked.
 */
export function CheckedDates({ dates }: { dates: CheckedRecord[] }) {
  const { language, t } = useLanguage();
  const locale = language === "fil" ? "fil-PH" : "en-PH";
  // The record whose review date comes first speaks for them all.
  const due = [...dates].sort((a, b) => a.nextReviewOn.localeCompare(b.nextReviewOn))[0];
  const oldest = dates.map(({ lastVerified }) => lastVerified).sort()[0];
  if (!due) return null;
  return (
    <>
      <Until date={due.nextReviewOn} after={<p className="record-due" lang={language}>{t("record-due")} {day(due.lastVerified, locale)}.</p>}>{null}</Until>
      <p className="checked print-only" lang={language}>{t("record-checked")} {day(oldest, locale)}</p>
    </>
  );
}
