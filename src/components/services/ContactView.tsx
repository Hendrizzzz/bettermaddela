"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Fold, Folds } from "@/components/layout/Folds";
import { NextSteps } from "@/components/layout/NextSteps";
import { Band, directionsTo, Fact, Head, MapLink, Notes, Sources, step, telHref, TownPicture, type SourceRow, type Spot } from "@/components/services/Parts";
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
    <span className="svc-entry-line">
      {lead && language === "fil" ? <>{lineWords[lead]} <Linked text={capital.slice(lead.length + 1)} /></> : <Linked text={capital} />}
    </span>
  );
}

/** One group of offices, closed until it is wanted. */
function Directory({ id, title, note, group, mapLinks = {}, pageLinks = {}, children }: { id: string; title: string; note: string; group: Group; mapLinks?: Record<string, string>; pageLinks?: Record<string, { href: string; label: string }>; children?: ReactNode }) {
  const { language } = useLanguage();
  return (
    <Fold id={id} title={title} note={note}>
      <dl>
        {group.entries.map((entry) => (
          <div className="svc-entry" id={slugify(entry.office)} key={entry.office}>
            <dt><Fact>{entry.office}</Fact></dt>
            <dd>
              {entry.details.split("; ").map((line) => <Line key={line} text={line} />)}
              {entry.address && <span className="svc-entry-line">{entry.address}</span>}
              {mapLinks[entry.office] && <MapLink href={mapLinks[entry.office]}>{serviceCopy[language].place.map}</MapLink>}
              {pageLinks[entry.office] && <Link className="text-link" href={pageLinks[entry.office].href}>{pageLinks[entry.office].label} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
            </dd>
          </div>
        ))}
      </dl>
      {children}
      <Sources rows={group.sources} />
    </Fold>
  );
}

/** The municipal office as one card: address, email and a phone line we say plainly is not published. */
export interface Mayor { office: string; email: string; where: string; spot: Spot; sources: SourceRow[] }

export function ContactView({ emergency, mayor, power, provincial, national, mapLinks, dswd, links }: {
  emergency: SourceRow[]; mayor: Mayor; power: Group; provincial: Group; national: Group; mapLinks: Record<string, string>; dswd: string; links: { psa: string; zip: string };
}) {
  const { language } = useLanguage();
  const t = contactCopy[language], copy = serviceCopy[language], c = copy.contact, n = copy.view.next;
  return (
    <div lang={language} className="svc-page">
      <PageHeader title={t.title} breadcrumbs={[{ label: copy.home, href: "/" }, { label: t.crumb }]} />

      <Band label={t.emergency}>
        <h2 className="sr-only">{t.emergency}</h2>
        <div className="svc-hot">
          <a className="rise" href="tel:911"><span>{t.nineTitle}</span><b>911</b><em>{t.nine}</em></a>
          <a className="rise" style={step(1)} href="tel:143"><span>{t.cross}</span><b>143</b><em>{t.crossNote}</em></a>
        </div>
        <p className="svc-line">{t.free}</p>
        <Sources rows={emergency} />
      </Band>

      <Band id="municipal" wash>
        <div className="svc-two svc-two--stretch">
          <div className="svc-panel rise" id={slugify(mayor.office)}>
            <h2>{c.mayor}</h2>
            <dl className="svc-dl">
              <dt>{c.address}</dt><dd>{c.hallAt(mayor.where)}</dd>
              <dt>{c.email}</dt><dd><a href={`mailto:${mayor.email}`}>{mayor.email}</a></dd>
              <dt>{c.phone}</dt><dd>{c.notYet} <a href={`mailto:${mayor.email}`}>{c.emailInstead}</a></dd>
            </dl>
            <div className="svc-actions">
              <a className="btn btn-primary" href={directionsTo(mayor.spot.lat, mayor.spot.lng)} target="_blank" rel="noreferrer">{copy.place.directions} <i className="bi bi-arrow-right" aria-hidden="true" /></a>
            </div>
            <Sources rows={mayor.sources} />
          </div>
          <div className="rise svc-town-side" style={step(1)}><TownPicture /></div>
        </div>
      </Band>

      <Band>
        <Head title={t.offices} />
        <Folds>
          <Directory id="power" title={t.power} note={t.powerNote} group={power} />
          <Directory id="province" title={t.province} note={t.provinceFor} group={provincial} mapLinks={mapLinks} />
          <Directory id="national" title={t.national} note={t.nationalFor} group={national} pageLinks={{ [dswd]: { href: "/services/social-services#cash", label: t.cashBring } }}>
            <Link className="text-link" href="/services/social-services#insurance">{copy.social.insurance} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </Directory>
        </Folds>
      </Band>

      <Band id="corrections" wash>
        <div className="svc-correct">
          <h2>{t.mistake}</h2>
          <p className="svc-sub">{t.mistakeNote}</p>
          <div className="svc-actions">
            <Link className="btn btn-primary" href="/faq#wrong">{t.report} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            <Link className="btn btn-secondary" href="/privacy#named">{t.aboutYou}</Link>
          </div>
        </div>
      </Band>

      <NextSteps
        title={copy.view.nextTitle}
        items={[
          { href: "/services", title: n.all[0], text: n.all[1] },
          { href: "/barangays", title: n.barangay[0], text: n.barangay[1] },
          { href: "/sources", title: n.sources[0], text: n.sources[1] },
        ]}
      />
      <Notes rows={[...emergency, ...mayor.sources, ...power.sources, ...provincial.sources, ...national.sources]}>
        <p>{t.deaf}</p>
        <p>{t.local}</p>
        <p>{t.townNote}</p>
        <p>{t.province}: {t.provinceNote(longDate(provincial.retrievedOn, language))} {t.national}: {t.nationalNote(longDate(national.retrievedOn, language))}</p>
        <p>
          {t.check} <a href={links.psa} target="_blank" rel="noopener noreferrer">{t.psa}</a>, <a href={links.zip} target="_blank" rel="noopener noreferrer">{t.zip}</a>, <Link href="/sources">{t.sources}</Link>
        </p>
      </Notes>
    </div>
  );
}
