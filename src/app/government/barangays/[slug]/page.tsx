import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { DataLinks } from "@/components/DataLinks";
import { RecordMeta, RecordMetaGroup } from "@/components/RecordMeta";
import { BarangayPeople, type ListedOfficial } from "@/components/government/BarangayPeople";
import { DotStrip, Trend } from "@/components/viz/charts";
import { Figure } from "@/components/viz/Figure";
import { LandMap, landParts } from "@/components/maps/LandMap";
import { WhereMap } from "@/components/maps/WhereMap";
import { TenPeople } from "@/components/viz/scenes";
import { getRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT, satelliteFrame } from "@/lib/atlas";
import { ageRecord, historyRecord, householdRecord, pick, places } from "@/lib/barangays";
import { photoByCode } from "@/lib/photos";
import { outOf } from "@/lib/share";
import { slugify } from "@/lib/slugify";
import { spots } from "@/lib/visit";
import { allWorks, dpwhRecord, municipalRecords, shortPeso, statusLine } from "@/lib/works";

type Row = { psgcCode: string };
interface SchoolEntry {
  schoolId: string;
  name: string;
  sector: "Public" | "Private";
  district: string;
  barangay: string;
  barangayPsgcCode: string;
  level: string;
  curricularOffering: string;
  enrollment: { total: number };
  districtNote?: string;
}
interface ZonalBarangaySummary {
  barangaySlug: string;
  name: string;
  psgcCode: string;
  minValuePerSqm: number;
  maxValuePerSqm: number;
  rowCount: number;
}
interface ZonalRow {
  barangaySlug: string;
  street: string | null;
  vicinity: string | null;
  classification: string;
  valuePerSqm: number;
  row: number;
  streetPrinted?: string;
  locationUnclear?: boolean;
}
interface HealthFacilityEntry {
  nhfrCode: string;
  name: string;
  facilityType: string;
  ownership: "Government" | "Private";
  barangayPsgcCode: string;
  streetAddress?: string;
  serviceCapability?: string;
  bedCapacity?: number;
  licenseValidityDate?: string;
}

const barangayRecord = getRecord<{ barangays: (Row & { name: string; classification: string; population: number })[] }>("barangay-dataset-2026q2");
const landRecord = getRecord<{ barangays: (Row & { sharePct: Record<string, number> })[] }>("maddela-land-cover-2021");
const officeDuties = getRecord("local-office-duties-ra-7160");
const officialsRecord = getRecord<{ officials: (ListedOfficial & { barangay: string })[] }>("maddela-barangay-officials-2026-dilg-bops");
const landMapRecord = getRecord("maddela-land-cover-maps-2021");
const boundariesRecord = getRecord("maddela-barangay-boundaries-codab-2026-08");
const satelliteRecord = getRecord("maddela-satellite-image-2026-11-17");
const schoolsRecord = getRecord<{ schoolYear: string; schools: SchoolEntry[] }>("maddela-deped-schools-sy2025-2026");
const healthRecord = getRecord<{ asOf: string; facilities: HealthFacilityEntry[] }>("maddela-doh-nhfr-health-facilities-2026");
const zonalRecord = getRecord<{
  departmentOrder: string;
  effectivityDate: string;
  legend: Record<string, string>;
  barangays: ZonalBarangaySummary[];
  rows: ZonalRow[];
}>("bir-zonal-values-maddela");

const ranked = [...barangayRecord.data.barangays].sort((a, b) => b.population - a.population);
const format = (value: number) => value.toLocaleString("en-PH");
const SCHOOL_YEAR = schoolsRecord.data.schoolYear.replace("-", "–");
const OFFERING_LABELS: Record<string, string> = {
  "Purely ES": "Elementary",
  "ES and JHS": "Elementary and junior high",
  "JHS with SHS": "Junior and senior high",
  "All Offering": "Elementary to senior high",
};
const ZONAL_LEGEND_FIXES: Record<string, string> = {
  "Comemrcial Regular": "Commercial Regular",
  "Governmenrt Land": "Government Land",
};
const zonalEffectivityDate = new Intl.DateTimeFormat("en-PH", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Asia/Manila",
}).format(new Date(`${zonalRecord.data.effectivityDate}T00:00:00+08:00`));

function offeringLabel(offering: string, level: string) {
  return OFFERING_LABELS[offering] ?? level;
}

function zonalLandType(code: string) {
  const raw = zonalRecord.data.legend[code];
  const label = raw ? (ZONAL_LEGEND_FIXES[raw] ?? raw) : code;
  return `${label} (${code})`;
}

function zonalPlace(row: ZonalRow) {
  if (row.street && row.vicinity) return `${row.street}, ${row.vicinity}`;
  if (row.street) return row.street;
  if (row.vicinity) return row.vicinity;
  if (row.streetPrinted) return `Unspecified street (printed "${row.streetPrinted}", row ${row.row})`;
  return `Unspecified street (row ${row.row})`;
}

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Manila",
  }).format(new Date(`${value}T00:00:00+08:00`));
}

function healthFacilitySummary(item: HealthFacilityEntry) {
  const parts = [
    item.serviceCapability ? `${item.facilityType} (${item.serviceCapability})` : item.facilityType,
  ];
  if (item.bedCapacity) parts.push(`${item.bedCapacity} ${item.bedCapacity === 1 ? "bed" : "beds"}`);
  if (item.streetAddress) parts.push(item.streetAddress);
  const head = parts.join(", ");
  if (!item.licenseValidityDate) return head;
  return `${head}. DOH license valid until ${formatLongDate(item.licenseValidityDate)}.`;
}

export function generateStaticParams() {
  return barangayRecord.data.barangays.map((barangay) => ({ slug: slugify(barangay.name) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const barangay = barangayRecord.data.barangays.find((item) => slugify(item.name) === slug);
  if (!barangay) return { title: "Barangay not found" };
  const title = `Barangay ${barangay.name}`;
  const description = `${format(barangay.population)} people live here (2024 census). See its map, public works and officials.`;
  const images = [{ url: `/assets/images/share/${slug}.jpg`, width: 1200, height: 630, alt: `${title} seen from space, with its boundary drawn in white` }];
  return {
    title,
    description,
    openGraph: { type: "website", siteName: "BetterMaddela", locale: "en_PH", url: "./", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const LAND_WORDS: Record<string, string> = { "trees, orchards included": "covered in trees" };

function growthTitle(name: string, change: number, percent: number) {
  if (Math.abs(percent) < 2) return `${name} has stayed about the same size since 2015`;
  return change > 0
    ? <>{name} has {format(change)} more people than in 2015</>
    : <>{name} has {format(-change)} fewer people than in 2015</>;
}

export default async function BarangayDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const barangay = barangayRecord.data.barangays.find((item) => slugify(item.name) === slug);
  if (!barangay) notFound();
  const { name, psgcCode, population } = barangay;

  const rank = ranked.findIndex((entry) => entry.psgcCode === psgcCode) + 1;
  const past = pick(historyRecord.data.barangays, psgcCode).population;
  const homes = pick(householdRecord.data.barangays, psgcCode);
  const ages = pick(ageRecord.data.barangays, psgcCode);
  const land = landParts(pick(landRecord.data.barangays, psgcCode).sharePct);
  // Works with a photo come first, so the page shows the real thing before the list.
  const works = allWorks.filter((work) => work.barangay === slug).sort((a, b) => Number(Boolean(photoByCode[b.code])) - Number(Boolean(photoByCode[a.code])));
  const seen = works.filter((work) => photoByCode[work.code]).length;
  const officials = officialsRecord.data.officials.filter((entry) => slugify(entry.barangay) === slug);
  const schools = schoolsRecord.data.schools
    .filter((entry) => entry.barangayPsgcCode === psgcCode)
    .sort((a, b) => (a.sector === b.sector ? 0 : a.sector === "Public" ? -1 : 1) || a.name.localeCompare(b.name));
  const healthFacilities = healthRecord.data.facilities
    .filter((entry) => entry.barangayPsgcCode === psgcCode)
    .sort(
      (a, b) =>
        (a.facilityType === "Barangay Health Station" ? 1 : 0) -
          (b.facilityType === "Barangay Health Station" ? 1 : 0) ||
        a.name.localeCompare(b.name),
    );
  const zonalBarangay = zonalRecord.data.barangays.find((entry) => entry.barangaySlug === slug)!;
  const zonalRows = zonalRecord.data.rows.filter((entry) => entry.barangaySlug === slug);

  const here = spots.filter((spot) => spot.slug === slug);
  const outline = places.find((entry) => entry.slug === slug)!;
  const frame = satelliteFrame(slug);
  const [left, top, right, bottom] = frame;
  const [lng, lat] = outline.geo;
  // The picture draws the same number of children as its headline.
  const children = Math.round((ages.under15 / ages.total) * 10);
  const [adults, elders] = outOf([ages.age15to64, ages.age65plus], 10 - children);

  return (
    <>
      <PageHeader
        title={`Barangay ${name}`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Barangays", href: "/barangays" }, { label: name }]}
      />

      <section className="section section--lead">
        <div className="container brgy-hero">
          <figure className="photo sat-crop">
            <div>
              <img src={`/assets/images/satellite/barangay-${slug}.webp`} alt={`Barangay ${name} seen from space, with its boundary drawn in white`} width={1080} height={720} />
              <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={outline.d} vectorEffect="non-scaling-stroke" /></svg>
            </div>
            <figcaption>
              November 17, 2026. {SATELLITE_CREDIT}. The line is a simplified boundary, not a survey.{" "}
              <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noreferrer">See the barangay area in Google Maps, not the hall</a>
            </figcaption>
          </figure>
          <div>
            <h2 className="sr-only">People</h2>
            <WhereMap links label={`${name} on the map of Maddela`} spots={[{ slug, text: name }]} />
            {here.length > 0 && (
              <p className="brgy-visit">Places to see here: {here.map((spot, index) => <span key={spot.name}>{index > 0 && " and "}<Link href={`/visit#${slugify(spot.name)}`}>{spot.name}</Link></span>)}</p>
            )}
            <p className="brgy-pop">{format(population)}</p>
            <p>people in {format(homes.households)} homes, 2024</p>
            <p className="brgy-rank">{rank === 1 ? "The largest" : rank === ranked.length ? "The smallest" : `Number ${rank}`} of {ranked.length} barangays by population</p>
            <DotStrip
              values={ranked.map((entry) => entry.population)}
              current={population}
              format={format}
              label={`${name} among the ${ranked.length} barangays, which run from ${format(ranked[ranked.length - 1].population)} to ${format(ranked[0].population)} people.`}
            />
          </div>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Who leads {name}</h2>
              <p>The Punong Barangay, Sangguniang Barangay members and SK were elected in October 2023. A 2026 law moved the next election to November 13, 2028.</p>
            </div>
            <Link className="text-link" href="/government/barangay-officials">Search all officials <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <BarangayPeople officials={officials} />
          <RecordMetaGroup records={[{ label: "DILG list of barangay officials, December 2026", record: officialsRecord }, { label: "who sits in a Sangguniang Barangay", record: officeDuties }]} />
        </div>
      </section>

      <section className="section">
        <div className="container figs">
          <Figure title={growthTitle(name, population - past[0], ((population - past[0]) / past[0]) * 100)}>
            <Trend
              compact
              label={`Population: ${historyRecord.data.referenceDates.map((date, index) => `${date.slice(0, 4)}, ${format(past[index])}`).join("; ")}`}
              points={historyRecord.data.referenceDates.map((date, index) => ({ x: Number(date.slice(0, 4)), y: past[index], label: date.slice(0, 4), text: format(past[index]), strong: true }))}
            />
          </Figure>
          <Figure title={`Picture 10 neighbors: about ${children} are children`} note="From the 2020 census.">
            <TenPeople
              label={`Ages in 2020: ${format(ages.under15)} under 15, ${format(ages.age15to64)} aged 15 to 64, ${format(ages.age65plus)} aged 65 and older.`}
              groups={[
                { shape: "child", label: "under 15", value: children, tone: "forest" },
                { shape: "person", label: "aged 15 to 64", value: adults, tone: "river" },
                { shape: "elder", label: "aged 65 and older", value: elders, tone: "coral" },
              ]}
            />
          </Figure>
          <Figure wide title={`${Math.round(land[0].value)}% of ${name} is ${LAND_WORDS[land[0].label] ?? land[0].label}`} note={`Land in 2021, read from satellite images. ${land[0].label.startsWith("trees") ? "Fruit trees and other orchards count as trees." : ""}`}>
            <LandMap
              src={`/assets/images/satellite/land-${slug}.webp`}
              frame={frame}
              view={outline.frame}
              outline={outline.d}
              parts={land}
              label={`Land cover in 2021: ${land.map((part) => `${part.label}, ${part.value.toFixed(1)} percent`).join("; ")}`}
            />
            <p className="fine">© ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium. CC BY 4.0, recoloured.</p>
          </Figure>
          <RecordMetaGroup records={[
            { label: "population", record: barangayRecord },
            { label: "past population", record: historyRecord },
            { label: "homes", record: householdRecord },
            { label: "ages in 2020", record: ageRecord },
            { label: "land in 2021", record: landRecord },
            { label: "land map", record: landMapRecord },
            { label: "boundaries", record: boundariesRecord },
            { label: "satellite image", record: satelliteRecord },
          ]} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <h2>{works.length ? `${works.length} public ${works.length === 1 ? "work" : "works"} on record` : "No public works on record"}</h2>
            <Link className="text-link" href={`/projects?barangay=${slug}`}>See the whole map <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          {works.length ? (
            <ul className={seen ? "built built--seen" : "built"}>
              {works.slice(0, 6).map((work) => (
                <li key={work.code}>
                  {photoByCode[work.code] && <img src={photoByCode[work.code].file} alt={photoByCode[work.code].alt} loading="lazy" />}
                  <strong>{work.amount ? shortPeso(work.amount) : "No amount listed"}</strong>
                  <h3>{work.title}</h3>
                  <p>Funding year {work.year}. {statusLine(work)}</p>
                </li>
              ))}
            </ul>
          ) : <p>The project records we checked name no work in {name}. Some may be missing there.</p>}
          {works.length > 6 && (
            <details className="disclose disclose--inline fig-more">
              <summary>See the other {works.length - 6}</summary>
              <ul className="works disclose-body">
                {works.slice(6).map((work) => (
                  <li key={work.code}>
                    <div className="works-head"><h3>{work.title}</h3><span>{work.amount ? shortPeso(work.amount) : "No amount listed"}</span></div>
                    <p>Funding year {work.year}. {statusLine(work)}</p>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {works.length > 0 && <p className="fine">DPWH amounts are budgets. For local projects, they are the money committed.{seen > 0 && " Photos from DPWH and DILG project records, cropped to remove camera stamps."}</p>}
          <p className="built-ask">You can ask about this at your barangay assembly, held at least twice a year.</p>
          <RecordMetaGroup records={[...municipalRecords.map((record, index) => ({ label: `local projects ${["2026", "2025", "2022 to 2024"][index]}`, record })), { label: "DPWH contracts", record: dpwhRecord }, { label: "barangay assembly", record: officeDuties }]} />
        </div>
      </section>

      <section className="section" id="schools">
        <div className="container">
          <div className="section-head">
            <h2>
              {schools.length > 0
                ? `${schools.length} ${schools.length === 1 ? "school" : "schools"} in ${name}, SY ${SCHOOL_YEAR}`
                : `No DepEd school listed in ${name}, SY ${SCHOOL_YEAR}`}
            </h2>
            <Link className="text-link" href="/services/education#schools">See all Maddela schools <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          {schools.length > 0 ? (
            <ul className="works">
              {schools.map((school) => (
                <li key={school.schoolId}>
                  <div className="works-head">
                    <h3>{school.name}</h3>
                    <span>{format(school.enrollment.total)} {school.enrollment.total === 1 ? "learner" : "learners"}</span>
                  </div>
                  <p>{school.sector}, {offeringLabel(school.curricularOffering, school.level)}, {school.district}</p>
                  {school.districtNote && <p className="fine">{school.districtNote}</p>}
                </li>
              ))}
            </ul>
          ) : (
            <p>DepEd’s SY {SCHOOL_YEAR} list of formal basic education schools records none in {name}.</p>
          )}
          <RecordMeta record={schoolsRecord} />
        </div>
      </section>

      <section className="section section--wash" id="zonal-values">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>BIR land tax values in {name}: ₱{format(zonalBarangay.minValuePerSqm)} to ₱{format(zonalBarangay.maxValuePerSqm)} per square meter</h2>
              <p>Department Order {zonalRecord.data.departmentOrder}, effective {zonalEffectivityDate}. Tax floor for national BIR transfer taxes (capital gains, estate and donor’s tax), not a market selling price and not the municipal property tax (amilyar) assessment. Confirm with BIR RDO No. 16 in Cabarroguis before filing.</p>
            </div>
            <Link className="text-link" href="/services/tax-payments#zonal-values">Town-wide tax values <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <details className="disclose disclose--inline fig-more">
            <summary>See all {zonalRows.length} street and land tax values</summary>
            <div className="disclose-body">
              <div className="table-scroll" role="region" aria-label={`BIR land tax values in ${name}, scrolls sideways`} tabIndex={0}>
                <table>
                  <caption className="sr-only">BIR Department Order {zonalRecord.data.departmentOrder} land tax values in Barangay {name}</caption>
                  <thead>
                    <tr>
                      <th scope="col">Street or area</th>
                      <th scope="col">Land type</th>
                      <th scope="col" className="numeric">Value per sq m</th>
                    </tr>
                  </thead>
                  <tbody>
                    {zonalRows.map((entry) => (
                      <tr key={entry.row}>
                        <th scope="row">{zonalPlace(entry)}</th>
                        <td>{zonalLandType(entry.classification)}</td>
                        <td className="numeric">₱{format(entry.valuePerSqm)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </details>
          <DataLinks files={[{ id: "bir-zonal-values", label: "BIR land tax values" }]} />
          <RecordMeta record={zonalRecord} />
        </div>
      </section>

      <section className="section" id="health-facilities">
        <div className="container">
          <div className="section-head">
            <h2>
              {healthFacilities.length === 1
                ? `1 health facility in ${name} on DOH’s registry`
                : `${healthFacilities.length} health facilities in ${name} on DOH’s registry`}
            </h2>
            <Link className="text-link" href="/services/health#nhfr-facilities">See all Maddela health facilities <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <ul className="works">
            {healthFacilities.map((facility) => (
              <li key={facility.nhfrCode}>
                <div className="works-head">
                  <h3>{facility.name}</h3>
                  <span>{facility.ownership}</span>
                </div>
                <p>{healthFacilitySummary(facility)}</p>
                {facility.licenseValidityDate && facility.licenseValidityDate < healthRecord.data.asOf && (
                  <p className="fine">DOH’s registry still lists this facility as active with an earlier license date. Check if it is open before traveling.</p>
                )}
              </li>
            ))}
          </ul>
          <p className="fine">From the Department of Health National Health Facility Registry (NHFR). Phone numbers, opening hours and exact map points are not confirmed from this list.</p>
          <RecordMeta record={healthRecord} />
        </div>
      </section>
    </>
  );
}
