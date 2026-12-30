import { getRecord } from "@/data/civic";
import { SITE_URL } from "@/lib/site";

const CRLF = "\r\n";
const MAX_LINE_OCTETS = 75;
const UTF8_ENCODER = new TextEncoder();
const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;
const CONTROL_CHARS_PATTERN = /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g;

const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

const UID_HOST = new URL(SITE_URL).hostname;

export const ICS_PRODID = "-//BetterMaddela//Civic Calendar//EN";

export interface CalendarFileMeta {
  readonly id: "tax-dates-2027" | "voter-registration-2027";
  readonly filename: string;
  readonly href: string;
  readonly url: string;
  readonly recordId: string;
  readonly serviceHref: string;
  readonly sourceHref: string;
  readonly label: { readonly en: string; readonly fil: string };
  readonly description: { readonly en: string; readonly fil: string };
}

/**
 * Lightweight, JSON-serializable metadata for static `.ics` downloads.
 * Note for UI components: this module also exports server builders backed by
 * `@/data/civic`, so Server Components should import `CALENDAR_FILES` and pass
 * the needed entry as props to Client Components.
 */
export const CALENDAR_FILES = {
  taxDates2027: {
    id: "tax-dates-2027",
    filename: "maddela-tax-dates-2027.ics",
    href: "/calendar/maddela-tax-dates-2027.ics",
    url: `${SITE_URL}/calendar/maddela-tax-dates-2027.ics`,
    recordId: "local-tax-due-dates-2027",
    serviceHref: "/services/tax-payments/",
    sourceHref: "/sources/#record-local-tax-due-dates-2027",
    label: {
      en: "Add 2027 tax due dates to calendar (.ics)",
      fil: "Idagdag ang mga petsa ng buwis sa 2027 sa kalendaryo (.ics)",
    },
    description: {
      en: "Eight 2027 business and real property tax dates from Republic Act No. 7160. Confirm with the municipal treasurer before paying.",
      fil: "Walong petsa sa 2027 para sa business tax at amilyar mula sa Republic Act No. 7160. Magtanong muna sa municipal treasurer bago magbayad.",
    },
  },
  voterRegistration2027: {
    id: "voter-registration-2027",
    filename: "maddela-voter-registration-2027.ics",
    href: "/calendar/maddela-voter-registration-2027.ics",
    url: `${SITE_URL}/calendar/maddela-voter-registration-2027.ics`,
    recordId: "national-voter-registration-2026-2027",
    serviceHref: "/services/#vote",
    sourceHref: "/sources/#record-national-voter-registration-2026-2027",
    label: {
      en: "Add 2027 voter registration dates to calendar (.ics)",
      fil: "Idagdag ang mga petsa ng pagpaparehistro ng botante sa 2027 sa kalendaryo (.ics)",
    },
    description: {
      en: "COMELEC registration deadline and 2027 ERB hearing dates for the May 2028 elections. Confirm with COMELEC Maddela before going.",
      fil: "Huling araw ng pagpaparehistro sa COMELEC at mga petsa ng ERB hearing sa 2027 para sa halalan sa Mayo 2028. Magtanong muna sa COMELEC Maddela bago pumunta.",
    },
  },
} as const satisfies Record<string, CalendarFileMeta>;

export interface IcsEvent {
  uid: string;
  dtstamp: string;
  /** All-day start date in ISO YYYY-MM-DD format (inclusive). */
  date: string;
  /** Optional all-day end date in ISO YYYY-MM-DD format (exclusive per RFC 5545). Defaults to next day. */
  endDateExclusive?: string;
  summary: string;
  description: string;
  url?: string;
  location?: string;
  transp?: "TRANSPARENT" | "OPAQUE";
}

export interface IcsCalendarInput {
  name: string;
  description?: string;
  prodId?: string;
  events: readonly IcsEvent[];
}

interface LocalTaxDueDatesData {
  year: number;
  businessTax: {
    dueDates: string[];
    rule: string;
    mayChange: string;
    section: string;
  };
  propertyTax: {
    dueDates: string[];
    rule: string;
    discount: string;
    section: string;
  };
  limitations: string;
}

interface VoterRegistrationData {
  scope: string;
  registrationStart: string;
  registrationEnd: string;
  hours: string;
  hearings: {
    applicationsFrom: string;
    applicationsTo: string;
    boardHearing: string;
  }[];
  localOffice: {
    office: string;
    email: string;
  };
  holidayClosure?: {
    firstDay: string;
    lastDay: string;
    notStated: string[];
    nextHearingCountsFrom: string;
  };
  limitations: string;
}

function parseIsoDateParts(isoDate: string): { year: number; month: number; day: number } {
  const match = ISO_DATE_PATTERN.exec(isoDate);
  if (!match) {
    throw new Error(`Invalid ISO date (expected YYYY-MM-DD): ${isoDate}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const probe = new Date(Date.UTC(year, month - 1, day));
  if (
    probe.getUTCFullYear() !== year ||
    probe.getUTCMonth() !== month - 1 ||
    probe.getUTCDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: ${isoDate}`);
  }
  return { year, month, day };
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

function pad4(value: number): string {
  return String(value).padStart(4, "0");
}

function ensureSentence(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?]$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function formatReadableDate(isoDate: string): string {
  const { year, month, day } = parseIsoDateParts(isoDate);
  return `${SHORT_MONTHS[month - 1]} ${day}, ${year}`;
}

/** Format an ISO YYYY-MM-DD date as RFC 5545 VALUE=DATE (YYYYMMDD). */
export function formatIcsDate(isoDate: string): string {
  const { year, month, day } = parseIsoDateParts(isoDate);
  return `${pad4(year)}${pad2(month)}${pad2(day)}`;
}

/** Add whole days to an ISO YYYY-MM-DD date using pure UTC calendar math. */
export function addDaysIso(isoDate: string, days: number): string {
  const { year, month, day } = parseIsoDateParts(isoDate);
  const shifted = new Date(Date.UTC(year, month - 1, day + days));
  return `${pad4(shifted.getUTCFullYear())}-${pad2(shifted.getUTCMonth() + 1)}-${pad2(shifted.getUTCDate())}`;
}

/** Build a deterministic UTC DTSTAMP (YYYYMMDDT000000Z) from a civic record verification date. */
export function formatIcsDtstamp(isoDate: string): string {
  return `${formatIcsDate(isoDate)}T000000Z`;
}

/** Escape an RFC 5545 TEXT property value (Section 3.3.11). */
export function escapeIcsText(value: string): string {
  return value
    .replace(/\r\n|\r/g, "\n")
    .replace(CONTROL_CHARS_PATTERN, "")
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\n/g, "\\n");
}

/**
 * Fold a single RFC 5545 content line at `maxOctets` UTF-8 bytes (default 75).
 * Iterates over Unicode scalar values so multi-byte UTF-8 sequences and
 * surrogate pairs are never split across fold boundaries.
 */
export function foldIcsLine(line: string, maxOctets = MAX_LINE_OCTETS): string {
  if (maxOctets < 5) {
    throw new Error(`maxOctets must be at least 5 to fit a space and a 4-byte UTF-8 scalar, got ${maxOctets}`);
  }
  if (UTF8_ENCODER.encode(line).length <= maxOctets) {
    return line;
  }

  const lines: string[] = [];
  let current = "";
  let currentBytes = 0;

  for (const char of line) {
    const charBytes = UTF8_ENCODER.encode(char).length;
    if (currentBytes > 0 && currentBytes + charBytes > maxOctets) {
      lines.push(current);
      current = ` ${char}`;
      currentBytes = 1 + charBytes;
    } else {
      current += char;
      currentBytes += charBytes;
    }
  }

  if (current.length > 0) {
    lines.push(current);
  }

  return lines.join(CRLF);
}

/** Build a complete RFC 5545 VCALENDAR document with strict CRLF line endings and 75-octet folding. */
export function buildIcsCalendar(calendar: IcsCalendarInput): string {
  const seenUids = new Set<string>();
  const rawLines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${calendar.prodId ?? ICS_PRODID}`,
    "CALSCALE:GREGORIAN",
    `X-WR-CALNAME:${escapeIcsText(calendar.name)}`,
  ];

  if (calendar.description) {
    rawLines.push(`X-WR-CALDESC:${escapeIcsText(calendar.description)}`);
  }

  for (const event of calendar.events) {
    if (!event.uid || /[\r\n\s]/.test(event.uid)) {
      throw new Error(`Invalid ICS UID: ${JSON.stringify(event.uid)}`);
    }
    if (seenUids.has(event.uid)) {
      throw new Error(`Duplicate ICS UID: ${event.uid}`);
    }
    seenUids.add(event.uid);

    const startDate = formatIcsDate(event.date);
    const endDate = formatIcsDate(event.endDateExclusive ?? addDaysIso(event.date, 1));

    rawLines.push(
      "BEGIN:VEVENT",
      `UID:${event.uid}`,
      `DTSTAMP:${event.dtstamp}`,
      `DTSTART;VALUE=DATE:${startDate}`,
      `DTEND;VALUE=DATE:${endDate}`,
      `SUMMARY:${escapeIcsText(event.summary)}`,
      `DESCRIPTION:${escapeIcsText(event.description)}`,
    );

    if (event.url) {
      rawLines.push(`URL:${event.url}`);
    }
    if (event.location) {
      rawLines.push(`LOCATION:${escapeIcsText(event.location)}`);
    }
    rawLines.push(`TRANSP:${event.transp ?? "TRANSPARENT"}`);
    rawLines.push("END:VEVENT");
  }

  rawLines.push("END:VCALENDAR");

  return `${rawLines.map((line) => foldIcsLine(line)).join(CRLF)}${CRLF}`;
}

/** Build the 2027 Maddela local business and real property tax calendar from `local-tax-due-dates-2027`. */
export function buildTaxDatesIcs(): string {
  const record = getRecord<LocalTaxDueDatesData>(CALENDAR_FILES.taxDates2027.recordId);
  const { year, businessTax, propertyTax, limitations } = record.data;
  const dtstamp = formatIcsDtstamp(record.lastVerified);
  const serviceUrl = `${SITE_URL}${CALENDAR_FILES.taxDates2027.serviceHref}`;
  const businessUrl = `${SITE_URL}/services/business/`;
  const sourceUrl = `${SITE_URL}${CALENDAR_FILES.taxDates2027.sourceHref}`;

  const businessLabels = [`annual or Q1 ${year}`, `Q2 ${year}`, `Q3 ${year}`, `Q4 ${year}`];
  const propertyLabels = [`Q1 ${year}`, `Q2 ${year}`, `Q3 ${year}`, `Q4 ${year}`];

  const events: IcsEvent[] = [
    ...businessTax.dueDates.map((date, index): IcsEvent => {
      const period = businessLabels[index] ?? `part ${index + 1} ${year}`;
      return {
        uid: `tax-business-${date}@${UID_HOST}`,
        dtstamp,
        date,
        summary: `Maddela business tax due date (${period})`,
        description: [
          `${ensureSentence(businessTax.rule)} ${ensureSentence(businessTax.mayChange)}`,
          `Basis: Republic Act No. 7160 (Local Government Code of 1991), ${businessTax.section}.`,
          "Important: The Sangguniang Bayan may extend or change local tax dates, so confirm with the Municipal Treasurer before paying.",
          `Limits: ${ensureSentence(limitations)}`,
          `BetterMaddela is an independent volunteer civic-information project, not an official government system. Last checked: ${record.lastVerified}.`,
          `Service guide: ${serviceUrl}`,
          `Business permits: ${businessUrl}`,
          `Sources: ${sourceUrl}`,
        ].join("\n"),
        url: serviceUrl,
      };
    }),
    ...propertyTax.dueDates.map((date, index): IcsEvent => {
      const period = propertyLabels[index] ?? `part ${index + 1} ${year}`;
      return {
        uid: `tax-property-${date}@${UID_HOST}`,
        dtstamp,
        date,
        summary: `Maddela real property tax (amilyar) due date (${period})`,
        description: [
          `${ensureSentence(propertyTax.rule)} ${ensureSentence(propertyTax.discount)}`,
          `Basis: Republic Act No. 7160 (Local Government Code of 1991), ${propertyTax.section}.`,
          "Important: The Sangguniang Bayan may extend or change local tax dates, so confirm with the Municipal Treasurer before paying.",
          `Limits: ${ensureSentence(limitations)}`,
          `BetterMaddela is an independent volunteer civic-information project, not an official government system. Last checked: ${record.lastVerified}.`,
          `Service guide: ${serviceUrl}`,
          `Sources: ${sourceUrl}`,
        ].join("\n"),
        url: serviceUrl,
      };
    }),
  ].sort((a, b) => a.date.localeCompare(b.date) || a.uid.localeCompare(b.uid));

  return buildIcsCalendar({
    name: `Maddela ${year} Local Tax Due Dates (BetterMaddela)`,
    description:
      `Statutory ${year} business and real property tax dates under Republic Act No. 7160. The Sangguniang Bayan may extend or change local tax dates; confirm with the Municipal Treasurer before paying.`,
    events,
  });
}

/** Build the Maddela COMELEC voter registration and 2027 ERB hearings calendar from `national-voter-registration-2026-2027`. */
export function buildVoterRegistrationIcs(): string {
  const record = getRecord<VoterRegistrationData>(CALENDAR_FILES.voterRegistration2027.recordId);
  const { scope, registrationStart, registrationEnd, hours, hearings, localOffice, holidayClosure, limitations } =
    record.data;
  const dtstamp = formatIcsDtstamp(record.lastVerified);
  const serviceUrl = `${SITE_URL}${CALENDAR_FILES.voterRegistration2027.serviceHref}`;
  const sourceUrl = `${SITE_URL}${CALENDAR_FILES.voterRegistration2027.sourceHref}`;
  const minDate = record.lastVerified;
  const totalHearings = hearings.length;

  const officeContext = [
    `Hours: ${ensureSentence(hours)}`,
    `Local office: ${localOffice.office} (${localOffice.email}).`,
    `Important: ${ensureSentence(limitations)}`,
    `BetterMaddela is an independent volunteer civic-information project, not an official government system. Confirm schedules and office availability directly with COMELEC Maddela before going. Last checked: ${record.lastVerified}.`,
    `Service guide: ${serviceUrl}`,
    `Sources: ${sourceUrl}`,
  ];

  const events: IcsEvent[] = [];
  const matchingEndHearing = hearings.find((hearing) => hearing.applicationsTo === registrationEnd);

  for (let index = 0; index < hearings.length; index += 1) {
    const hearing = hearings[index];
    const hearingNumber = index + 1;

    if (hearing.applicationsTo >= minDate && hearing.applicationsTo !== registrationEnd) {
      const holidayNote = holidayClosure?.notStated.includes(hearing.applicationsTo)
        ? `Holiday notice: COMELEC announced a holiday suspension from ${formatReadableDate(holidayClosure.firstDay)} to ${formatReadableDate(holidayClosure.lastDay)}, and news reports disagree on whether offices are open on ${formatReadableDate(hearing.applicationsTo)}. Email COMELEC Maddela before going.`
        : null;

      events.push({
        uid: `voter-erb-cutoff-${hearing.applicationsTo}@${UID_HOST}`,
        dtstamp,
        date: hearing.applicationsTo,
        summary: `COMELEC voter registration cutoff for ${formatReadableDate(hearing.boardHearing)} ERB hearing`,
        description: [
          ensureSentence(scope),
          `Application cutoff for applications filed ${formatReadableDate(hearing.applicationsFrom)} to ${formatReadableDate(hearing.applicationsTo)}, covering Election Registration Board (ERB) hearing ${hearingNumber} of ${totalHearings} on ${formatReadableDate(hearing.boardHearing)}.`,
          ...(holidayNote ? [holidayNote] : []),
          ...officeContext,
        ].join("\n"),
        url: serviceUrl,
      });
    }

    if (hearing.boardHearing >= minDate) {
      events.push({
        uid: `voter-erb-hearing-${hearing.boardHearing}@${UID_HOST}`,
        dtstamp,
        date: hearing.boardHearing,
        summary: `COMELEC Election Registration Board (ERB) hearing (${hearingNumber} of ${totalHearings} in 2027)`,
        description: [
          ensureSentence(scope),
          `Election Registration Board (ERB) hearing ${hearingNumber} of ${totalHearings} for voter registration applications filed ${formatReadableDate(hearing.applicationsFrom)} to ${formatReadableDate(hearing.applicationsTo)}.`,
          ...officeContext,
        ].join("\n"),
        url: serviceUrl,
      });
    }
  }

  if (registrationEnd >= minDate) {
    const deadlineDetail = matchingEndHearing
      ? `Final day of voter registration (${formatReadableDate(registrationStart)} to ${formatReadableDate(registrationEnd)}) and application cutoff (${formatReadableDate(matchingEndHearing.applicationsFrom)} to ${formatReadableDate(matchingEndHearing.applicationsTo)}) for the ${formatReadableDate(matchingEndHearing.boardHearing)} Election Registration Board (ERB) hearing.`
      : `Final day of voter registration (${formatReadableDate(registrationStart)} to ${formatReadableDate(registrationEnd)}).`;

    events.push({
      uid: `voter-registration-end-${registrationEnd}@${UID_HOST}`,
      dtstamp,
      date: registrationEnd,
      summary: "Last day of COMELEC voter registration (May 2028 elections)",
      description: [
        ensureSentence(scope),
        deadlineDetail,
        ...officeContext,
      ].join("\n"),
      url: serviceUrl,
    });
  }

  events.sort((a, b) => a.date.localeCompare(b.date) || a.uid.localeCompare(b.uid));

  return buildIcsCalendar({
    name: "Maddela 2027 Voter Registration Dates (BetterMaddela)",
    description:
      "COMELEC voter registration deadline and 2027 Election Registration Board (ERB) hearing dates for the May 2028 elections. Confirm with COMELEC Maddela before going.",
    events,
  });
}
