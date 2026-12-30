import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Link from "next/link";
import { EnglishOnly } from "@/components/layout/EnglishOnly";
import { NextSteps } from "@/components/layout/NextSteps";
import { DataLinks } from "@/components/DataLinks";
import { RecordMeta, RecordMetaGroup } from "@/components/RecordMeta";
import { BarangayCouncil, type ListedOfficial } from "@/components/government/BarangayPeople";
import { landParts } from "@/components/maps/LandMap";
import { getRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT, satelliteFrame } from "@/lib/atlas";
import { historyRecord, householdRecord, pick, places } from "@/lib/barangays";
import { slugify } from "@/lib/slugify";
import { spots } from "@/lib/visit";
import { allWorks, dpwhRecord, municipalRecords } from "@/lib/works";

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
interface CoaYear { year: number; barangayCount: number; submittedCount: number; revenue: number; expenses: number }

const barangayRecord = getRecord<{ barangays: (Row & { name: string; classification: string; population: number })[] }>("barangay-dataset-2026q2");
const landRecord = getRecord<{ barangays: (Row & { sharePct: Record<string, number> })[] }>("maddela-land-cover-2021");
const officeDuties = getRecord("local-office-duties-ra-7160");
const officialsRecord = getRecord<{ officials: (ListedOfficial & { barangay: string })[] }>("maddela-barangay-officials-2026-dilg-bops");
const boundariesRecord = getRecord("maddela-barangay-boundaries-codab-2026-08");
const satelliteRecord = getRecord("maddela-satellite-image-2026-11-17");
const officesRecord = getRecord<{ offices: { office: string; details: string }[] }>("maddela-lgu-office-contacts-2023");
const coaRecord = getRecord<{ unit: string; series: CoaYear[] }>("maddela-coa-barangay-finances-2014-2025");
const schoolsRecord = getRecord<{ schoolYear: string; schools: SchoolEntry[] }>("maddela-deped-schools-sy2025-2026");
const healthRecord = getRecord<{ asOf: string; facilities: HealthFacilityEntry[] }>("maddela-doh-nhfr-health-facilities-2026");
const zonalRecord = getRecord<{
  departmentOrder: string;
  effectivityDate: string;
  legend: Record<string, string>;
  barangays: ZonalBarangaySummary[];
  rows: ZonalRow[];
}>("bir-zonal-values-maddela");

const format = (value: number) => value.toLocaleString("en-PH");
const SCHOOL_YEAR = schoolsRecord.data.schoolYear.replace("-", " to ");
const ZONAL_LEGEND_FIXES: Record<string, string> = {
  "Comemrcial Regular": "Commercial Regular",
  "Governmenrt Land": "Government Land",
};
const SCHOOL_WORDS: Record<string, string> = { "CHS": "CHS", "CS": "CS", "ES": "ES", "SPED": "SPED", "NHS": "NHS", "IS": "IS", "PS": "PS" };

function formatLongDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));
}
function formatMonth(value: string) {
  return new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value.slice(0, 10)}T00:00:00+08:00`));
}
const zonalEffectivityDate = formatLongDate(zonalRecord.data.effectivityDate);
const officialsMonth = formatMonth(officialsRecord.lastVerified);
const healthMonth = formatMonth(healthRecord.data.asOf);
const satelliteDate = formatLongDate("2026-11-17");

/** School names are printed in capitals; abbreviations stay in capitals. */
function schoolName(value: string) {
  if (value !== value.toUpperCase()) return value;
  return value.replace(/[\p{L}.'-]+/gu, (word) => SCHOOL_WORDS[word] ?? word.charAt(0) + word.slice(1).toLowerCase());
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

function healthFacilitySummary(item: HealthFacilityEntry) {
  const parts = [item.serviceCapability ? `${item.facilityType} (${item.serviceCapability})` : item.facilityType, item.ownership.toLowerCase()];
  if (item.bedCapacity) parts.push(`${item.bedCapacity} ${item.bedCapacity === 1 ? "bed" : "beds"}`);
  if (item.streetAddress) parts.push(item.streetAddress);
  const head = parts.join(", ");
  if (!item.licenseValidityDate) return head;
  return `${head}. DOH license valid until ${formatLongDate(item.licenseValidityDate)}.`;
}

/** The Office of the Municipal Mayor, from its reviewed contact line. */
const mayorOffice = officesRecord.data.offices.find((entry) => entry.office === "Office of the Municipal Mayor");
const mayor = { office: mayorOffice?.office ?? "Office of the Municipal Mayor", email: mayorOffice?.details.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0] ?? null };

const coaLast = coaRecord.data.series[coaRecord.data.series.length - 1];
const coaFirst = coaRecord.data.series[0];

export function generateStaticParams() {
  return barangayRecord.data.barangays.map((barangay) => ({ slug: slugify(barangay.name) }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const barangay = barangayRecord.data.barangays.find((item) => slugify(item.name) === slug);
  if (!barangay) return { title: "Barangay not found" };
  const title = `Barangay ${barangay.name}`;
  const description = `${format(barangay.population)} people live here (2024 census). See its officials, clinics, schools, land and public works.`;
  const images = [{ url: `/assets/images/share/${slug}.jpg`, width: 1200, height: 630, alt: `${title} seen from space, with its boundary drawn in white` }];
  return {
    title,
    description,
    openGraph: { type: "website", siteName: "BetterMaddela", locale: "en_PH", url: "./", title, description, images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

/** Five kinds of land, named the way the land cover page names them. */
const LAND_NAMES: Record<string, string> = {
  "trees, orchards included": "Tree cover, orchards included",
  farmland: "Cropland",
  "grass and bare ground": "Grass and bare ground",
  "rivers and ponds": "River and water",
  "houses and roads": "Built-up",
};

export default async function BarangayDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const barangay = barangayRecord.data.barangays.find((item) => slugify(item.name) === slug);
  if (!barangay) notFound();
  const { name, psgcCode, population, classification } = barangay;

  const past = pick(historyRecord.data.barangays, psgcCode).population;
  const firstYear = historyRecord.data.referenceDates[0].slice(0, 4);
  const lastYear = historyRecord.data.referenceDates[historyRecord.data.referenceDates.length - 1].slice(0, 4);
  const change = population - past[0];
  const homes = pick(householdRecord.data.barangays, psgcCode);
  const homesYear = householdRecord.data.referenceDate.slice(0, 4);
  const landRow = landRecord.data.barangays.find((entry) => entry.psgcCode === psgcCode);
  const land = landRow ? landParts(landRow.sharePct) : [];
  const works = allWorks.filter((work) => work.barangay === slug);
  const workYears = works.map((work) => work.year);
  const officials = officialsRecord.data.officials.filter((entry) => slugify(entry.barangay) === slug);
  const schools = schoolsRecord.data.schools
    .filter((entry) => entry.barangayPsgcCode === psgcCode)
    .sort((a, b) => (a.sector === b.sector ? 0 : a.sector === "Public" ? -1 : 1) || a.name.localeCompare(b.name));
  const healthFacilities = healthRecord.data.facilities
    .filter((entry) => entry.barangayPsgcCode === psgcCode)
    .sort((a, b) => a.name.localeCompare(b.name));
  const zonalBarangay = zonalRecord.data.barangays.find((entry) => entry.barangaySlug === slug);
  const zonalRows = zonalRecord.data.rows.filter((entry) => entry.barangaySlug === slug);

  const here = spots.filter((spot) => spot.slug === slug);
  const outline = places.find((entry) => entry.slug === slug)!;
  const [left, top, right, bottom] = satelliteFrame(slug);
  const [lng, lat] = outline.geo;
  const hasMayor = mayorOffice?.details.includes(name);
  const lede = `${classification} barangay.${hasMayor ? ` The ${mayor.office} is here.` : ""}`;

  return (
    <>
      <section className="page-header brgy-head" data-r="">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <span><Link href="/">Home</Link><span aria-hidden="true">/</span></span>
            <span><Link href="/barangays">Barangays</Link><span aria-hidden="true">/</span></span>
            <span><span aria-current="page">{name}</span></span>
          </nav>
          <div className="brgy-head-grid">
            <div>
              <h1 className="rise"><span className="sr-only">Barangay </span>{name}</h1>
              <EnglishOnly />
              <p className="page-header-desc rise" style={{ "--i": 1 } as React.CSSProperties}>{lede}</p>
              <div className="kpis">
                <div><b data-count={population}>{format(population)}</b><span>People, {lastYear}</span></div>
                <div><b data-count={homes.households}>{format(homes.households)}</b><span>Households, {homesYear}</span></div>
                <div>
                  <b data-count={Math.abs(change)}>{change > 0 ? "+" : change < 0 ? "−" : ""}{format(Math.abs(change))}</b>
                  <span>{change > 0 ? "More" : change < 0 ? "Fewer" : "The same number of"} people than in {firstYear} ({format(past[0])})</span>
                </div>
              </div>
              <div className="brgy-locator">
                <svg viewBox={`20 20 ${atlas.width - 40} ${atlas.height - 40}`} role="img" aria-label={`Where ${name} is in Maddela`}>
                  <path className="loc-town" d={atlas.outline} />
                  {places.map((entry) => <path key={entry.slug} className="loc-line" d={entry.d} />)}
                  <path className="loc-here" d={outline.d} />
                  {outline.ring > 0 && <circle className="loc-ring" cx={outline.center[0]} cy={outline.center[1]} r={outline.ring} />}
                </svg>
                <p>
                  {name} in Maddela.{" "}
                  <a href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noreferrer">See the area in Google Maps<span className="sr-only"> (opens in a new tab; shows the barangay area, not the hall)</span></a>
                </p>
              </div>
            </div>
            <figure className="brgy-photo rise" style={{ "--i": 2 } as React.CSSProperties}>
              <div>
                <img src={`/assets/images/satellite/barangay-${slug}.webp`} alt={`Barangay ${name} seen from space, with its boundary drawn in white`} width={1080} height={720} />
                <svg viewBox={`${left} ${top} ${right - left} ${bottom - top}`} preserveAspectRatio="none" aria-hidden="true" focusable="false"><path d={outline.d} vectorEffect="non-scaling-stroke" /></svg>
              </div>
              <figcaption>{name} from space, {satelliteDate}. {SATELLITE_CREDIT}. The line is a simplified boundary, not a survey.</figcaption>
            </figure>
          </div>
          {here.length > 0 && (
            <p className="brgy-visit">Places to see here: {here.map((spot, index) => <span key={spot.name}>{index > 0 && " and "}<Link href={`/visit#${slugify(spot.name)}`}>{spot.name}</Link></span>)}</p>
          )}
        </div>
      </section>

      <section className="section brgy-officials" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Barangay officials</h2>
              <p>DILG Barangay Officials Profiling System, {officialsMonth}. Elected in October 2023; a 2026 law moved the next election to November 13, 2028.</p>
            </div>
            <Link className="text-link" href="/government/barangay-officials">All {format(officialsRecord.data.officials.length)} officials <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <BarangayCouncil officials={officials} name={name} mayor={mayor} />
          <RecordMetaGroup records={[{ label: `DILG list of barangay officials, ${officialsMonth}`, record: officialsRecord }, { label: "who sits in a Sangguniang Barangay", record: officeDuties }, { label: "municipal office email", record: officesRecord }]} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container brgy-panels">
          <section className="brgy-panel" id="schools" data-r="">
            <h2>Clinics and schools here</h2>
            <div id="health-facilities">
              <h3 className="sr-only">Health facilities on DOH’s registry: {healthFacilities.length}</h3>
              {healthFacilities.length > 0 ? (
                <ul className="works facil">
                  {healthFacilities.map((facility) => (
                    <li key={facility.nhfrCode}>
                      <i className="bi bi-heart-pulse" aria-hidden="true" />
                      <div>
                        <b>{facility.name}</b>
                        <span>{healthFacilitySummary(facility)}</span>
                        {facility.licenseValidityDate && facility.licenseValidityDate < healthRecord.data.asOf && (
                          <span className="facil-warn">DOH’s registry still lists this facility as active with an earlier license date. Check if it is open before traveling.</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              ) : <p className="facil-none">DOH’s registry lists no health facility in {name}. <Link href="/services/health#nhfr-facilities">See every health facility in Maddela</Link>.</p>}
            </div>
            <h3 className="sr-only">Schools, SY {SCHOOL_YEAR}: {schools.length}</h3>
            {schools.length > 0 ? (
              <ul className="facil facil-schools">
                {schools.map((school) => (
                  <li key={school.schoolId}>
                    <i className="bi bi-mortarboard" aria-hidden="true" />
                    <div>
                      <b>{schoolName(school.name)}</b>
                      <span>{school.level}, {school.sector.toLowerCase()}, {format(school.enrollment.total)} {school.enrollment.total === 1 ? "learner" : "learners"}</span>
                      {school.districtNote && <span className="facil-warn">{school.districtNote}</span>}
                    </div>
                  </li>
                ))}
              </ul>
            ) : <p className="facil-none">DepEd’s list for school year {SCHOOL_YEAR} records no school in {name}. <Link href="/services/education#schools">See the nearest of Maddela’s schools</Link>.</p>}
            <p className="fine">DOH National Health Facility Registry, {healthMonth}. DepEd school list, school year {SCHOOL_YEAR}. Phone numbers, opening hours and exact map points are not confirmed from these lists.</p>
            <RecordMetaGroup records={[{ label: "health facilities", record: healthRecord }, { label: "schools", record: schoolsRecord }]} />
          </section>

          <section className="brgy-panel" data-r="">
            <h2>What the land is used for</h2>
            {land.length > 0 ? (
              <>
                <p className="brgy-sub">Share of the barangay’s area, 2021, read from satellite images.</p>
                <div className="lcbar" role="img" aria-label={`Land cover in 2021: ${land.map((part) => `${LAND_NAMES[part.label] ?? part.label}, ${part.value.toFixed(0)} percent`).join("; ")}`}>
                  {land.filter((part) => part.value > 0).map((part, index) => <i key={part.label} className={`grow-x tone-${part.tone}`} style={{ "--i": index, flexGrow: part.value } as React.CSSProperties} />)}
                </div>
                <ul className="lckeys" aria-hidden="true">
                  {land.filter((part) => part.value >= 0.5).map((part) => (
                    <li key={part.label}><i className={`tone-${part.tone}`} /><b>{part.value.toFixed(0)}%</b><span>{LAND_NAMES[part.label] ?? part.label}</span></li>
                  ))}
                </ul>
              </>
            ) : <p className="brgy-sub">No land cover reading is recorded for {name}. <Link href="/statistics">See land cover for the whole town</Link>.</p>}
            <p className="fine">© ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium. CC BY 4.0.</p>
            <RecordMetaGroup records={[{ label: "land in 2021", record: landRecord }, { label: "boundaries", record: boundariesRecord }, { label: "satellite image", record: satelliteRecord }]} />

            <h2 className="brgy-panel-next">{works.length ? `${works.length} public ${works.length === 1 ? "work" : "works"} on record` : "No public works on record"}</h2>
            <p className="brgy-sub">
              {works.length
                ? <>Roads, buildings and water works in {name}, funding years {Math.min(...workYears)}{Math.max(...workYears) !== Math.min(...workYears) && ` to ${Math.max(...workYears)}`}.</>
                : <>The project records we checked name no work in {name}. Some may be missing; the map shows every work with a place.</>}
            </p>
            <Link className="btn btn-secondary btn-sm brgy-btn" href={`/projects?barangay=${slug}`}>See them on the map <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            <p className="fine">You can ask about these at your barangay assembly, held at least twice a year.</p>
            <RecordMetaGroup records={[...municipalRecords.map((record, index) => ({ label: `local projects ${["2026", "2025", "2022 to 2024"][index]}`, record })), { label: "DPWH contracts", record: dpwhRecord }, { label: "barangay assembly", record: officeDuties }]} />
          </section>
        </div>
      </section>

      <section className="section">
        <div className="container brgy-panels">
          <section className="brgy-panel" id="zonal-values" data-r="">
            <h2>BIR land tax values</h2>
            {zonalBarangay ? (
              <>
                <p className="brgy-figure">₱{format(zonalBarangay.minValuePerSqm)}{zonalBarangay.maxValuePerSqm !== zonalBarangay.minValuePerSqm && <> to ₱{format(zonalBarangay.maxValuePerSqm)}</>} <span>per square meter in {name}, effective {zonalEffectivityDate}</span></p>
                <p className="brgy-sub">BIR Department Order {zonalRecord.data.departmentOrder}. The floor for national transfer taxes (capital gains, estate and donor’s tax), not a selling price and not the municipal property tax (amilyar). Confirm with BIR RDO No. 16 in Cabarroguis before filing.</p>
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
              </>
            ) : (
              <p className="brgy-sub">BIR Department Order {zonalRecord.data.departmentOrder} lists no value for {name}. Ask BIR RDO No. 16 in Cabarroguis, or <Link href="/services/tax-payments#zonal-values">see the town-wide values</Link>.</p>
            )}
            <Link className="text-link" href="/services/tax-payments#zonal-values">Town-wide land tax values <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            <DataLinks files={[{ id: "bir-zonal-values", label: "BIR land tax values" }]} />
            <RecordMeta record={zonalRecord} />
          </section>

          <section className="brgy-panel" id="accounts" data-r="">
            <h2>Barangay money</h2>
            <p className="brgy-figure">₱{(coaLast.revenue / 1000).toFixed(1)} million <span>revenue of all {coaLast.barangayCount} barangays together, {coaLast.year}</span></p>
            <p className="brgy-sub">
              The Commission on Audit publishes the accounts of Maddela’s barangays only as one combined total, {coaFirst.year} to {coaLast.year}. {name}’s own budget and accounts are not in these reports. Ask the barangay hall for its budget, or see the combined accounts year by year.
            </p>
            <Link className="text-link" href="/budget#barangay-books">Combined barangay accounts <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            <DataLinks files={[{ id: "barangay-accounts", label: "combined barangay accounts" }]} />
            <RecordMeta record={coaRecord} />
          </section>
        </div>
      </section>

      <NextSteps items={[
        { href: "/services", title: "Barangay clearance and other papers", text: "Which office issues what" },
        { href: "/barangays", title: "Compare with other barangays", text: `All ${barangayRecord.data.barangays.length}, by population` },
        { href: "/faq#wrong", title: "Something wrong on this page?", text: "Report a correction" },
      ]} />
    </>
  );
}
