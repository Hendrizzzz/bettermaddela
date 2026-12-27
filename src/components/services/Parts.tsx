"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import { RecordLinks } from "@/components/RecordLinks";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CalendarFileMeta } from "@/lib/calendar-ics";
import { useMyBarangay } from "@/lib/my-barangay";
import { inFilipino } from "@/lib/record-words";
import { serviceCopy, shortDate } from "@/lib/service-copy";

/** A phone link that also works from abroad: a leading 0 becomes +63 in the link only. */
export const telHref = (number: string) => `tel:${number.replace(/[^\d+]/g, "").replace(/^0/, "+63")}`;

/** A line from a record, in the reader's language. English that has no Filipino yet is marked as English. */
export function Fact({ children }: { children: string }) {
  const { language } = useLanguage();
  const filipino = language === "fil" ? inFilipino(children) : null;
  if (filipino) return <>{filipino}</>;
  return language === "fil" ? <span lang="en">{children}</span> : <>{children}</>;
}

/** A point we have checked, with a street map of it in /assets/images/streets. */
export interface Spot { id: string; lat: number; lng: number }

/** The visitor's own map app finds where they are, so this site never asks. */
export const directionsTo = (lat: number, lng: number) => `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;

const Out = () => <i className="bi bi-arrow-up-right" aria-hidden="true" />;

/** A quiet link to a map: directions, or a search that opens the right place. */
export function MapLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="text-link" href={href} target="_blank" rel="noreferrer">{children} <Out /></a>;
}

/** A place we send people to: its street map, where it is, and the way there. */
export function Place({ spot, name, address, detail, children }: { spot: Spot; name: string; address: string; detail?: ReactNode; children?: ReactNode }) {
  const { language } = useLanguage();
  const t = serviceCopy[language].place;
  const href = directionsTo(spot.lat, spot.lng);
  return (
    <>
      {/* A tap on the picture works too. Keyboards get the button, so the way there is not listed twice. */}
      <a className="place-map" href={href} target="_blank" rel="noreferrer" tabIndex={-1}>
        <img src={`/assets/images/streets/${spot.id}.webp`} alt={t.mapAlt(name)} width={900} height={540} loading="lazy" />
      </a>
      <div className="place-words">
        <h3>{name}</h3>
        {detail}
        <p>{address}</p>
        {children}
        <a className="btn btn-secondary" href={href} target="_blank" rel="noreferrer">{t.directions} <Out /></a>
      </div>
    </>
  );
}

export function MapCredit() {
  return <p className="fine map-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></p>;
}

export function TownHall({ spot }: { spot: Spot }) {
  const { language } = useLanguage();
  const t = serviceCopy[language].place;
  return (
    <div className="place-block">
      <div className="place"><Place spot={spot} name={t.hallName} address="Poblacion Norte, Maddela" /></div>
      <MapCredit />
    </div>
  );
}

export interface BarangayChoice { name: string; slug: string }

/** Pick your barangay once and this browser remembers it. */
export function BarangayPick({ barangays }: { barangays: BarangayChoice[] }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language], t = copy.place;
  const id = useId();
  const { slug, choose } = useMyBarangay(barangays.map((entry) => entry.slug));
  const chosen = barangays.find((entry) => entry.slug === slug);
  return (
    <div className="pick">
      <label htmlFor={id}>{t.mine}</label>
      <span className="field">
        <select id={id} value={slug} onChange={(event) => choose(event.target.value)}>
          <option value="">{t.choose}</option>
          {barangays.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </span>
      {chosen && <Link className="btn btn-secondary" href={`/government/barangays/${chosen.slug}`}>{t.see(chosen.name)} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
      <noscript><p><a href="/government/barangay-officials/">{copy.officials}</a></p></noscript>
    </div>
  );
}

/** Where to go: the office first, so nobody has to look for it. */
export function Desk({ icon, title, children }: { icon: string; title: ReactNode; children?: ReactNode }) {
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
export function Ticks({ items, linkFor }: { items: string[]; linkFor?: (item: string) => string | undefined }) {
  return (
    <ul className="ticks">
      {items.map((item) => {
        const href = linkFor?.(item);
        return <li key={item}><i className="bi bi-check-lg" aria-hidden="true" /><span>{href ? <Link href={href}><Fact>{item}</Fact></Link> : <Fact>{item}</Fact>}</span></li>;
      })}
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

/** A file that puts the dates in the reader's own calendar. */
export function CalendarLink({ file, note }: { file: CalendarFileMeta; note?: string }) {
  const { language } = useLanguage();
  return (
    <div className="calendar-add">
      <a className="text-link" href={file.href} download={file.filename}><i className="bi bi-calendar-check" aria-hidden="true" /> {file.label[language]}</a>
      {note && <p className="fine">{note}</p>}
    </div>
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
