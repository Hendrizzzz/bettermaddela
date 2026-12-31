import type { WeatherConfigData } from "@/components/LiveWeather";
import { getRecord } from "@/data/civic";
import type { SourceRow, Spot } from "@/components/services/Parts";
import { CALENDAR_FILES } from "@/lib/calendar-ics";
import { atlas, SATELLITE_CREDIT, satelliteFrame } from "@/lib/atlas";
import { places } from "@/lib/barangays";
import { slugify } from "@/lib/slugify";

export interface Task { task: string; office?: string; href?: string }
interface Fees { birthMarriageDeath: number; cenomarCenodeath: number }

/** Server only: the reviewed records these pages read, cut down to what each page shows. */
export const row = (id: string, en: string, fil: string): SourceRow => {
  const { lastVerified, nextReviewOn } = getRecord(id);
  return { id, label: { en, fil }, checked: lastVerified, reviewBy: nextReviewOn };
};
const officesRow = row("local-office-duties-ra-7160", "offices", "mga opisina");
const town = getRecord<{ offices: { details: string }[] }>("maddela-lgu-office-contacts-2023").data;
const mayorEmail = town.offices[0].details.match(/[\w.]+@[\w.]+\w/)![0];
const taxes = getRecord<{ year: number; businessTax: { dueDates: string[]; mayChange: string }; propertyTax: { dueDates: string[]; rule: string; discount: string } }>("local-tax-due-dates-2027").data;
const taxRow = row("local-tax-due-dates-2027", "tax dates", "petsa ng buwis");
const cash = getRecord<{
  helpsWith: string[]; time: string; bringAlways: string[]; papers: { need: string; bring: string[] }[];
  where: { address: string; phone: string; email: string; hours: string };
}>("dswd-aics-cash-help-2026").data;
const cashRow = row("dswd-aics-cash-help-2026", "DSWD cash help", "tulong na pera ng DSWD");

const CARE_WORDS: Record<string, string> = {
  "Hospital, Level 1": "Hospital care", "Animal bite package": "Animal bites", "GAMOT outpatient medicines": "Medicines", "YAKAP clinic": "Check-ups",
  "Maternity care (birthing center)": "Giving birth", "Maternity care": "Giving birth", "Oral health package": "Dental care", "Malaria package": "Malaria", "TB treatment (DOTS)": "TB treatment",
};
const points = getRecord<{ places: Spot[] }>("maddela-place-points").data.places;
const spot = (wanted: string): Spot => {
  const { id, lat, lng } = points.find((point) => point.id === wanted)!;
  return { id, lat, lng };
};
const pointsRow = row("maddela-place-points", "map points", "mga punto sa mapa");
// Which places on the health list have a checked point. The others get their barangay from above.
const AT_POINT: Record<string, string> = { "Maddela District Hospital": "hospital", "Maddela Rural Health Unit": "health-unit" };

/** A search that was checked by hand to open the right place. */
const mapSearch = (words: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(words)}`;

const careWord = ({ name }: { name: string }) => CARE_WORDS[name] ?? name;

export const townHall = { spot: spot("town-hall"), source: pointsRow };
export const provinceMap = mapSearch("Quirino Provincial Capitol, Cabarroguis, Quirino");

export const serviceData = {
  mayorEmail,
  barangays: places.map(({ name, slug }) => ({ name, slug })).sort((a, b) => a.name.localeCompare(b.name)),
  certificates: () => {
    const psa = getRecord<{ services: { id: string; name: string; url: string; deliveredPesos: Fees; viewOnlinePesos?: Fees; deliveryOutsideManila: string }[] }>("psa-certificates-online-2026").data;
    const id = getRecord<{ place: string; days: string; hours: string; url: string }>("national-id-center-cabarroguis-2026").data;
    const nbi = getRecord<{ latitude: number; longitude: number; address: string; basicFeePesos: number; serviceCharge: string; bring: string[]; applyUrl: string; firstTimeJobSeekers: { url: string; alsoBring: string[] }; newSystem: { startsOn: string; noticeUrl: string } }>("nbi-clearance-santiago-2026").data;
    return {
      townHall: townHall.spot, psa: psa.services, id: { place: id.place, days: id.days, hours: id.hours, url: id.url },
      nbi: { lat: nbi.latitude, lng: nbi.longitude, address: nbi.address, fee: nbi.basicFeePesos, charge: nbi.serviceCharge, bring: nbi.bring, url: nbi.applyUrl, firstJob: nbi.firstTimeJobSeekers, startsOn: nbi.newSystem.startsOn, quietThrough: dayBefore(nbi.newSystem.startsOn), noticeUrl: nbi.newSystem.noticeUrl },
      sources: [officesRow, row("psa-certificates-online-2026", "PSA prices", "presyo ng PSA"), row("national-id-center-cabarroguis-2026", "National ID", "National ID"), row("nbi-clearance-santiago-2026", "NBI", "NBI"), pointsRow],
    };
  },
  business: () => ({ townHall: townHall.spot, dates: taxes.businessTax.dueDates, mayChange: taxes.businessTax.mayChange, calendar: CALENDAR_FILES.taxDates2027, sources: [officesRow, taxRow, pointsRow] }),
  "tax-payments": () => {
    const bir = getRecord<{
      departmentOrder: string;
      effectivityDate: string;
      summary: { minValuePerSqm: number; maxValuePerSqm: number; rowCount: number };
      barangays: { barangaySlug: string }[];
    }>("bir-zonal-values-maddela").data;
    return {
      ...taxes,
      calendar: CALENDAR_FILES.taxDates2027,
      townHall: townHall.spot,
      zonal: {
        minValuePerSqm: bir.summary.minValuePerSqm,
        maxValuePerSqm: bir.summary.maxValuePerSqm,
        rowCount: bir.summary.rowCount,
        departmentOrder: bir.departmentOrder,
        effectivityDate: bir.effectivityDate,
        barangayCount: bir.barangays.length,
      },
      sources: [officesRow, taxRow, row("bir-zonal-values-maddela", "BIR land tax values", "halaga ng lupa ng BIR"), pointsRow],
    };
  },
  health: () => {
    const care = getRecord<{
      facilities: { name: string; ownership: string; address: string; packages: { name: string; listedUntil?: string }[]; accreditedBeds?: number; accreditedUntil: string; openNotConfirmed?: boolean }[];
      list: { year: number; checkedOn: string };
    }>("maddela-philhealth-facilities-2026").data;
    const nhfr = getRecord<{
      asOf: string;
      summary: { totalFacilities: number; barangayHealthStations: number };
      facilities: {
        nhfrCode: string;
        name: string;
        facilityType: string;
        ownership: "Government" | "Private";
        barangay: string;
        streetAddress?: string;
        licenseValidityDate?: string;
      }[];
    }>("maddela-doh-nhfr-health-facilities-2026").data;
    return {
      list: { year: care.list.year, checkedOn: care.list.checkedOn },
      credit: SATELLITE_CREDIT,
      places: care.facilities.map(({ name, ownership, address, packages, accreditedBeds, accreditedUntil, openNotConfirmed }) => {
        const barangay = places.find((place) => address.includes(`${place.name},`))!;
        return {
          name, address, beds: accreditedBeds, until: accreditedUntil, isPublic: ownership === "Government", notOpen: openNotConfirmed === true,
          spot: AT_POINT[name] ? spot(AT_POINT[name]) : null,
          barangay: { name: barangay.name, slug: barangay.slug, frame: satelliteFrame(barangay.slug), d: atlas.barangays.find(({ slug }) => slug === barangay.slug)!.d },
          care: [...new Set(packages.map(careWord))],
          // Some packages end on another day than the place itself, or have no current date at all.
          laterCare: packages.filter(({ listedUntil }) => listedUntil && listedUntil !== accreditedUntil).map((item) => ({ name: careWord(item), until: item.listedUntil! })),
          undatedCare: packages.filter(({ listedUntil }) => !listedUntil).map(careWord),
        };
      }),
      nhfr: {
        asOf: nhfr.asOf,
        total: nhfr.summary.totalFacilities,
        bhsCount: nhfr.summary.barangayHealthStations,
        clinics: nhfr.facilities
          .filter((item) => item.facilityType === "Clinical Laboratory")
          .map(({ nhfrCode, name, barangay, streetAddress, licenseValidityDate }) => ({
            nhfrCode,
            name,
            barangay,
            barangaySlug: slugify(barangay),
            streetAddress: streetAddress ?? null,
            licenseValidityDate: licenseValidityDate ?? null,
          })),
        stations: nhfr.facilities
          .filter((item) => item.facilityType === "Barangay Health Station")
          .sort((a, b) => a.barangay.localeCompare(b.barangay))
          .map(({ nhfrCode, name, barangay }) => ({
            nhfrCode,
            name,
            barangay,
            barangaySlug: slugify(barangay),
          })),
      },
      freeCheckupsFrom: getRecord<{ startsOn: string }>("philhealth-changes-january-2027").data.startsOn,
      sources: [
        row("maddela-philhealth-facilities-2026", "PhilHealth lists", "mga listahan ng PhilHealth"),
        row("maddela-doh-nhfr-health-facilities-2026", "DOH health facility registry", "listahan ng mga health facility ng DOH"),
        row("philhealth-changes-january-2027", "check-up rule", "patakaran sa check-up"),
        pointsRow,
        row("maddela-satellite-image-2026-11-17", "satellite picture", "larawan mula sa itaas"),
      ],
    };
  },
  "social-services": () => {
    const pension = getRecord<{ monthlyPesos: number; who: string[]; bring: string[] }>("dswd-social-pension-seniors-2026").data;
    const gifts = getRecord<{ gifts: { age: number; pesos: number }[]; bring: string[]; withoutPrimaryId: string }>("senior-birthday-cash-gifts-ra-11982").data;
    const branches = getRecord<{ offices: { agency: string; address: string; details: string; latitude?: number; longitude?: number }[] }>("national-branch-offices-near-quirino-2026").data;
    return {
      townHall: townHall.spot, cashMap: mapSearch("PSWDO Quirino Province, Capitol Hills, Cabarroguis"),
      cash, pension: { pesos: pension.monthlyPesos, who: pension.who, bring: pension.bring }, gifts: gifts.gifts, giftBring: [...gifts.bring, gifts.withoutPrimaryId],
      branches: branches.offices.map(({ agency, address, details, latitude, longitude }) => ({
        agency, address, details,
        point: latitude && longitude ? { lat: latitude, lng: longitude } : null,
        search: agency === "PhilHealth" ? mapSearch("PhilHealth, MECC Bldg., National Highway, Villasis, Santiago City, Isabela") : null,
      })),
      sources: [officesRow, cashRow, row("dswd-social-pension-seniors-2026", "senior pension", "pensyon ng senior"), row("senior-birthday-cash-gifts-ra-11982", "birthday gifts", "regalo sa kaarawan"), row("national-branch-offices-near-quirino-2026", "PhilHealth and SSS", "PhilHealth at SSS"), row("national-emergency-hotlines-2026", "911", "911"), pointsRow],
    };
  },
  education: () => {
    const calendar = getRecord<{ events: { id: string; name: string; start: string; end: string; who?: string[] }[] }>("deped-school-calendar-2026-2027").data;
    const shown = ["term-3", "early-registration", "school-break", "enrollment"];
    const deped = getRecord<{
      schoolYear: string;
      summary: { totalSchools: number; publicSchools: number; privateSchools: number; barangaysWithAnySchool: number; totalLearners: number };
      enrollmentTrend: { schoolYear: string; totalLearners: number }[];
      schools: {
        schoolId: string;
        name: string;
        sector: "Public" | "Private";
        barangay: string;
        level: string;
        curricularOffering: string;
        district: string;
        districtNote?: string;
        enrollment: { total: number };
      }[];
    }>("maddela-deped-schools-sy2025-2026").data;
    const earliest = deped.enrollmentTrend[0];
    return {
      events: calendar.events.filter(({ id }) => shown.includes(id)),
      schoolsSummary: {
        schoolYear: deped.schoolYear,
        totalSchools: deped.summary.totalSchools,
        publicSchools: deped.summary.publicSchools,
        privateSchools: deped.summary.privateSchools,
        barangaysWithAnySchool: deped.summary.barangaysWithAnySchool,
        totalLearners: deped.summary.totalLearners,
        prevSchoolYear: earliest.schoolYear,
        prevLearners2023: earliest.totalLearners,
      },
      schools: [...deped.schools]
        .sort((a, b) => a.barangay.localeCompare(b.barangay) || (a.sector === b.sector ? 0 : a.sector === "Public" ? -1 : 1) || a.name.localeCompare(b.name))
        .map(({ schoolId, name, sector, barangay, level, curricularOffering, district, districtNote, enrollment }) => ({
          schoolId,
          name,
          sector,
          barangay,
          barangaySlug: slugify(barangay),
          level,
          offering: curricularOffering,
          district,
          hasDistrictNote: Boolean(districtNote),
          learners: enrollment.total,
        })),
      sources: [
        row("deped-school-calendar-2026-2027", "school dates", "petsa sa paaralan"),
        row("maddela-deped-schools-sy2025-2026", "Maddela schools", "mga paaralan sa Maddela"),
        cashRow,
      ],
    };
  },
  agriculture: () => {
    const crop = getRecord<{ asOf: string; minimumSquareMeters: number; maximumHectares: number; covers: string[] }>("free-crop-insurance-pcic-2026");
    return {
      townHall: townHall.spot, asOf: crop.data.asOf, until: crop.effectiveTo!, small: crop.data.minimumSquareMeters.toLocaleString("en-PH"), big: crop.data.maximumHectares, covers: crop.data.covers,
      sources: [officesRow, row("free-crop-insurance-pcic-2026", "crop insurance", "crop insurance"), pointsRow],
    };
  },
  "public-safety": () => {
    const links = getRecord<{ links: { id: string; url: string }[] }>("maddela-storm-warning-links").data.links;
    return {
      pagasa: links.find(({ id }) => id === "pagasa")!.url, hazard: links.find(({ id }) => id === "hazardhunter")!.url,
      sources: [row("national-emergency-hotlines-2026", "911 and 143", "911 at 143"), row("maddela-storm-warning-links", "warnings", "mga babala"), row("maddela-weather-config", "weather point", "lugar ng panahon")],
      weather: getRecord<WeatherConfigData>("maddela-weather-config").data,
    };
  },
  infrastructure: () => {
    const power = getRecord<{ phone: string }>("quirelco-maddela-branch-contact-2026").data;
    return { townHall: townHall.spot, phone: power.phone, sources: [officesRow, row("quirelco-maddela-branch-contact-2026", "QUIRELCO", "QUIRELCO"), pointsRow] };
  },
  environment: () => ({ sources: [officesRow] }),
};

export type ServiceData = { [Slug in Exclude<keyof typeof serviceData, "mayorEmail" | "barangays">]: ReturnType<(typeof serviceData)[Slug]> };

/** The day before a date, for wording that is true until that date comes. */
const dayBefore = (value: string) => new Date(Date.parse(`${value}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

export function servicesHome() {
  const duties = getRecord<{ barangay: Task[]; municipal: Task[] }>("local-office-duties-ra-7160").data;
  const vote = getRecord<{ registrationEnd: string; hours: string; localOffice: { email: string }; hearings: { applicationsTo: string; boardHearing: string }[]; holidayClosure: { firstDay: string; lastDay: string; notStated: string[]; nextHearingCountsFrom: string } }>("national-voter-registration-2026-2027").data;
  const only = ({ task, office, href }: Task): Task => ({ task, office, href });
  return {
    townHall: townHall.spot,
    barangays: serviceData.barangays,
    barangay: duties.barangay.map(only),
    municipal: duties.municipal.map(only),
    sources: [officesRow, pointsRow],
    voting: {
      calendar: CALENDAR_FILES.voterRegistration2027,
      until: vote.registrationEnd, email: vote.localOffice.email,
      hours: `${vote.hours.replace(" at local COMELEC offices and selected malls", "").replace(/\.$/, "")}.`,
      closedFrom: vote.holidayClosure.firstDay, closedThrough: vote.holidayClosure.lastDay, unsureDay: vote.holidayClosure.notStated[0],
      unsureHearing: vote.hearings.find(({ applicationsTo }) => applicationsTo === vote.holidayClosure.notStated[0])!.boardHearing,
      countsFrom: vote.holidayClosure.nextHearingCountsFrom, dayBefore: dayBefore(vote.holidayClosure.nextHearingCountsFrom),
      sources: [row("national-voter-registration-2026-2027", "voter registration", "pagpaparehistro ng botante")],
    },
  };
}
