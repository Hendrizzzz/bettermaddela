import { getRecord } from "@/data/civic";
import type { SourceRow } from "@/components/services/Parts";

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
const careWord = ({ name }: { name: string }) => CARE_WORDS[name] ?? name;

export const serviceData = {
  mayorEmail,
  certificates: () => {
    const psa = getRecord<{ services: { id: string; name: string; url: string; deliveredPesos: Fees; viewOnlinePesos?: Fees; deliveryOutsideManila: string }[] }>("psa-certificates-online-2026").data;
    const id = getRecord<{ place: string; days: string; hours: string }>("national-id-center-cabarroguis-2026").data;
    const nbi = getRecord<{ address: string; basicFeePesos: number; serviceCharge: string; bring: string[]; applyUrl: string; firstTimeJobSeekers: { url: string; alsoBring: string[] } }>("nbi-clearance-santiago-2026").data;
    return {
      psa: psa.services, id: { place: id.place, days: id.days, hours: id.hours },
      nbi: { address: nbi.address, fee: nbi.basicFeePesos, charge: nbi.serviceCharge, bring: nbi.bring, url: nbi.applyUrl, firstJob: nbi.firstTimeJobSeekers },
      sources: [officesRow, row("psa-certificates-online-2026", "PSA prices", "presyo ng PSA"), row("national-id-center-cabarroguis-2026", "National ID", "National ID"), row("nbi-clearance-santiago-2026", "NBI", "NBI")],
    };
  },
  business: () => ({ dates: taxes.businessTax.dueDates, mayChange: taxes.businessTax.mayChange, sources: [officesRow, taxRow] }),
  "tax-payments": () => ({ ...taxes, sources: [officesRow, taxRow] }),
  health: () => {
    const care = getRecord<{
      facilities: { name: string; ownership: string; address: string; packages: { name: string; listedUntil?: string }[]; accreditedBeds?: number; accreditedUntil: string }[];
      list: { year: number; checkedOn: string };
    }>("maddela-philhealth-facilities-2026").data;
    return {
      list: { year: care.list.year, checkedOn: care.list.checkedOn },
      places: care.facilities.map(({ name, ownership, address, packages, accreditedBeds, accreditedUntil }) => ({
        name, address, beds: accreditedBeds, until: accreditedUntil, isPublic: ownership === "Government",
        care: [...new Set(packages.map(careWord))],
        // Some packages end on another day than the place itself, or have no current date at all.
        laterCare: packages.filter(({ listedUntil }) => listedUntil && listedUntil !== accreditedUntil).map((item) => ({ name: careWord(item), until: item.listedUntil! })),
        undatedCare: packages.filter(({ listedUntil }) => !listedUntil).map(careWord),
      })),
      freeCheckupsFrom: getRecord<{ startsOn: string }>("philhealth-changes-january-2027").data.startsOn,
      sources: [row("maddela-philhealth-facilities-2026", "PhilHealth lists", "mga listahan ng PhilHealth"), row("philhealth-changes-january-2027", "check-up rule", "patakaran sa check-up")],
    };
  },
  "social-services": () => {
    const pension = getRecord<{ monthlyPesos: number; who: string[]; bring: string[] }>("dswd-social-pension-seniors-2026").data;
    const gifts = getRecord<{ gifts: { age: number; pesos: number }[]; bring: string[]; withoutPrimaryId: string }>("senior-birthday-cash-gifts-ra-11982").data;
    const branches = getRecord<{ offices: { agency: string; address: string; details: string }[] }>("national-branch-offices-near-quirino-2026").data;
    return {
      cash, pension: { pesos: pension.monthlyPesos, who: pension.who, bring: pension.bring }, gifts: gifts.gifts, giftBring: [...gifts.bring, gifts.withoutPrimaryId],
      branches: branches.offices.map(({ agency, address, details }) => ({ agency, address, details })),
      sources: [officesRow, cashRow, row("dswd-social-pension-seniors-2026", "senior pension", "pensyon ng senior"), row("senior-birthday-cash-gifts-ra-11982", "birthday gifts", "regalo sa kaarawan"), row("national-branch-offices-near-quirino-2026", "PhilHealth and SSS", "PhilHealth at SSS"), row("national-emergency-hotlines-2026", "911", "911")],
    };
  },
  education: () => {
    const calendar = getRecord<{ events: { id: string; name: string; start: string; end: string; who?: string[] }[] }>("deped-school-calendar-2026-2027").data;
    const shown = ["term-3", "early-registration", "school-break", "enrollment"];
    return { events: calendar.events.filter(({ id }) => shown.includes(id)), sources: [row("deped-school-calendar-2026-2027", "school dates", "petsa sa paaralan"), cashRow] };
  },
  agriculture: () => {
    const crop = getRecord<{ asOf: string; minimumSquareMeters: number; maximumHectares: number; covers: string[] }>("free-crop-insurance-pcic-2026");
    return {
      asOf: crop.data.asOf, until: crop.effectiveTo!, small: crop.data.minimumSquareMeters.toLocaleString("en-PH"), big: crop.data.maximumHectares, covers: crop.data.covers,
      sources: [officesRow, row("free-crop-insurance-pcic-2026", "crop insurance", "crop insurance")],
    };
  },
  "public-safety": () => {
    const links = getRecord<{ links: { id: string; url: string }[] }>("maddela-storm-warning-links").data.links;
    return {
      pagasa: links.find(({ id }) => id === "pagasa")!.url, hazard: links.find(({ id }) => id === "hazardhunter")!.url,
      sources: [row("national-emergency-hotlines-2026", "911 and 143", "911 at 143"), row("maddela-storm-warning-links", "warnings", "mga babala")],
    };
  },
  infrastructure: () => {
    const power = getRecord<{ phone: string }>("quirelco-maddela-branch-contact-2026").data;
    return { phone: power.phone, sources: [officesRow, row("quirelco-maddela-branch-contact-2026", "QUIRELCO", "QUIRELCO")] };
  },
  environment: () => ({ sources: [officesRow] }),
};

export type ServiceData = { [Slug in Exclude<keyof typeof serviceData, "mayorEmail">]: ReturnType<(typeof serviceData)[Slug]> };

/** The day before a date, for wording that is true until that date comes. */
const dayBefore = (value: string) => new Date(Date.parse(`${value}T00:00:00Z`) - 86_400_000).toISOString().slice(0, 10);

export function servicesHome() {
  const duties = getRecord<{ barangay: Task[]; municipal: Task[] }>("local-office-duties-ra-7160").data;
  const vote = getRecord<{ registrationEnd: string; hours: string; localOffice: { email: string }; hearings: { applicationsTo: string; boardHearing: string }[]; holidayClosure: { firstDay: string; lastDay: string; notStated: string[]; nextHearingCountsFrom: string } }>("national-voter-registration-2026-2027").data;
  const only = ({ task, office, href }: Task): Task => ({ task, office, href });
  return {
    barangay: duties.barangay.map(only),
    municipal: duties.municipal.map(only),
    sources: [officesRow],
    voting: {
      until: vote.registrationEnd, email: vote.localOffice.email,
      hours: `${vote.hours.replace(" at local COMELEC offices and selected malls", "").replace(/\.$/, "")}.`,
      closedFrom: vote.holidayClosure.firstDay, closedThrough: vote.holidayClosure.lastDay, unsureDay: vote.holidayClosure.notStated[0],
      unsureHearing: vote.hearings.find(({ applicationsTo }) => applicationsTo === vote.holidayClosure.notStated[0])!.boardHearing,
      countsFrom: vote.holidayClosure.nextHearingCountsFrom, dayBefore: dayBefore(vote.holidayClosure.nextHearingCountsFrom),
      sources: [row("national-voter-registration-2026-2027", "voter registration", "pagpaparehistro ng botante")],
    },
  };
}
