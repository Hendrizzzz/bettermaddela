"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { RecordLinks } from "@/components/RecordLinks";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import { inFilipino } from "@/lib/record-words";
import { shortDate } from "@/lib/service-copy";

/** A phone link that also works from abroad: a leading 0 becomes +63 in the link only. */
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, "").replace(/^0/, "+63")}`;

/** A line from a record, in the reader's language. English that has no Filipino yet is marked as English. */
export function Fact({ children }: { children: string }) {
  const { language } = useLanguage();
  const filipino = language === "fil" ? inFilipino(children) : null;
  if (filipino) return <>{filipino}</>;
  return language === "fil" ? <span lang="en">{children}</span> : <>{children}</>;
}

/** Where to go: the office first, so nobody has to look for it. */
export function Desk({ icon, title, children }: { icon: string; title: ReactNode; children: ReactNode }) {
  return (
    <div className="desk">
      <i className={`bi ${icon}`} aria-hidden="true" />
      <div>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

/** Things to bring or conditions to meet, one tick each. */
export function Ticks({ items }: { items: string[] }) {
  return (
    <ul className="ticks">
      {items.map((item) => <li key={item}><i className="bi bi-check-lg" aria-hidden="true" /><span><Fact>{item}</Fact></span></li>)}
    </ul>
  );
}

/** Dates to remember. One that has passed leaves by itself. */
export function DateStrip({ dates }: { dates: string[] }) {
  const { language } = useLanguage();
  return (
    <ul className="date-strip">
      {dates.map((date) => <Until key={date} date={date}><li>{shortDate(date, language)}</li></Until>)}
    </ul>
  );
}

export function More({ links }: { links: { href: string; title: string; note?: string; outside?: boolean }[] }) {
  return (
    <ul className="rows">
      {links.map(({ href, title, note, outside }) => {
        const inside = <><h3>{title} <i className={`bi ${outside ? "bi-arrow-up-right" : "bi-arrow-right"}`} aria-hidden="true" /></h3>{note && <p>{note}</p>}</>;
        return (
          <li className="row" key={href}>
            {outside ? <a className="who" href={href} target="_blank" rel="noreferrer">{inside}</a> : <Link className="who" href={href}>{inside}</Link>}
          </li>
        );
      })}
    </ul>
  );
}

export interface SourceRow { id: string; label: { en: string; fil: string }; checked: string; reviewBy: string }

export function Sources({ rows }: { rows: SourceRow[] }) {
  const { language } = useLanguage();
  return <RecordLinks records={rows.map((row) => ({ ...row, label: rows.length > 1 ? row.label[language] : undefined }))} />;
}
