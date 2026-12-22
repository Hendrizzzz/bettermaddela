import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";

export type WorkKind = "road" | "building" | "water" | "bridge";

export interface Work {
  code: string;
  title: string;
  kind: WorkKind;
  builder: "town" | "dpwh";
  year: number;
  status: string;
  amount: number | null;
  /** Slug of the barangay, when the source or its map point gives one. */
  barangay: string | null;
  barangayName: string | null;
  /** Atlas map units, when the source publishes a usable point. */
  point: [number, number] | null;
  url: string | null;
}

interface RawItem {
  code: string;
  title: string;
  year: string | number;
  status: string;
  amount?: number | null;
  barangay?: string;
  pointBarangay?: string;
  infraType?: string;
  projectType?: string;
  laterStatus?: string;
  lat?: number;
  lng?: number;
  url?: string;
}

interface WorksRecordData { stageAsOf: string; items: RawItem[]; limitations: string }

export const municipalRecords = ["2026", "2025"]
  .map((year) => getRecord<WorksRecordData>(`subaybayan-maddela-cy${year}-municipal-works`))
  .concat(getRecord<WorksRecordData>("subaybayan-maddela-fy2022-fy2024-municipal-works"));
export const dpwhRecord = getRecord<WorksRecordData>("dpwh-maddela-contract-map-2016-2025");

const barangaySlugs = getRecord<{ barangays: { name: string }[] }>("barangay-dataset-2026q2").data.barangays
  .map((entry) => ({ name: entry.name, slug: slugify(entry.name) }));

function findBarangay(raw?: string) {
  if (!raw) return null;
  const slug = slugify(raw.replace(/\s*\(.*\)$/, ""));
  return barangaySlugs.find((entry) => entry.slug === slug)
    ?? barangaySlugs.find((entry) => entry.slug.startsWith(slug) || slug.startsWith(entry.slug))
    ?? null;
}

// Same projection the atlas outlines were drawn with.
export const toAtlas = (lng: number, lat: number): [number, number] => [
  Math.round((1043.3864669614777 * lng - 126742.51235400292) * 10) / 10,
  Math.round((-1087.6376682339214 * lat + 17992.50845260267) * 10) / 10,
];

const SMALL = new Set(["and", "or", "of", "the", "to", "from", "at", "in", "along", "for", "with", "a", "within"]);
const UPPER = new Set(["ii", "iii", "iv", "vi", "bip", "dpwh", "lgu", "ip", "csap", "mchs", "chs", "jct", "nrj", "hs", "es", "crb"]);

/** Portal titles arrive in capitals behind long program names. Keep the work itself, in plain case. */
export function plainTitle(value: string) {
  let title = value.replace(/\s+/g, " ").trim();
  const verb = /\s[-–]\s*(?=(?:CONSTRUCTION|CONCRETING|COMPLETION|REHABILITATION|IMPROVEMENT|INSTALLATION|REPAIR|OPENING|UPGRADING|WIDENING)\b)/gi;
  const parts = title.split(verb);
  if (parts.length > 1) title = parts[parts.length - 1];
  title = title
    .replace(/^.*\b(?:FACILITIES|DESTINATIONS)\b[^A-Z]*(?:\([^)]*\))?\s*[-–,]?\s*(?=\S)/i, "")
    .replace(/^NETWORK DEVELOPMENT\s*[-–]\s*/i, "")
    .replace(/\b(?:SECONDARY|TERTIARY) ROADS?\s*[-–]?\s*/gi, "")
    .replace(/\s*\(?\b[SB][0O]\d{4}LZ\)?/gi, "")
    .replace(/[,\s–-]*(?:\b[A-C]\.\s*)?K0?\d{3}\s*\+.*$/i, "")
    .replace(/\s*\(\s*\)/g, "");
  title = title
    .replace(/,?\s*(?:Q[UI]*RINO LONE DISTRICT|QUI?R?INO|QURINO)\.?\s*$/i, "")
    .replace(/,?\s*MADDELA\.?\s*$/i, "")
    .replace(/\bFTMRS?\b/gi, "farm-to-market road")
    .replace(/farm to market roads? farm-to-market road/i, "farm-to-market road")
    .replace(/\bFMR\b/gi, "farm-to-market road")
    .replace(/farm to market road/gi, "farm-to-market road")
    .replace(/1STY2CL/gi, "one-storey two-classroom building")
    .replace(/\s*@\s*/g, " at ");
  title = title
    .replace(/^.*?(access road leading to .+)$/i, "$1")
    .replace(/^.*?replacement of permanent weak bridges?\s*[:-]\s*/i, "Replacement of ")
    .replace(/^asset preservation program\s*[-–]\s*/i, "")
    .replace(/\s*\(\s*$/, "");
  return title.toLowerCase().replace(/(?<![\p{L}/])\p{L}[\p{L}']*|(?<=\/)\p{L}{2,}/gu, (word, offset: number) =>
    UPPER.has(word) ? word.toUpperCase()
      : offset > 0 && SMALL.has(word) ? word
      : word.charAt(0).toUpperCase() + word.slice(1),
  ).replace(/Farm-To-Market Road/gi, "farm-to-market road").replace(/^f/, "F").replace(/Cabua-An/g, "Cabua-an").replace(/\s+([,.])/g, "$1").replace(/[\s,–-]+$/, "");
}

function kindOf(item: RawItem): WorkKind {
  if (item.infraType === "Bridges") return "bridge";
  if (item.infraType === "Flood Control and Drainage" || item.infraType === "Water Provision and Storage") return "water";
  const title = plainTitle(item.title).toLowerCase();
  if (/water system|drainage|canal/.test(title)) return "water";
  if (/building|slaughter house|gymnasium|classroom|\bhall\b|\bcenter\b/.test(title)) return "building";
  if (/\broads?\b|\bstreet\b|\bst\./.test(title)) return "road";
  return item.infraType === "Buildings and Facilities" ? "building" : "road";
}

function plainStatus(raw: string) {
  const value = raw.toLowerCase();
  if (value.includes("complete")) return "Completed";
  if (value.includes("not yet")) return "Not started";
  if (value.includes("going")) return "Ongoing";
  return "Being bid out";
}

const toWork = (builder: Work["builder"]) => (item: RawItem): Work => {
  const place = findBarangay(item.barangay ?? item.pointBarangay);
  return {
    code: item.code,
    title: plainTitle(item.title),
    kind: kindOf(item),
    builder,
    year: Number(item.year),
    status: plainStatus(item.laterStatus ?? item.status),
    amount: item.amount || null,
    barangay: place?.slug ?? null,
    barangayName: place?.name ?? null,
    point: item.lat && item.lng ? toAtlas(item.lng, item.lat) : null,
    url: item.url ?? null,
  };
};

export const townWorks = municipalRecords.flatMap((record) => record.data.items.map(toWork("town")));
export const dpwhWorks = dpwhRecord.data.items.map(toWork("dpwh"));
export const allWorks = [...townWorks, ...dpwhWorks].sort((a, b) => b.year - a.year || (b.amount ?? 0) - (a.amount ?? 0));

export const KIND_LABEL: Record<WorkKind, string> = {
  road: "Roads",
  building: "Buildings",
  water: "Water, drainage and flood control",
  bridge: "Bridges",
};

/** ₱4,995,136 becomes ₱5.0 million; small sums stay exact to the thousand. */
export function shortPeso(value: number) {
  if (value >= 1e9) return `₱${(value / 1e9).toFixed(1)} billion`;
  if (value >= 1e6) return `₱${(value / 1e6).toFixed(value >= 1e8 ? 0 : 1)} million`;
  return `₱${Math.round(value / 1000).toLocaleString("en-PH")},000`.replace(",000,000", " million");
}
