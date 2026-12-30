"use client";

import Link from "next/link";
import { useId, type CSSProperties, type ReactNode } from "react";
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

/** Stagger for the reveal motion. */
export const step = (index: number) => ({ "--i": index }) as CSSProperties;

const Arrow = ({ out = false }: { out?: boolean }) => <i className={`bi ${out ? "bi-arrow-up-right" : "bi-arrow-right"}`} aria-hidden="true" />;

/** A quiet link to a map: directions, or a search that opens the right place. */
export function MapLink({ href, children }: { href: string; children: ReactNode }) {
  return <a className="text-link" href={href} target="_blank" rel="noreferrer">{children} <Arrow out /></a>;
}

/** One horizontal band of the page. `wash` gives it the grey ground the design uses between white bands. */
export function Band({ id, wash = false, label, children }: { id?: string; wash?: boolean; label?: string; children: ReactNode }) {
  return (
    <section className={`section svc-band${wash ? " section--wash" : ""}`} id={id} aria-label={label} data-r="">
      <div className="container">{children}</div>
    </section>
  );
}

/** A band heading with an optional line under it. */
export function Head({ title, sub, id }: { title: ReactNode; sub?: ReactNode; id?: string }) {
  return (
    <div className="svc-head">
      <h2 id={id}>{title}</h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}

/** A white card with a hairline edge. `kicker` is the small rust line above the title. */
export function Panel({ kicker, title, sub, id, index = 0, level = 2, children }: { kicker?: ReactNode; title?: ReactNode; sub?: ReactNode; id?: string; index?: number; level?: 2 | 3; children?: ReactNode }) {
  const Title = level === 2 ? "h2" : "h3";
  return (
    <div className="svc-panel rise" id={id} style={step(index)}>
      {kicker && <p className="svc-kicker">{kicker}</p>}
      {title && <Title>{title}</Title>}
      {sub && <p className="svc-sub">{sub}</p>}
      {children}
    </div>
  );
}

const Circle = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 8v5M12 16h.01" />
  </svg>
);

/** A hairline box for what is not confirmed, always with what to do instead. */
export function Alert({ children }: { children: ReactNode }) {
  return <div className="svc-alert"><Circle /><div>{children}</div></div>;
}

/** What is not known yet, and the one confirmed way to ask from home (or where to look instead). */
export function Missing({ children, email }: { children: string; email?: string }) {
  const { language } = useLanguage();
  const t = serviceCopy[language].view;
  return (
    <Alert>
      <p>
        {children}{" "}
        {email ? <><a href={`mailto:${email}`}>{t.askEmail}</a> ({email}).</> : <Link href="/contact">{t.whoToCall}</Link>}
      </p>
    </Alert>
  );
}

/** The town centre from space, as the design shows it beside the municipal hall. */
export function TownPicture() {
  const { language } = useLanguage();
  const t = serviceCopy[language].view;
  return (
    <figure className="svc-town">
      <img src="/assets/images/satellite/town.webp" alt={t.townAlt} width={1920} height={1080} loading="lazy" />
      <figcaption>{t.townCaption}</figcaption>
    </figure>
  );
}

/** The municipal hall: the picture, then the way there. */
export function TownHall({ spot, children }: { spot: Spot; children?: ReactNode }) {
  const { language } = useLanguage();
  const t = serviceCopy[language].place;
  return (
    <>
      <TownPicture />
      <div className="svc-actions">
        <a className="btn btn-primary" href={directionsTo(spot.lat, spot.lng)} target="_blank" rel="noreferrer">{t.directions} <Arrow /></a>
      </div>
      {children}
    </>
  );
}

/** A place we send people to: its street map, where it is, and the way there. */
export function Place({ spot, name, address, detail, children }: { spot: Spot; name: string; address: string; detail?: ReactNode; children?: ReactNode }) {
  const { language } = useLanguage();
  const t = serviceCopy[language].place;
  const href = directionsTo(spot.lat, spot.lng);
  return (
    <>
      {/* A tap on the picture works too. Keyboards get the button, so the way there is not listed twice. */}
      <a className="svc-place-map" href={href} target="_blank" rel="noreferrer" tabIndex={-1}>
        <img src={`/assets/images/streets/${spot.id}.webp`} alt={t.mapAlt(name)} width={900} height={540} loading="lazy" />
      </a>
      <div className="svc-place-words">
        <h3>{name}</h3>
        {detail}
        <p>{address}</p>
        {children}
        <a className="btn btn-secondary" href={href} target="_blank" rel="noreferrer">{t.directions} <Arrow out /></a>
      </div>
    </>
  );
}

export function MapCredit() {
  return <p className="fine svc-credit"><a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">© OpenStreetMap contributors</a></p>;
}

export interface BarangayChoice { name: string; slug: string }

/** Pick your barangay once and this browser remembers it. `hash` opens one part of the barangay page. */
export function BarangayPick({ barangays, hash, label, see }: { barangays: BarangayChoice[]; hash?: string; label?: string; see?: (name: string) => string }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language], t = copy.place;
  const id = useId();
  const { slug, choose } = useMyBarangay(barangays.map((entry) => entry.slug));
  const chosen = barangays.find((entry) => entry.slug === slug);
  return (
    <div className="svc-pick">
      <label htmlFor={id}>{label ?? t.mine}</label>
      <span className="field">
        <select id={id} value={slug} onChange={(event) => choose(event.target.value)}>
          <option value="">{t.choose}</option>
          {barangays.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </span>
      {chosen
        ? <Link className="btn btn-secondary" href={`/government/barangays/${chosen.slug}${hash ? `#${hash}` : ""}`}>{(see ?? t.see)(chosen.name)} <Arrow /></Link>
        : <Link className="text-link" href="/barangays">{copy.view.allBarangays} <Arrow /></Link>}
    </div>
  );
}

/** Things to bring or conditions to meet, one tick each. */
export function Ticks({ items, linkFor }: { items: string[]; linkFor?: (item: string) => string | undefined }) {
  return (
    <ul className="svc-ticks">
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
    <ul className="svc-dates">
      {dates.map((date) => <Until key={date} date={date}><li>{shortDate(date, language)}</li></Until>)}
    </ul>
  );
}

/** A file that puts the dates in the reader's own calendar. */
export function CalendarLink({ file, note }: { file: CalendarFileMeta; note?: string }) {
  const { language } = useLanguage();
  return (
    <div className="svc-calendar">
      <a className="btn btn-secondary" href={file.href} download={file.filename}><i className="bi bi-calendar-check" aria-hidden="true" /> {file.label[language]}</a>
      {note && <p className="fine">{note}</p>}
    </div>
  );
}

/** Links that lead on, one hairline row each. */
export function More({ links }: { links: { href: string; title: string; note?: string; outside?: boolean }[] }) {
  return (
    <ul className="svc-more">
      {links.map(({ href, title, note, outside }) => {
        const inside = <><span><b>{title}</b>{note && <span>{note}</span>}</span><Arrow out={outside} /></>;
        return <li key={href}>{outside ? <a href={href} target="_blank" rel="noreferrer">{inside}</a> : <Link href={href}>{inside}</Link>}</li>;
      })}
    </ul>
  );
}

/** Quiet CSV/JSON download links. */
export function DownloadFiles({ csvUrl, jsonUrl, label }: { csvUrl: string; jsonUrl: string; label: string }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language];
  return (
    <div className="data-links svc-files">
      <p>
        <span>{copy.download(label)}</span>
        {/* Plain links, so no slash is added after the file name. */}
        <a href={csvUrl} download>CSV<span className="sr-only">, {label}</span></a>
        <a href={jsonUrl} download>JSON<span className="sr-only">, {label}</span></a>
      </p>
      <p><Link href="/sources#download">{copy.allDownloads}</Link></p>
    </div>
  );
}

export interface SourceRow { id: string; label: { en: string; fil: string }; checked: string; reviewBy: string }

export function Sources({ rows }: { rows: SourceRow[] }) {
  const { language } = useLanguage();
  return <RecordLinks records={rows.map((row) => ({ ...row, label: rows.length > 1 ? row.label[language] : undefined }))} />;
}
