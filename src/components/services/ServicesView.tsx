"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { Fold, Folds } from "@/components/layout/Folds";
import { NextSteps } from "@/components/layout/NextSteps";
import { SiteSearch } from "@/components/SiteSearch";
import { Band, CalendarLink, directionsTo, Fact, Head, Notes, Sources, step, type SourceRow, type Spot } from "@/components/services/Parts";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CalendarFileMeta } from "@/lib/calendar-ics";
import type { SearchEntry } from "@/lib/search-index";
import { serviceCategories } from "@/lib/service-categories";
import { longDate, serviceCopy } from "@/lib/service-copy";
import type { Task } from "@/lib/service-data";

export interface Voting { until: string; hours: string; email: string; closedFrom: string; closedThrough: string; unsureDay: string; unsureHearing: string; countsFrom: string; dayBefore: string; calendar: CalendarFileMeta; sources: SourceRow[] }
/** Counts the task lines quote, each with the year it belongs to. */
export interface Counts { facilities: number; facilitiesYear: string; everyBarangay: boolean; schools: number; schoolYear: string }

// Line icons drawn for this page, one per service.
const ICON: Record<keyof typeof serviceCategories, string> = {
  certificates: "M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5M9 13h6M9 17h4",
  business: "M4 9.5 5.5 4h13L20 9.5M4 9.5V20h16V9.5M10 20v-5h4v5",
  "tax-payments": "M3 11 12 4l9 7M5 9.5V20h14V9.5M10 20v-6h4v6",
  health: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10zM12 9v5M9.5 11.5h5",
  "social-services": "M12 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0zM3.5 20a5.5 5.5 0 0 1 11 0M19.5 9a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0zM15.5 14.2A4.5 4.5 0 0 1 21 18.5",
  education: "M2 9 12 4l10 5-10 5zM6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5",
  agriculture: "M12 21V10M12 10c0-3.5 2.5-6 6-6 0 3.5-2.5 6-6 6zM12 14c0-3-2.2-5-5-5 0 3 2.2 5 5 5zM7 21h10",
  "public-safety": "M12 3 5 6v5c0 4.6 3 8.4 7 10 4-1.6 7-5.4 7-10V6zM12 8v5M12 16h.01",
  infrastructure: "M7 21 10 3M17 21 14 3M12 6v2M12 11v2M12 16v3",
  environment: "M5 19c0-8 5.5-14 15-14 0 9.5-6 15-14 15M5 19l7-7",
};
const Icon = ({ d }: { d: string }) => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false"><path d={d} /></svg>
);
const Arrow = () => <i className="bi bi-arrow-right" aria-hidden="true" />;

function Office({ index, name, where, tasks, children }: { index: number; name: string; where: ReactNode; tasks: { key: string; task: ReactNode; office?: ReactNode; href?: string }[]; children?: ReactNode }) {
  return (
    <li className="svc-where rise" style={step(index)}>
      <span className="svc-where-n" aria-hidden="true">{index + 1}</span>
      <h3>{name}</h3>
      <p className="svc-note">{where}</p>
      <ul>
        {tasks.map(({ key, task, office, href }) => (
          <li key={key}>
            {href ? <Link href={href}>{task}</Link> : task}
            {office && <span>, {office}</span>}
          </li>
        ))}
      </ul>
      {children}
    </li>
  );
}

const fromRecord = ({ task, office, href }: Task) => ({ key: task, task: <Fact>{task}</Fact>, office: office && <Fact>{office}</Fact>, href });

/** /services: pick a task, find which door to knock on, or register to vote. */
export function ServicesView({ townHall, barangay, municipal, sources, voting, counts, countSources, searchIndex }: { townHall: Spot; barangay: Task[]; municipal: Task[]; sources: SourceRow[]; voting: Voting; counts: Counts; countSources: SourceRow[]; searchIndex: SearchEntry[] }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language], t = copy.directory, x = copy.index, n = copy.view.next;
  const other = ([task, office]: string[], href: string) => ({ key: href, task, office, href });
  const lines: Record<keyof typeof serviceCategories, string> = {
    ...x.tasks,
    health: x.tasks.health(counts.facilities, counts.facilitiesYear, counts.everyBarangay),
    education: x.tasks.education(counts.schools, counts.schoolYear),
  };
  return (
    <div lang={language} className="svc-page">
      <PageHeader title={x.title} breadcrumbs={[{ label: copy.home, href: "/" }, { label: copy.services }]} />
      <Band label={t.title}>
        <div className="svc-search rise">
          <SiteSearch index={searchIndex} id="services-search" />
        </div>
        <h2 className="sr-only">{t.title}</h2>
        <ul className="svc-tasks">
          {Object.entries(serviceCategories).map(([slug, category], index) => (
            <li key={slug} className="rise" style={step(index % 5)}>
              <Link href={`/services/${slug}`}>
                <span className="svc-task-icon"><Icon d={ICON[slug as keyof typeof serviceCategories]} /></span>
                <span><b>{category.title[language]}</b><span>{lines[slug as keyof typeof serviceCategories]}</span></span>
                <Arrow />
              </Link>
            </li>
          ))}
        </ul>
        <Sources rows={countSources} />
      </Band>
      <Band wash>
        <Head title={x.which} sub={x.whichSub} />
        <ol className="svc-offices">
          <Office index={0} name={t.barangayHall} where={x.barangayWhere} tasks={barangay.slice(0, 3).map(fromRecord)}>
            <Link className="text-link" href="/barangays">{copy.view.allBarangays} <Arrow /></Link>
          </Office>
          <Office index={1} name={t.townHall} where={x.townWhere} tasks={municipal.slice(0, 3).map(fromRecord)}>
            <a className="text-link" href={directionsTo(townHall.lat, townHall.lng)} target="_blank" rel="noreferrer">{copy.place.directions} <i className="bi bi-arrow-up-right" aria-hidden="true" /></a>
          </Office>
          <Office
            index={2}
            name={x.elsewhere}
            where={x.elsewhereWhere}
            tasks={[other(t.id, "/services/certificates#national-id"), other(t.cash, "/services/social-services#cash"), other(t.insurance, "/services/social-services#insurance")]}
          >
            <Link className="text-link" href="/contact#province">{x.seeOffices} <Arrow /></Link>
          </Office>
        </ol>
        <Sources rows={sources} />
      </Band>
      <Band>
        <Folds>
        <Fold id="vote" level={2} title={x.voteTitle} note={<Until date={voting.until} after={t.ended(longDate(voting.until, language))}>{t.register} {longDate(voting.until, language)}</Until>}>
          <div className="svc-vote">
          <Until date={voting.until} after={<p className="svc-sub">{t.ended(longDate(voting.until, language))}</p>}>
            <Until date={voting.dayBefore} after={<p className="svc-sub">{t.registerGo} <Fact>{voting.hours}</Fact></p>}>
              <p className="svc-sub"><strong>
                <Until date={voting.unsureDay} after={t.closed(longDate(voting.closedThrough, language), longDate(voting.countsFrom, language))}>
                  {t.unsure(longDate(voting.closedFrom, language), longDate(voting.closedThrough, language), longDate(voting.unsureDay, language), longDate(voting.unsureHearing, language))}
                </Until>
              </strong></p>
              <p className="svc-sub">{t.registerGo} <Fact>{voting.hours}</Fact></p>
            </Until>
            <CalendarLink file={voting.calendar} />
          </Until>
          <p className="svc-note">{t.questions} <a href={`mailto:${voting.email}`}>{voting.email}</a></p>
          <Sources rows={voting.sources} />
          </div>
        </Fold>
        </Folds>
      </Band>
      <NextSteps
        title={copy.view.nextTitle}
        items={[
          { href: "/contact#municipal", title: n.start[0], text: n.start[1] },
          { href: "/barangays", title: n.barangay[0], text: n.barangay[1] },
          { href: "/contact", title: n.emergency[0], text: n.emergency[1] },
        ]}
      />
      <Notes rows={[...countSources, ...sources, ...voting.sources]}>
        <p>{t.note}</p>
        <p>{t.law}</p>
      </Notes>
    </div>
  );
}
