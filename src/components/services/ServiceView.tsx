"use client";

import Link from "next/link";
import { useEffect, useId, useState, type ReactNode } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { BarangayPick, CalendarLink, DateStrip, Desk, directionsTo, Fact, MapCredit, MapLink, More, Place, Sources, telHref, Ticks, TownHall, type BarangayChoice } from "@/components/services/Parts";
import { Until } from "@/components/Until";
import { useLanguage } from "@/contexts/LanguageContext";
import { contactCopy } from "@/lib/contact-copy";
import { useMyBarangay } from "@/lib/my-barangay";
import { serviceCategories } from "@/lib/service-categories";
import { longDate, peso, serviceCopy, shortDate, type Language, type ServiceCopy } from "@/lib/service-copy";
import type { ServiceData } from "@/lib/service-data";
import { slugify } from "@/lib/slugify";

type Slug = keyof ServiceData;
interface Shared { copy: ServiceCopy; language: Language; barangays: BarangayChoice[]; mayorEmail: string }

/** The one honest line about what is missing, with the only confirmed way to ask from home. */
function Missing({ children, copy, email }: { children: string; copy: ServiceCopy; email?: string }) {
  return (
    <div className="note">
      <p>{children}</p>
      {email && <p>{copy.mayorEmail} <a href={`mailto:${email}`}>{email}</a></p>}
    </div>
  );
}

/** Remembered barangay selector that opens a specific section of that barangay's page. */
function BarangayHashPick({ barangays, hash, label, seeLabel, fallbackLabel, copy }: {
  barangays: BarangayChoice[];
  hash: string;
  label: string;
  seeLabel: (name: string) => string;
  fallbackLabel: string;
  copy: ServiceCopy;
}) {
  const id = useId();
  const { slug, choose } = useMyBarangay(barangays.map((entry) => entry.slug));
  const chosen = barangays.find((entry) => entry.slug === slug);
  return (
    <div className="pick">
      <label htmlFor={id}>{label}</label>
      <span className="field">
        <select id={id} value={slug} onChange={(event) => choose(event.target.value)}>
          <option value="">{copy.place.choose}</option>
          {barangays.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </span>
      {chosen && (
        <Link className="btn btn-secondary" href={`/government/barangays/${chosen.slug}#${hash}`}>
          {seeLabel(chosen.name)} <i className="bi bi-arrow-right" aria-hidden="true" />
        </Link>
      )}
      <noscript><p><a href="/barangays/">{fallbackLabel}</a></p></noscript>
    </div>
  );
}

/** Quiet CSV/JSON download links for client-rendered service pages. */
function DownloadFiles({ csvUrl, jsonUrl, label, copy }: { csvUrl: string; jsonUrl: string; label: string; copy: ServiceCopy }) {
  return (
    <div className="data-links">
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

function Certificates({ data, copy, language, barangays, mayorEmail }: Shared & { data: ServiceData["certificates"] }) {
  const t = copy.certificates;
  const out = <i className="bi bi-arrow-up-right" aria-hidden="true" />;
  // Until NBI's new system starts, its application links only open a notice.
  const { quietThrough, startsOn, noticeUrl } = data.nbi;
  return (
    <>
      <Desk icon="bi-building" title={t.go}><p>{t.for}</p></Desk>
      <TownHall spot={data.townHall} />
      <section>
        <h2>{t.online}</h2>
        <ul className="cards">
          {data.psa.map((shop) => (
            <li key={shop.id}>
              <h3>{shop.name}</h3>
              <p className="price"><strong>{peso(shop.deliveredPesos.birthMarriageDeath)}</strong> {t.delivered}</p>
              <p><Fact>{shop.deliveryOutsideManila}</Fact></p>
              {shop.viewOnlinePesos && <p>{t.view(peso(shop.viewOnlinePesos.birthMarriageDeath))}</p>}
              <p>CENOMAR {peso(shop.deliveredPesos.cenomarCenodeath)}</p>
              <a className="btn btn-secondary" href={shop.url} target="_blank" rel="noreferrer">{t.order(shop.name)} <i className="bi bi-arrow-up-right" aria-hidden="true" /></a>
            </li>
          ))}
        </ul>
        <p className="fine">{t.note}</p>
      </section>
      <section id="papers">
        <h2>{t.others}</h2>
        <ul className="cards">
          <li><h3>{t.nbi}</h3>
            <Until date={quietThrough} after={<p><strong>{t.nbiNew}</strong></p>}>
              <p className="unsure">{t.nbiQuiet(longDate(startsOn, language))}</p>
              <a className="btn btn-secondary" href={noticeUrl} target="_blank" rel="noreferrer">{t.nbiNotice} {out}</a>
            </Until>
            <p className="price"><strong>{peso(data.nbi.fee)}</strong></p><p><Fact>{data.nbi.charge}</Fact></p>
            <Until date={quietThrough} after={<p>{t.nbiGo} {data.nbi.address}. {t.nbiHours}</p>}><p>{data.nbi.address}. {t.nbiHours}</p></Until>
            <p><MapLink href={directionsTo(data.nbi.lat, data.nbi.lng)}>{copy.place.directions}</MapLink></p><Ticks items={data.nbi.bring} />
            <details className="disclose need"><summary>{t.firstJob}</summary><div className="disclose-body">
              <Until date={quietThrough} after={<p>{t.firstJobGo}</p>}>{null}</Until>
              <Ticks items={data.nbi.firstJob.alsoBring} />
              <Until date={quietThrough} after={<p><a href={data.nbi.firstJob.url} target="_blank" rel="noreferrer">{t.firstJobButton}</a></p>}>{null}</Until>
            </div></details>
            <Until date={quietThrough} after={<a className="btn btn-secondary" href={data.nbi.url} target="_blank" rel="noreferrer">{t.nbiButton} {out}</a>}>{null}</Until></li>
          <li id="national-id"><h3>{t.id}</h3><p>{data.id.place}</p><p><Fact>{data.id.days}</Fact>, <Fact>{data.id.hours}</Fact></p><p>{t.idUnknown}</p><p><MapLink href={data.id.url}>{t.idList}</MapLink></p></li>
          <li><h3>{t.barangay}</h3><p>{t.barangayFor}</p><BarangayPick barangays={barangays} /></li>
        </ul>
      </section>
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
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
  const t = copy.business;
  return (
    <>
      <div className="desks">
        <Desk icon="bi-house-door" title={t.first}><p>{t.firstFor}</p><BarangayPick barangays={barangays} /></Desk>
        <Desk icon="bi-building" title={t.then}><p>{copy.hall}</p><p>{t.thenFor}</p></Desk>
      </div>
      <TownHall spot={data.townHall} />
      <section>
        <Until date={data.dates[data.dates.length - 1]} after={<p>{t.over}</p>}>
          <Until date={data.dates[0]} after={<h2>{t.next} <NextDate dates={data.dates.slice(1)} /></h2>}>
            <h2>{t.tax} <span className="text-coral">{longDate(data.dates[0], language)}</span></h2>
          </Until>
          <p>{t.parts}</p>
          <DateStrip dates={data.dates} />
          <p><Fact>{data.mayChange}</Fact>. {t.ask}</p>
          <CalendarLink file={data.calendar} note={copy.calendarNote} />
        </Until>
        <Link className="text-link" href="/services/tax-payments">{t.allDates} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
      </section>
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
    </>
  );
}

function Taxes({ data, copy, language, barangays, mayorEmail }: Shared & { data: ServiceData["tax-payments"] }) {
  const t = copy.tax;
  return (
    <>
      <Desk icon="bi-cash-coin" title={t.go} />
      <TownHall spot={data.townHall} />
      <Until date={`${data.year}-12-31`} after={<p>{copy.business.over}</p>}>
        <section>
          <h2>{t.property} {data.year}</h2>
          <DateStrip dates={data.propertyTax.dueDates} />
          <p><Fact>{data.propertyTax.rule}</Fact>. {t.propertyLaw}</p>
          <p className="fine"><Fact>{data.propertyTax.discount}</Fact></p>
        </section>
        <section>
          <h2>{t.business} {data.year}</h2>
          <DateStrip dates={data.businessTax.dueDates} />
          <p>{t.businessRule(shortDate(data.businessTax.dueDates[0], language))}</p>
          <p className="fine"><Fact>{data.businessTax.mayChange}</Fact>.</p>
        </section>
        <CalendarLink file={data.calendar} note={copy.calendarNote} />
      </Until>
      <section id="zonal-values">
        <h2>{t.zonalTitle}</h2>
        <p className="price"><strong>{t.zonalRange(peso(data.zonal.minValuePerSqm), peso(data.zonal.maxValuePerSqm))}</strong></p>
        <p>{t.zonalSummary(data.zonal.rowCount.toLocaleString("en-PH"), data.zonal.barangayCount, data.zonal.departmentOrder, longDate(data.zonal.effectivityDate, language))}</p>
        <p className="fine">{t.zonalNote}</p>
        <BarangayHashPick
          barangays={barangays}
          hash="zonal-values"
          label={t.zonalPickLabel}
          seeLabel={t.zonalSee}
          fallbackLabel={t.zonalAllBarangays}
          copy={copy}
        />
        <DownloadFiles csvUrl="/data/bir-zonal-values.csv" jsonUrl="/data/bir-zonal-values.json" label={t.zonalDownloadLabel} copy={copy} />
      </section>
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
      <More links={[{ href: "/budget", title: t.money, note: t.moneyNote }]} />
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
      <a className="alarm" href="tel:911">{t.danger}</a>
      <section>
        <h2>{t.places}</h2>
        <div className="need-pick">
          {needs.map((word) => <span key={word} id={slugify(word)} />)}
          <h3 id="need">{t.need}</h3>
          <div className="filters" role="group" aria-labelledby="need">
            {["", ...needs].map((word) => (
              <button type="button" key={word} aria-pressed={need === word} onClick={() => pick(word)}>{word ? <Fact>{word}</Fact> : t.all}</button>
            ))}
          </div>
        </div>
        <p className="fine" aria-live="polite">{t.count(shown.length)}</p>
        <ul className="cards">
          {shown.map((place) => {
            const care = <p><strong>{place.care.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}</strong></p>;
            const status = (
              <>
                <p className="fine">
                  {place.isPublic ? t.public : t.private}{place.beds && `, ${t.beds(place.beds)}`}.{" "}
                  <Listed place={place} need={need} list={data.list} copy={copy} language={language} />
                </p>
                {place.notOpen && <p className="unsure">{t.notOpen}</p>}
              </>
            );
            const { name, slug, frame: [left, top, right, bottom], d } = place.barangay;
            return (
              <li className="place-card" key={place.name}>
                {place.spot ? <Place spot={place.spot} name={place.name} address={place.address} detail={care}>{status}</Place> : (
                  <>
                    <figure className="photo sat-crop">
                      <div>
                        <img src={`/assets/images/satellite/barangay-${slug}.webp`} alt={t.pictureAlt(name)} width={1080} height={720} loading="lazy" />
                        <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={d} vectorEffect="non-scaling-stroke" /></svg>
                      </div>
                      <figcaption>{t.fromAbove(name)}</figcaption>
                    </figure>
                    <div className="place-words">
                      <h3>{place.name}</h3>
                      {care}
                      <p>{place.address}</p>
                      {status}
                      <Link className="text-link" href={`/government/barangays/${slug}`}>{copy.place.see(name)} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                    </div>
                  </>
                )}
              </li>
            );
          })}
        </ul>
        {shown.some((place) => place.spot) && <MapCredit />}
        {shown.some((place) => !place.spot) && <p className="fine">{t.pictures} {data.credit}.</p>}
        <p>{t.note}</p>
      </section>
      <p>
        <Until from={data.freeCheckupsFrom} date="9999-12-31" before={t.checkups(longDate(data.freeCheckupsFrom, language))}>{t.checkupsNow}</Until>
        {" "}<Link href="/services/social-services#insurance">{t.askPhilHealth}</Link>
      </p>
      <section id="nhfr-facilities">
        <h2>{t.nhfrHeading(data.nhfr.total, data.nhfr.bhsCount)}</h2>
        <p>{t.nhfrNote}</p>
        <p><strong>{t.labsHeading}</strong></p>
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
      </section>
      <Missing copy={copy}>{t.unknown}</Missing>
    </>
  );
}

const fromPsa = (item: string) => (item.includes("PSA birth certificate") ? "/services/certificates" : undefined);

function Social({ data, copy }: Shared & { data: ServiceData["social-services"] }) {
  const t = copy.social;
  // A link can name one folded list, such as /services/social-services#cash-school.
  const [hash] = useHash();
  useEffect(() => {
    const target = document.getElementById(hash);
    if (!(target instanceof HTMLDetailsElement)) return;
    target.open = true;
    target.scrollIntoView({ block: "start" });
  }, [hash]);
  return (
    <>
      <div className="sos sos--small">
        <a href="tel:911"><span>{t.danger}</span><strong>911</strong></a>
        <a href={telHref(data.cash.where.phone)}><span>{t.dswd}</span><strong>{data.cash.where.phone}</strong></a>
      </div>
      <p className="jumps">
        {Object.entries(t.jumps).map(([id, label]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </p>
      <Desk icon="bi-people" title={t.go}><p>{t.for}</p></Desk>
      <TownHall spot={data.townHall} />
      <p>{t.home}</p>
      <section id="seniors">
        <h2>{t.seniors}</h2>
        <p className="price"><strong>{peso(data.pension.pesos)}</strong> {t.monthly}</p>
        <Ticks items={data.pension.who} />
        {[...new Set(data.gifts.map(({ pesos }) => pesos))].map((pesos) => (
          <p className="price" key={pesos}><strong>{peso(pesos)}</strong> {t.gift} {data.gifts.filter((gift) => gift.pesos === pesos).map(({ age }) => age).join(", ")}</p>
        ))}
        <p>{t.ask}</p>
        <details className="disclose need"><summary>{t.monthBring}</summary><div className="disclose-body"><Ticks items={data.pension.bring} /><p>{t.whereFile}</p></div></details>
        <details className="disclose need"><summary>{t.giftBring}</summary><div className="disclose-body"><Ticks items={data.giftBring} linkFor={fromPsa} /></div></details>
      </section>
      <section id="pwd">
        <h2>{t.pwd}</h2>
        <p>{t.pwdFor}</p>
      </section>
      <section id="cash">
        <h2>{t.cash}</h2>
        <p className="price"><strong>{copy.free}</strong> {t.takes} <Fact>{data.cash.time}</Fact></p>
        <p>{t.cashFor}</p>
        <address>
          {data.cash.where.address}<br />
          <Fact>{data.cash.where.hours}</Fact><br />
          <a href={telHref(data.cash.where.phone)}>{data.cash.where.phone}</a>, <a href={`mailto:${data.cash.where.email}`}>{data.cash.where.email}</a>
        </address>
        <MapLink href={data.cashMap}>{copy.place.map}</MapLink>
        <h3>{t.always}</h3>
        <Ticks items={data.cash.bringAlways} />
        <h3>{t.pick}</h3>
        {data.cash.papers.map(({ need, bring }) => (
          <details className="disclose need" id={`cash-${slugify(need)}`} key={need}><summary><Fact>{need}</Fact></summary><div className="disclose-body"><Ticks items={bring} /></div></details>
        ))}
        <p className="fine">{t.study}</p>
      </section>
      <section id="insurance">
        <h2>{t.insurance}</h2>
        <ul className="cards">
          {data.branches.map((place) => {
            const [phone, email] = place.details.split("; ");
            return <li key={place.agency}><h3>{place.agency}</h3><p>{place.address}</p><p><a href={telHref(phone)}>{phone}</a></p><p><a href={`mailto:${email}`}>{email}</a></p>{place.point ? <MapLink href={directionsTo(place.point.lat, place.point.lng)}>{copy.place.directions}</MapLink> : place.search && <MapLink href={place.search}>{copy.place.map}</MapLink>}</li>;
          })}
        </ul>
        <p className="fine">{t.insuranceNote}</p>
      </section>
      <Missing copy={copy}>{t.unknown}</Missing>
    </>
  );
}

function Education({ data, copy, language }: Shared & { data: ServiceData["education"] }) {
  const t = copy.education;
  const last = data.events[data.events.length - 1].end;
  const years = [...new Set([data.events[0].start, last].map((date) => date.slice(0, 4)))].join(` ${copy.from} `);
  const schoolYear = data.schoolsSummary.schoolYear.replace("-", "–");
  const prevSchoolYear = data.schoolsSummary.prevSchoolYear.replace("-", "–");
  return (
    <>
      <Desk icon="bi-mortarboard" title={t.go}><p>{t.for}</p></Desk>
      <section>
        <h2>{t.dates(years)}</h2>
        <Until date={last} after={<p>{t.over}</p>}>
          <ul className="calendar">
            {data.events.map(({ id, name, start, end, who }) => (
              <Until key={id} date={id === "term-3" ? start : end}>
                <li>
                  <strong>{shortDate(start, language)}{id !== "term-3" && ` ${copy.from} ${shortDate(end, language)}`}</strong>
                  <h3>{id === "term-3" ? t.back : <Fact>{name}</Fact>}</h3>
                  {who && <p>{who.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}</p>}
                </li>
              </Until>
            ))}
          </ul>
        </Until>
        <p className="fine">{t.note}</p>
      </section>
      <section id="schools">
        <h2>{t.schoolsHeading(data.schoolsSummary.totalSchools, data.schoolsSummary.totalLearners.toLocaleString("en-PH"), schoolYear)}</h2>
        <p>
          {t.schoolsSummary(
            data.schoolsSummary.publicSchools,
            data.schoolsSummary.privateSchools,
            data.schoolsSummary.barangaysWithAnySchool,
            data.schoolsSummary.prevLearners2023.toLocaleString("en-PH"),
            prevSchoolYear,
          )}
        </p>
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
        <DownloadFiles csvUrl="/data/schools.csv" jsonUrl="/data/schools.json" label={t.schoolsDownloadLabel} copy={copy} />
      </section>
      <More links={[{ href: "/services/social-services#cash-school", title: t.help, note: t.helpNote }]} />
      <Missing copy={copy}>{t.unknown}</Missing>
    </>
  );
}

function Agriculture({ data, copy, mayorEmail }: Shared & { data: ServiceData["agriculture"] }) {
  const t = copy.agriculture;
  return (
    <>
      <Desk icon="bi-flower1" title={t.go} />
      <TownHall spot={data.townHall} />
      <section>
        <h2>{t.insurance}</h2>
        <p><strong><Until date={data.until} after={t.over}>{t.rules(Number(data.asOf.slice(0, 4)))}</Until></strong></p>
        <ul className="ticks">
          {[t.registry, t.farm(data.small, data.big)].map((rule) => <li key={rule}><i className="bi bi-check-lg" aria-hidden="true" /><span>{rule}</span></li>)}
        </ul>
        <p>{t.covers} {data.covers.map((item, index) => <span key={item}>{index > 0 && ", "}<Fact>{item}</Fact></span>)}.</p>
        <p>{t.ask}</p>
      </section>
      <More links={[{ href: "/statistics#prices", title: t.prices, note: t.pricesNote }, { href: "/statistics#storms", title: t.rain, note: t.rainNote }]} />
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
    </>
  );
}

function Storms({ data, copy, language, barangays }: Shared & { data: ServiceData["public-safety"] }) {
  const t = copy.storms, contact = contactCopy[language];
  return (
    <>
      <div className="sos">
        <a href="tel:911"><span>{contact.nine}</span><strong>911</strong></a>
        <a href="tel:143"><span>{contact.cross}</span><strong>143</strong></a>
      </div>
      <p>{contact.free}</p>
      <section>
        <h2>{t.warnings}</h2>
        <More links={[{ href: data.pagasa, title: t.pagasa, note: t.pagasaNote, outside: true }, { href: data.hazard, title: t.hazard, note: t.hazardNote, outside: true }]} />
      </section>
      <Desk icon="bi-signpost-split" title={t.centers}><p>{t.centersFor}</p><BarangayPick barangays={barangays} /></Desk>
      <More links={[{ href: "/statistics#storms", title: t.past, note: t.pastNote }]} />
    </>
  );
}

function Roads({ data, copy, barangays, mayorEmail }: Shared & { data: ServiceData["infrastructure"] }) {
  const t = copy.roads;
  return (
    <>
      <div className="desks">
        <Desk icon="bi-house-door" title={t.barangay}><p>{t.barangayFor}</p><BarangayPick barangays={barangays} /></Desk>
        <Desk icon="bi-cone-striped" title={t.town}><p>{t.townFor}</p><p>{copy.hall}</p></Desk>
      </div>
      <TownHall spot={data.townHall} />
      <More links={[{ href: "/projects", title: t.works, note: t.worksNote }]} />
      <Desk icon="bi-exclamation-triangle" title={t.power}><p>{t.powerFor}</p><p><a href={telHref(data.phone)}>{data.phone}</a></p></Desk>
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
    </>
  );
}

function Waste({ copy, barangays, mayorEmail }: Shared) {
  const t = copy.waste;
  return (
    <>
      <Desk icon="bi-recycle" title={t.go}><p>{t.for}</p><BarangayPick barangays={barangays} /></Desk>
      <More links={[{ href: "/statistics#land", title: t.land, note: t.landNote }]} />
      <Missing copy={copy} email={mayorEmail}>{t.unknown}</Missing>
    </>
  );
}

/** One service, in this order: who to see and where, what to bring and pay, then what is not known yet. */
export function ServiceView({ slug, data, barangays, mayorEmail }: { slug: Slug; data: ServiceData[Slug]; barangays: BarangayChoice[]; mayorEmail: string }) {
  const { language } = useLanguage();
  const copy = serviceCopy[language];
  const shared = { copy, language, barangays, mayorEmail };
  const entry = serviceCategories[slug];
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
    <div lang={language}>
      <PageHeader title={entry.title[language]} breadcrumbs={[{ label: copy.home, href: "/" }, { label: copy.services, href: "/services" }, { label: entry.label[language] }]} />
      <section className="section section--lead">
        <div className="container split">
          <div className="answer">
            {pages[slug]()}
            <Sources rows={data.sources} />
          </div>
          <nav className="side-nav" aria-labelledby="other-services">
            <h2 id="other-services">{copy.other}</h2>
            {Object.entries(serviceCategories).filter(([key]) => key !== slug).map(([key, item]) => (
              <Link key={key} href={`/services/${key}`}><i className={item.icon} aria-hidden="true" /> {item.title[language]}</Link>
            ))}
          </nav>
        </div>
      </section>
    </div>
  );
}
