"use client";

import Link from "next/link";
import { useId, type ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Fact, MapLink, Sources, telHref, type SourceRow } from "@/components/services/Parts";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactCopy, lineWords } from "@/lib/contact-copy";
import { longDate, serviceCopy } from "@/lib/service-copy";
import { slugify } from "@/lib/slugify";

export interface Entry { office: string; details: string; address?: string }
export interface Group { entries: Entry[]; retrievedOn: string; sources: SourceRow[] }

const LINKABLE = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|\+63[\s-]?\d{3}[\s-]\d{3}[\s-]\d{4}|\(\+63 \d\) \d{4}-\d{4}|\(\+63 \d{3}\) \d{3}-\d{4}|\(0\d{2}\)\s?\d{3}-\d{4}|\b0\d{3}\s\d{3}\s\d{4}\b)/g;

/** Turns the emails and full phone numbers in a printed line into links. */
function Linked({ text }: { text: string }) {
  return <>{text.split(LINKABLE).map((part, index) => (index % 2 === 0 ? part : <a key={index} href={part.includes("@") ? `mailto:${part}` : telHref(part)}>{part}</a>))}</>;
}

function Line({ text }: { text: string }) {
  const { language } = useLanguage();
  const capital = text.replace(/^[a-z]+(?=[ /])/, (word) => word.charAt(0).toUpperCase() + word.slice(1));
  const lead = Object.keys(lineWords).find((word) => capital.startsWith(`${word} `));
  return (
    <span className="entry-line">
      {lead && language === "fil" ? <>{lineWords[lead]} <Linked text={capital.slice(lead.length + 1)} /></> : <Linked text={capital} />}
    </span>
  );
}

function Directory({ id, title, note, group, mapLinks = {}, pageLinks = {}, children }: { id?: string; title: string; note: string; group: Group; mapLinks?: Record<string, string>; pageLinks?: Record<string, { href: string; label: string }>; children?: ReactNode }) {
  const heading = useId();
  const { language } = useLanguage();
  return (
    <section className="directory" id={id} aria-labelledby={heading}>
      <div className="directory-intro">
        <h2 id={heading}>{title}</h2>
        <p className="fine">{note}</p>
        <Sources rows={group.sources} />
      </div>
      <div>
        <dl>
          {group.entries.map((entry) => (
            <div className="entry" id={slugify(entry.office)} key={entry.office}>
              <dt><Fact>{entry.office}</Fact></dt>
              <dd>
                {entry.details.split("; ").map((line) => <Line key={line} text={line} />)}
                {entry.address && <span className="entry-line">{entry.address}</span>}
                {mapLinks[entry.office] && <MapLink href={mapLinks[entry.office]}>{serviceCopy[language].place.map}</MapLink>}
                {pageLinks[entry.office] && <Link className="text-link" href={pageLinks[entry.office].href}>{pageLinks[entry.office].label} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
              </dd>
            </div>
          ))}
        </dl>
        {children}
      </div>
    </section>
  );
}

export function ContactView({ emergency, municipal, power, provincial, national, map, mapLinks, dswd, links }: {
  emergency: SourceRow[]; municipal: Group; power: Group; provincial: Group; national: Group; map: ReactNode; mapLinks: Record<string, string>; dswd: string; links: { psa: string; zip: string };
}) {
  const { language } = useLanguage();
  const t = contactCopy[language];
  return (
    <div lang={language}>
      <PageHeader title={t.title} breadcrumbs={[{ label: serviceCopy[language].home, href: "/" }, { label: t.crumb }]} />

      <section className="section section--lead" aria-labelledby="emergency-heading">
        <div className="container">
          <h2 className="sr-only" id="emergency-heading">{t.emergency}</h2>
          <div className="sos">
            <a href="tel:911"><span>{t.nine}</span><strong>911</strong></a>
            <a href="tel:143"><span>{t.cross}</span><strong>143</strong></a>
          </div>
          <div className="note">
            <h3>{t.free}</h3>
            <p>{t.deaf}</p>
          </div>
          <p className="fine">{t.local}</p>
          <Sources rows={emergency} />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <Directory id="municipal" title={t.town} note={t.townNote} group={municipal}>{map}</Directory>
          <Directory id="power" title={t.power} note={t.powerNote} group={power} />
          <Directory id="province" title={t.province} note={t.provinceNote(longDate(provincial.retrievedOn, language))} group={provincial} mapLinks={mapLinks} />
          <Directory title={t.national} note={t.nationalNote(longDate(national.retrievedOn, language))} group={national} pageLinks={{ [dswd]: { href: "/services/social-services#cash", label: t.cashBring } }}>
            <Link className="text-link" href="/services/social-services#insurance">{serviceCopy[language].social.insurance} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </Directory>
        </div>
      </section>

      <section className="section section--wash" id="corrections">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{t.mistake}</h2>
              <p>{t.mistakeNote}</p>
            </div>
            <Link className="btn btn-primary" href="/faq#wrong">
              {t.report} <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
          <p className="fine">
            {t.check} <a href={links.psa} target="_blank" rel="noopener noreferrer">{t.psa}</a>, <a href={links.zip} target="_blank" rel="noopener noreferrer">{t.zip}</a>, <Link href="/sources">{t.sources}</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
