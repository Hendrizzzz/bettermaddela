"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import PageHeader, { type Kpi } from "@/components/layout/PageHeader";
import { NextSteps, type NextStep } from "@/components/layout/NextSteps";
import { Alert, Band, BarangayPick, CalendarLink, DateStrip, Fact, Head, MapCredit, MapLink, Missing, More, Notes, Panel, Place, Sources, step, telHref, Ticks, TownHall, directionsTo, type BarangayChoice } from "@/components/services/Parts";
import { LiveWeather } from "@/components/LiveWeather";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactCopy } from "@/lib/contact-copy";
import { longDate, peso, serviceCopy, shortDate, type Language, type ServiceCopy } from "@/lib/service-copy";
import type { ServiceData } from "@/lib/service-data";
import { slugify } from "@/lib/slugify";

type Slug = keyof ServiceData;
interface Shared { copy: ServiceCopy; language: Language; barangays: BarangayChoice[]; mayorEmail: string }

const Arrow = ({ out = false }: { out?: boolean }) => <i className={`bi ${out ? "bi-arrow-up-right" : "bi-arrow-right"}`} aria-hidden="true" />;

/** The part of the address after "#", so a link can open one need or one folded part. */
function useHash() {
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash.slice(1));
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  return [hash, setHash] as const;
}

/** "3 to 8 working days" as two numbers, for the bar under a delivery time. */
const dayRange = (text: string) => {
  const found = text.match(/(\d+)\s*to\s*(\d+)/);
  return found ? [Number(found[1]), Number(found[2])] as const : null;
};

/** Working days drawn on a 0 to 10 track. */
function DayBar({ text, index }: { text: string; index: number }) {
  const range = dayRange(text);
  if (!range) return null;
  const [from, to] = range.map((day) => Math.min(day, 10));
  return <span className="svc-daytrack" aria-hidden="true"><i className="grow-x" style={{ ...step(index), left: `${from * 10}%`, width: `${(to - from) * 10}%` }} /></span>;
}

function Certificates({ data, copy, language, barangays, mayorEmail }: Shared & { data: ServiceData["certificates"] }) {
  const t = copy.certificates, v = copy.view;
  // Until NBI's new system starts, its application links only open a notice.
  const { quietThrough, startsOn, noticeUrl } = data.nbi;
  return (
    <>
      <Band>
        <div className="svc-two">
          <Panel kicker={v.inPerson} title={v.registrar} sub={<>{copy.hall}. {t.for}</>}>
            <TownHall spot={data.townHall}>
              <Missing email={mayorEmail}>{t.unknown}</Missing>
            </TownHall>
          </Panel>
          <Panel kicker={v.delivered} title={t.online} sub={t.note} index={1}>
            <div className="svc-axis" aria-hidden="true"><span>0</span><span>5</span><span>10 {v.workingDays}</span></div>
            {data.psa.map((shop, index) => (
              <div className="svc-offer" key={shop.id}>
                <div className="svc-offer-top"><b>{shop.name}</b><span className="svc-price">{peso(shop.deliveredPesos.birthMarriageDeath)}<span className="sr-only"> {t.delivered}</span></span></div>
                <p className="svc-note">{v.deliveredIn} <Fact>{shop.deliveryOutsideManila}</Fact></p>
                <DayBar text={shop.deliveryOutsideManila} index={index + 2} />
                <p className="svc-note">
                  {v.cenomar(peso(shop.deliveredPesos.cenomarCenodeath))}
                  {shop.viewOnlinePesos && <>. {t.view(peso(shop.viewOnlinePesos.birthMarriageDeath))}</>}
                </p>
                <a className="btn btn-secondary" href={shop.url} target="_blank" rel="noreferrer">{t.order(shop.name)} <Arrow out /></a>
              </div>
            ))}
          </Panel>
        </div>
      </Band>
      <Band id="papers" wash>
        <Head title={v.related} />
        <div className="svc-three">
          <Panel title={t.nbi} level={3}>
            <p className="svc-price svc-price--big">{peso(data.nbi.fee)}</p>
            <p className="svc-note"><Fact>{data.nbi.charge}</Fact>. {data.nbi.address}. {t.nbiHours}</p>
            <Until date={quietThrough} after={<p className="svc-note"><strong>{t.nbiNew}</strong> {t.nbiGo} {data.nbi.address}.</p>}>
              <Alert>
                <p>{t.nbiQuiet(longDate(startsOn, language))} <a href={noticeUrl} target="_blank" rel="noreferrer">{t.nbiNotice}</a></p>
              </Alert>
            </Until>
            <p><MapLink href={directionsTo(data.nbi.lat, data.nbi.lng)}>{copy.place.directions}</MapLink></p>
            <details className="disclose disclose--inline"><summary>{v.bring}</summary><div className="disclose-body"><Ticks items={data.nbi.bring} /></div></details>
            <details className="disclose disclose--inline"><summary>{t.firstJob}</summary><div className="disclose-body">
              <Until date={quietThrough} after={<p>{t.firstJobGo}</p>}>{null}</Until>
              <Ticks items={data.nbi.firstJob.alsoBring} />
              <Until date={quietThrough} after={<p><a href={data.nbi.firstJob.url} target="_blank" rel="noreferrer">{t.firstJobButton}</a></p>}>{null}</Until>
            </div></details>
            <Until date={quietThrough} after={<a className="btn btn-secondary" href={data.nbi.url} target="_blank" rel="noreferrer">{t.nbiButton} <Arrow out /></a>}>{null}</Until>
          </Panel>
          <Panel id="national-id" title={t.id} level={3} index={1}>
            <p className="svc-note">{data.id.place}.</p>
            <p className="svc-note"><Fact>{data.id.days}</Fact>, <Fact>{data.id.hours}</Fact></p>
            <p className="svc-note">{t.idUnknown}</p>
            <p><MapLink href={data.id.url}>{t.idList}</MapLink></p>
          </Panel>
          <Panel title={t.barangay} level={3} index={2}>
            <p className="svc-note">{t.barangayFor}</p>
            <BarangayPick barangays={barangays} />
          </Panel>
        </div>
      </Band>
    </>
  );
}

/** The first date that has not passed. */
function NextDate({ dates: [first, ...rest] }: { dates: string[] }) {
  const { language } = useLanguage();
  const text = longDate(first, language);
  return rest.length > 0 ? <Until date={first} after={<NextDate dates={rest} />}>{text}</Until> : <>{text}</>;
}

function Business({ data, copy, language, barangays, mayorEmail }: Shared & { data: ServiceData["business"] }) {
  const t = copy.business, v = copy.view;
  return (
    <>
      <Band>
        <div className="svc-two">
          <Panel kicker={v.step(1)} title={t.first} sub={t.firstFor}>
            <BarangayPick barangays={barangays} />
          </Panel>
          <Panel kicker={v.step(2)} title={t.then} sub={<>{copy.hall}. {t.thenFor}</>} index={1}>
            <TownHall spot={data.townHall}>
              <Missing email={mayorEmail}>{t.unknown}</Missing>
            </TownHall>
          </Panel>
        </div>
      </Band>
      <Band wash>
        <div className="svc-panel svc-wide rise">
          <p className="svc-kicker">{v.dates}</p>
          <Until date={data.dates[data.dates.length - 1]} after={<p>{t.over}</p>}>
            <Until date={data.dates[0]} after={<h2>{t.next} <NextDate dates={data.dates.slice(1)} /></h2>}>
              <h2>{t.tax} <span className="svc-rust">{longDate(data.dates[0], language)}</span></h2>
            </Until>
            <p className="svc-sub">{t.parts} {t.ask}</p>
            <DateStrip dates={data.dates} />
            <p className="svc-note"><Fact>{data.mayChange}</Fact>.</p>
            <CalendarLink file={data.calendar} note={copy.calendarNote} />
          </Until>
          <p><Link className="text-link" href="/services/tax-payments">{t.allDates} <Arrow /></Link></p>
        </div>
      </Band>
    </>
  );
}

function Taxes({ data, copy, language, barangays, mayorEmail }: Shared & { data: ServiceData["tax-payments"] }) {
  const t = copy.tax, v = copy.view;
  return (
    <>
      <Band>
        <div className="svc-two">
          <Panel kicker={v.inPerson} title={t.go} sub={copy.hall}>
            <TownHall spot={data.townHall}>
              <Missing email={mayorEmail}>{t.unknown}</Missing>
            </TownHall>
          </Panel>
          <Panel kicker={v.dates} title={`${t.property} ${data.year}`} index={1}>
            <Until date={`${data.year}-12-31`} after={<p>{copy.business.over}</p>}>
              <DateStrip dates={data.propertyTax.dueDates} />
              <p className="svc-note"><Fact>{data.propertyTax.rule}</Fact>. {t.propertyLaw}</p>
              <p className="svc-note"><Fact>{data.propertyTax.discount}</Fact></p>
              <h3>{t.business} {data.year}</h3>
              <DateStrip dates={data.businessTax.dueDates} />
              <p className="svc-note">{t.businessRule(shortDate(data.businessTax.dueDates[0], language))} <Fact>{data.businessTax.mayChange}</Fact>.</p>
              <CalendarLink file={data.calendar} note={copy.calendarNote} />
            </Until>
          </Panel>
        </div>
      </Band>
      <Band id="zonal-values" wash>
        <Head title={t.zonalTitle} sub={t.zonalSummary(data.zonal.rowCount.toLocaleString("en-PH"), data.zonal.barangayCount, data.zonal.departmentOrder, longDate(data.zonal.effectivityDate, language))} />
        <div className="svc-two">
          <div className="svc-panel rise">
            <p className="svc-price svc-price--big">{t.zonalRange(peso(data.zonal.minValuePerSqm), peso(data.zonal.maxValuePerSqm))}</p>
            <p className="svc-note">{t.zonalNote}</p>
          </div>
          <div className="svc-panel rise" style={step(1)}>
            <BarangayPick barangays={barangays} hash="zonal-values" label={t.zonalPickLabel} see={t.zonalSee} />
          </div>
        </div>
      </Band>
    </>
  );
}

// The order the need buttons come in. Only the ones some place offers are shown.
const NEEDS = ["Check-ups", "Animal bites", "Giving birth", "Dental care", "Medicines", "Family planning", "TB treatment", "Malaria", "Dialysis", "Hospital care"];

type Clinic = ServiceData["health"]["places"][number];

/** When the listing runs out, for the need that was picked or else for the place itself. */
function Listed({ place, need, list, copy, language }: { place: Clinic; need: string; list: ServiceData["health"]["list"]; copy: ServiceCopy; language: Language }) {
  const t = copy.health;
  const noEnd = (name: string) => <><Fact>{name}</Fact>: {t.undated}.</>;
  if (place.undatedCare.includes(need)) return noEnd(need);
  const until = place.laterCare.find(({ name }) => name === need)?.until ?? place.until;
  return (
    <>
      <Until date={until} after={t.ended(list.year, longDate(list.checkedOn, language))}>{t.until(longDate(until, language))}</Until>{"."}
      {/* With nothing picked, the place's own end date must not seem to cover the parts that have none. */}
      {!need && place.undatedCare.map((name) => <span key={name}> {noEnd(name)}</span>)}
    </>
  );
}

function Health({ data, copy, language }: Shared & { data: ServiceData["health"] }) {
  const t = copy.health;
  const needs = NEEDS.filter((word) => data.places.some((place) => place.care.includes(word)));
  // The address says which need is picked, so search can open /services/health#animal-bites.
  const [hash, setHash] = useHash();
  const need = needs.find((word) => slugify(word) === hash) ?? "";
  const pick = (word: string) => {
    window.history.replaceState(null, "", word ? `#${slugify(word)}` : window.location.pathname);
    setHash(slugify(word));
  };
  const shown = data.places.filter((place) => !need || place.care.includes(need));
  return (
    <>
      <Band>
        <a className="svc-alarm" href="tel:911">{t.danger} <i className="bi bi-arrow-right" aria-hidden="true" /></a>
        <Head title={t.places} sub={t.note} />
        <div className="svc-needs">
          {needs.map((word) => <span key={word} id={slugify(word)} />)}
          <h3 id="need">{t.need}</h3>
          <div className="svc-filters" role="group" aria-labelledby="need">
            {["", ...needs].map((word) => (
              <button type="button" key={word} aria-pressed={need === word} onClick={() => pick(word)}>{word ? <Fact>{word}</Fact> : t.all}</button>
            ))}
          </div>
          <p className="svc-note" aria-live="polite">{t.count(shown.length)}</p>
        </div>
        <ul className="svc-places">
          {shown.map((place) => {
            const care = <p className="svc-care">{place.care.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}</p>;
            const status = (
              <>
                <p className="fine">
                  {place.isPublic ? t.public : t.private}{place.beds && `, ${t.beds(place.beds)}`}.{" "}
                  <Listed place={place} need={need} list={data.list} copy={copy} language={language} />
                </p>
                {place.notOpen && <Alert><p>{t.notOpen}</p></Alert>}
              </>
            );
            const { name, slug, frame: [left, top, right, bottom], d } = place.barangay;
            return (
              <li className="place-card" key={place.name}>
                {place.spot ? <Place spot={place.spot} name={place.name} address={place.address} detail={care}>{status}</Place> : (
                  <>
                    <figure className="svc-sat">
                      <div>
                        <img src={`/assets/images/satellite/barangay-${slug}.webp`} alt={t.pictureAlt(name)} width={1080} height={720} loading="lazy" />
                        <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={d} vectorEffect="non-scaling-stroke" /></svg>
                      </div>
                      <figcaption>{t.fromAbove(name)}</figcaption>
                    </figure>
                    <div className="svc-place-words">
                      <h3>{place.name}</h3>
                      {care}
                      <p>{place.address}</p>
                      {status}
                      <Link className="text-link" href={`/government/barangays/${slug}`}>{copy.place.see(name)} <Arrow /></Link>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {shown.some((place) => place.spot) && <MapCredit />}
        {shown.some((place) => !place.spot) && <p className="fine">{t.pictures} {data.credit}.</p>}
        <p className="svc-line">
          <Until from={data.freeCheckupsFrom} date="9999-12-31" before={t.checkups(longDate(data.freeCheckupsFrom, language))}>{t.checkupsNow}</Until>
          {" "}<Link href="/services/social-services#insurance">{t.askPhilHealth}</Link>
        </p>
      </Band>
      <Band wash>
        <div id="nhfr-facilities" className="svc-registry">
          <Head title={t.nhfrHeading(data.nhfr.total, data.nhfr.bhsCount)} sub={t.nhfrNote} />
          <h3>{t.labsHeading}</h3>
          <ul className="works">
            {data.nhfr.clinics.map((clinic) => (
              <li key={clinic.nhfrCode}>
                <div className="works-head">
                  <h3><Fact>{clinic.name}</Fact></h3>
                  <span>{t.private}</span>
                </div>
                <p>
                  {t.labMeta},{" "}
                  {clinic.streetAddress && <><Fact>{clinic.streetAddress}</Fact>, </>}
                  <Link href={`/government/barangays/${clinic.barangaySlug}#health-facilities`}>{clinic.barangay}</Link>
                  {clinic.licenseValidityDate && `. ${t.licensedUntil(longDate(clinic.licenseValidityDate, language))}.`}
                </p>
              </li>
            ))}
          </ul>
          <details className="disclose disclose--inline">
            <summary>{t.stationsToggle(data.nhfr.stations.length)}</summary>
            <div className="disclose-body">
              <ul className="works">
                {data.nhfr.stations.map((station) => (
                  <li key={station.nhfrCode}>
                    <div className="works-head">
                      <h3><Fact>{station.name}</Fact></h3>
                      <span>{t.public}</span>
                    </div>
                    <p>
                      {t.stationMeta},{" "}
                      <Link href={`/government/barangays/${station.barangaySlug}#health-facilities`}>{station.barangay}</Link>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </details>
          <Missing>{t.unknown}</Missing>
        </div>
      </Band>
    </>
  );
}

const fromPsa = (item: string) => (item.includes("PSA birth certificate") ? "/services/certificates" : undefined);

function Social({ data, copy, mayorEmail }: Shared & { data: ServiceData["social-services"] }) {
  const t = copy.social, v = copy.view;
  return (
    <>
      <Band>
        <div className="svc-hot">
          <a className="rise" href="tel:911"><span>{t.danger}</span><b>911</b></a>
          <a className="rise" style={step(1)} href={telHref(data.cash.where.phone)}><span>{t.dswd}</span><b>{data.cash.where.phone}</b></a>
        </div>
        <p className="svc-line">{t.home}</p>
        <nav className="svc-jumps" aria-label={copy.services}>
          {Object.entries(t.jumps).map(([id, label]) => <a key={id} href={`#${id}`}>{label} <i className="bi bi-arrow-right" aria-hidden="true" /></a>)}
        </nav>
      </Band>
      <Band wash>
        <div className="svc-two">
          <Panel kicker={v.inPerson} title={t.go} sub={<>{copy.hall}. {t.for}</>}>
            <TownHall spot={data.townHall}>
              <Missing>{t.unknown}</Missing>
            </TownHall>
          </Panel>
          <Panel id="cash" kicker={v.free} title={t.cash} sub={t.cashFor} index={1}>
            <p className="svc-note">{t.takes} <Fact>{data.cash.time}</Fact></p>
            <address className="svc-address">
              {data.cash.where.address}<br />
              <Fact>{data.cash.where.hours}</Fact><br />
              <a href={telHref(data.cash.where.phone)}>{data.cash.where.phone}</a>, <a href={`mailto:${data.cash.where.email}`}>{data.cash.where.email}</a>
            </address>
            <p><MapLink href={data.cashMap}>{copy.place.map}</MapLink></p>
            <h3>{t.always}</h3>
            <Ticks items={data.cash.bringAlways} />
            <h3>{t.pick}</h3>
            <div>
              {data.cash.papers.map(({ need, bring }) => (
                <details className="disclose svc-fold" id={`cash-${slugify(need)}`} key={need}><summary><Fact>{need}</Fact></summary><div className="disclose-body"><Ticks items={bring} /></div></details>
              ))}
            </div>
            <p className="fine">{t.study}</p>
          </Panel>
        </div>
      </Band>
      <Band>
        <div className="svc-three">
          <Panel id="seniors" title={t.seniors} level={3}>
            <p className="svc-price svc-price--big">{peso(data.pension.pesos)}</p>
            <p className="svc-note">{t.monthly}</p>
            <Ticks items={data.pension.who} />
            {[...new Set(data.gifts.map(({ pesos }) => pesos))].map((pesos) => (
              <p className="svc-note" key={pesos}><strong className="svc-figure">{peso(pesos)}</strong> {t.gift} {data.gifts.filter((gift) => gift.pesos === pesos).map(({ age }) => age).join(", ")}</p>
            ))}
            <p className="svc-note">{t.ask}</p>
            <details className="disclose disclose--inline"><summary>{t.monthBring}</summary><div className="disclose-body"><Ticks items={data.pension.bring} /><p>{t.whereFile}</p></div></details>
            <details className="disclose disclose--inline"><summary>{t.giftBring}</summary><div className="disclose-body"><Ticks items={data.giftBring} linkFor={fromPsa} /></div></details>
          </Panel>
          <Panel id="pwd" title={t.pwd} level={3} index={1}>
            <p className="svc-note">{t.pwdFor}</p>
            <p><a className="text-link" href={`mailto:${mayorEmail}`}>{v.askEmail} <Arrow /></a></p>
          </Panel>
          <Panel id="insurance" title={t.insurance} sub={t.insuranceNote} level={3} index={2}>
            {data.branches.map((place) => {
              const [phone, email] = place.details.split("; ");
              return (
                <div className="svc-branch" key={place.agency}>
                  <b>{place.agency}</b>
                  <p className="svc-note">{place.address}</p>
                  <p className="svc-note"><a href={telHref(phone)}>{phone}</a>, <a href={`mailto:${email}`}>{email}</a></p>
                  {place.point ? <MapLink href={directionsTo(place.point.lat, place.point.lng)}>{copy.place.directions}</MapLink> : place.search && <MapLink href={place.search}>{copy.place.map}</MapLink>}
                </div>
              );
            })}
          </Panel>
        </div>
      </Band>
    </>
  );
}

function Education({ data, copy, language }: Shared & { data: ServiceData["education"] }) {
  const t = copy.education, v = copy.view;
  const last = data.events[data.events.length - 1].end;
  const years = [...new Set([data.events[0].start, last].map((date) => date.slice(0, 4)))].join(` ${copy.from} `);
  const schoolYear = data.schoolsSummary.schoolYear.replace("-", "–");
  const prevSchoolYear = data.schoolsSummary.prevSchoolYear.replace("-", "–");
  return (
    <>
      <Band>
        <div className="svc-two">
          <Panel kicker={v.ask} title={t.go} sub={t.for}>
            <More links={[{ href: "/services/social-services#cash-school", title: t.help, note: t.helpNote }]} />
            <Missing>{t.unknown}</Missing>
          </Panel>
          <Panel kicker={v.dates} title={t.dates(years)} index={1}>
            <Until date={last} after={<p>{t.over}</p>}>
              <ul className="svc-calendar-list">
                {data.events.map(({ id, name, start, end, who }) => (
                  <Until key={id} date={id === "term-3" ? start : end}>
                    <li>
                      <strong>{shortDate(start, language)}{id !== "term-3" && ` ${copy.from} ${shortDate(end, language)}`}</strong>
                      <div>
                        <h3>{id === "term-3" ? t.back : <Fact>{name}</Fact>}</h3>
                        {who && <p>{who.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}</p>}
                      </div>
                    </li>
                  </Until>
                ))}
              </ul>
            </Until>
            <p className="fine">{t.note}</p>
          </Panel>
        </div>
      </Band>
      <Band id="schools" wash>
        <Head
          title={t.schoolsHeading(data.schoolsSummary.totalSchools, data.schoolsSummary.totalLearners.toLocaleString("en-PH"), schoolYear)}
          sub={t.schoolsSummary(data.schoolsSummary.publicSchools, data.schoolsSummary.privateSchools, data.schoolsSummary.barangaysWithAnySchool, data.schoolsSummary.prevLearners2023.toLocaleString("en-PH"), prevSchoolYear)}
        />
        <div className="svc-panel">
          <details className="disclose disclose--inline">
            <summary>{t.schoolsList(data.schoolsSummary.totalSchools)}</summary>
            <div className="disclose-body">
              <ul className="works">
                {data.schools.map((school) => (
                  <li key={school.schoolId}>
                    <div className="works-head">
                      <h3>{school.name}</h3>
                      <span>{t.learners(school.learners)}</span>
                    </div>
                    <p>
                      <Link href={`/government/barangays/${school.barangaySlug}#schools`}>{school.barangay}</Link>,{" "}
                      {school.sector === "Public" ? t.public : t.private},{" "}
                      {t.offerings[school.offering] ?? school.level},{" "}
                      {school.district}
                    </p>
                    {school.hasDistrictNote && <p className="fine">{t.districtNote(school.barangay, school.district)}</p>}
                  </li>
                ))}
              </ul>
            </div>
          </details>
        </div>
      </Band>
    </>
  );
}

function Agriculture({ data, copy, mayorEmail }: Shared & { data: ServiceData["agriculture"] }) {
  const t = copy.agriculture, v = copy.view;
  return (
    <Band>
      <div className="svc-two">
        <Panel kicker={v.inPerson} title={t.go} sub={copy.hall}>
          <TownHall spot={data.townHall}>
            <Missing email={mayorEmail}>{t.unknown}</Missing>
          </TownHall>
        </Panel>
        <Panel kicker={v.free} title={t.insurance} index={1}>
          <p className="svc-sub"><strong><Until date={data.until} after={t.over}>{t.rules(Number(data.asOf.slice(0, 4)))}</Until></strong></p>
          <ul className="svc-ticks">
            {[t.registry, t.farm(data.small, data.big)].map((rule) => <li key={rule}><i className="bi bi-check-lg" aria-hidden="true" /><span>{rule}</span></li>)}
          </ul>
          <p className="svc-note">{t.covers} {data.covers.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}.</p>
          <p className="svc-note">{t.ask}</p>
        </Panel>
      </div>
    </Band>
  );
}

function Storms({ data, copy, language, barangays }: Shared & { data: ServiceData["public-safety"] }) {
  const t = copy.storms, contact = contactCopy[language];
  return (
    <>
      <Band>
        <div className="svc-hot">
          <a className="rise" href="tel:911"><span>{contact.nine}</span><b>911</b></a>
          <a className="rise" style={step(1)} href="tel:143"><span>{contact.cross}</span><b>143</b></a>
        </div>
        <p className="svc-line">{contact.free}</p>
      </Band>
      <Band wash>
        <div className="svc-two">
          <Panel kicker={copy.view.online} title={t.warnings}>
            <More links={[{ href: data.pagasa, title: t.pagasa, note: t.pagasaNote, outside: true }, { href: data.hazard, title: t.hazard, note: t.hazardNote, outside: true }]} />
          </Panel>
          <Panel kicker={copy.view.ask} title={t.centers} sub={t.centersFor} index={1}>
            <BarangayPick barangays={barangays} />
          </Panel>
        </div>
      </Band>
      <Band id="weather">
        <Head title={t.weather} />
        <LiveWeather config={data.weather} />
      </Band>
    </>
  );
}

function Roads({ data, copy, barangays, mayorEmail }: Shared & { data: ServiceData["infrastructure"] }) {
  const t = copy.roads, v = copy.view;
  return (
    <>
      <Band>
        <div className="svc-two">
          <Panel kicker={v.step(1)} title={t.barangay} sub={t.barangayFor}>
            <BarangayPick barangays={barangays} />
          </Panel>
          <Panel kicker={v.inPerson} title={t.town} sub={<>{t.townFor} {copy.hall}.</>} index={1}>
            <TownHall spot={data.townHall}>
              <Missing email={mayorEmail}>{t.unknown}</Missing>
            </TownHall>
          </Panel>
        </div>
      </Band>
      <Band wash>
        <div className="svc-two">
          <Panel kicker={v.call} title={t.power} sub={t.powerFor} level={3}>
            <p className="svc-price svc-price--big"><a href={telHref(data.phone)}>{data.phone}</a></p>
          </Panel>
          <Panel title={t.works} level={3} index={1}>
            <More links={[{ href: "/projects", title: v.next.projects[0], note: t.worksNote }]} />
          </Panel>
        </div>
      </Band>
    </>
  );
}

function Waste({ copy, barangays, mayorEmail }: Shared) {
  const t = copy.waste, v = copy.view;
  return (
    <Band>
      <div className="svc-two">
        <Panel kicker={v.step(1)} title={t.go} sub={t.for}>
          <BarangayPick barangays={barangays} />
        </Panel>
        <Panel title={t.land} sub={t.landNote} index={1}>
          <More links={[{ href: "/statistics#land", title: t.land, note: t.landNote }]} />
          <Missing email={mayorEmail}>{t.unknown}</Missing>
        </Panel>
      </div>
    </Band>
  );
}

/** Where to go after each service. Every page ends with these. */
const nextFor = (slug: Slug, v: ServiceCopy["view"]): NextStep[] => {
  const n = v.next, s = (href: string, [title, text]: string[]): NextStep => ({ href, title, text });
  const all = s("/services", n.all), contact = s("/contact#municipal", n.contact), wrong = s("/contact#corrections", n.wrong);
  const more: Record<Slug, NextStep[]> = {
    certificates: [all, contact, wrong],
    business: [s("/services/tax-payments", n.taxes), contact, all],
    "tax-payments": [s("/budget", n.budget), s("/services/business", n.business), all],
    health: [s("/services/social-services#insurance", n.insurance), s("/barangays", n.barangay), s("/contact", n.emergency)],
    "social-services": [s("/services/health", n.health), contact, all],
    education: [s("/services/social-services#cash-school", n.assistance), s("/barangays", n.barangay), all],
    agriculture: [s("/statistics#prices", n.prices), s("/statistics#storms", n.storms), all],
    "public-safety": [s("/statistics#storms", n.storms), s("/contact", n.emergency), s("/barangays", n.barangay)],
    infrastructure: [s("/projects", n.projects), s("/barangays", n.barangay), all],
    environment: [s("/statistics#land", n.land), s("/barangays", n.barangay), all],
  };
  return more[slug];
};

/** The tables behind a service page, offered with its sources. */
const FILES: { [Key in Slug]?: { csvUrl: string; jsonUrl: string; label: (copy: ServiceCopy) => string }[] } = {
  "tax-payments": [{ csvUrl: "/data/bir-zonal-values.csv", jsonUrl: "/data/bir-zonal-values.json", label: (copy) => copy.tax.zonalDownloadLabel }],
  education: [{ csvUrl: "/data/schools.csv", jsonUrl: "/data/schools.json", label: (copy) => copy.education.schoolsDownloadLabel }],
};

/** One service, in this order: who to see and where, what to bring and pay, then what is not known yet. */
export function ServiceView({ slug, data, barangays, mayorEmail, kpis }: { slug: Slug; data: ServiceData[Slug]; barangays: BarangayChoice[]; mayorEmail: string; kpis?: { en: Kpi[]; fil: Kpi[] } }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language];
  const shared = { copy, language, barangays, mayorEmail };
  const [title, lede] = copy.pages[slug];
  const pages: { [Key in Slug]: () => ReactNode } = {
    certificates: () => <Certificates {...shared} data={data as ServiceData["certificates"]} />,
    business: () => <Business {...shared} data={data as ServiceData["business"]} />,
    "tax-payments": () => <Taxes {...shared} data={data as ServiceData["tax-payments"]} />,
    health: () => <Health {...shared} data={data as ServiceData["health"]} />,
    "social-services": () => <Social {...shared} data={data as ServiceData["social-services"]} />,
    education: () => <Education {...shared} data={data as ServiceData["education"]} />,
    agriculture: () => <Agriculture {...shared} data={data as ServiceData["agriculture"]} />,
    "public-safety": () => <Storms {...shared} data={data as ServiceData["public-safety"]} />,
    infrastructure: () => <Roads {...shared} data={data as ServiceData["infrastructure"]} />,
    environment: () => <Waste {...shared} />,
  };
  return (
    <div lang={language} className="svc-page">
      <PageHeader title={title} description={lede} kpis={kpis?.[language]} breadcrumbs={[{ label: copy.home, href: "/" }, { label: copy.services, href: "/services" }, { label: title }]} />
      {pages[slug]()}
      <div className="container"><Sources rows={data.sources} /></div>
      <NextSteps title={copy.view.nextTitle} items={nextFor(slug, copy.view)} />
      <Notes rows={data.sources} files={FILES[slug]?.map((file) => ({ ...file, label: file.label(copy) }))} />
    </div>
  );
}
