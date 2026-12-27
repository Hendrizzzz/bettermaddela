"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { BarangayPick, CalendarLink, directionsTo, Fact, MapLink, Sources, type BarangayChoice, type SourceRow, type Spot } from "@/components/services/Parts";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import { serviceCategories } from "@/lib/service-categories";
import type { CalendarFileMeta } from "@/lib/calendar-ics";
import { longDate, serviceCopy } from "@/lib/service-copy";
import type { Task } from "@/lib/service-data";

export interface Voting { until: string; hours: string; email: string; closedFrom: string; closedThrough: string; unsureDay: string; unsureHearing: string; countsFrom: string; dayBefore: string; calendar: CalendarFileMeta; sources: SourceRow[] }

function Hall({ icon, name, where, tasks }: { icon: string; name: string; where: ReactNode; tasks: { key: string; task: ReactNode; office?: ReactNode; href?: string }[] }) {
  return (
    <li>
      <i className={`bi ${icon}`} aria-hidden="true" />
      <h3>{name}</h3>
      <div className="hall-where">{where}</div>
      <ul>
        {tasks.map(({ key, task, office, href }) => (
          <li key={key}>
            {href ? <Link href={href}>{task}</Link> : task}
            {office && <span>{office}</span>}
          </li>
        ))}
      </ul>
    </li>
  );
}

const fromRecord = ({ task, office, href }: Task) => ({ key: task, task: <Fact>{task}</Fact>, office: office && <Fact>{office}</Fact>, href });

/** /services: pick a task, find which door to knock on, or register to vote. */
export function ServicesView({ townHall, barangays, barangay, municipal, sources, voting }: { townHall: Spot; barangays: BarangayChoice[]; barangay: Task[]; municipal: Task[]; sources: SourceRow[]; voting: Voting }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language], t = copy.directory;
  const other = ([task, office]: string[], href: string) => ({ key: href, task, office, href });
  return (
    <div lang={language}>
      <PageHeader title={t.title} breadcrumbs={[{ label: copy.home, href: "/" }, { label: copy.services }]} />
      <section className="section section--lead">
        <div className="container">
          <h2 className="sr-only">{copy.services}</h2>
          <div className="tiles tiles--big">
            {Object.entries(serviceCategories).map(([slug, category]) => (
              <Link href={`/services/${slug}`} className="tile" key={slug}>
                <i className={category.icon} aria-hidden="true" />
                <h3>{category.title[language]}</h3>
              </Link>
            ))}
          </div>
          <p className="note">{t.note}</p>
        </div>
      </section>
      <section className="section section--wash">
        <div className="container">
          <div className="section-head"><h2>{t.which}</h2></div>
          <ul className="halls">
            <Hall icon="bi-house-door" name={t.barangayHall} where={<BarangayPick barangays={barangays} />} tasks={barangay.map(fromRecord)} />
            <Hall icon="bi-building" name={t.townHall} where={<><p>{t.inTown}</p><MapLink href={directionsTo(townHall.lat, townHall.lng)}>{copy.place.directions}</MapLink></>} tasks={municipal.map(fromRecord)} />
            <Hall
              icon="bi-signpost-split"
              name={t.elsewhere}
              where={<p>{t.elsewhereFor}</p>}
              tasks={[other(t.vote, "#vote"), other(t.cash, "/services/social-services#cash"), other(t.insurance, "/services/social-services#insurance"), other(t.id, "/services/certificates#national-id"), other(t.doctor, "/services/health")]}
            />
          </ul>
          <p className="fine">{t.law}</p>
          <Sources rows={sources} />
        </div>
      </section>
      <section className="section" id="vote">
        <div className="container deadline">
          <i className="bi bi-calendar-check" aria-hidden="true" />
          <div>
            <Until date={voting.until} after={<h2>{t.ended(longDate(voting.until, language))}</h2>}>
              <h2>{t.register} <span className="text-coral">{longDate(voting.until, language)}</span></h2>
              <Until date={voting.dayBefore} after={<p>{t.registerGo} <Fact>{voting.hours}</Fact></p>}>
                <p><strong>
                  <Until date={voting.unsureDay} after={t.closed(longDate(voting.closedThrough, language), longDate(voting.countsFrom, language))}>
                    {t.unsure(longDate(voting.closedFrom, language), longDate(voting.closedThrough, language), longDate(voting.unsureDay, language), longDate(voting.unsureHearing, language))}
                  </Until>
                </strong></p>
                <p>{t.registerGo} <Fact>{voting.hours}</Fact></p>
              </Until>
              <CalendarLink file={voting.calendar} />
            </Until>
            <p>{t.questions} <a href={`mailto:${voting.email}`}>{voting.email}</a></p>
            <Sources rows={voting.sources} />
          </div>
        </div>
      </section>
    </div>
  );
}
