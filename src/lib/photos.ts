import { records, type CivicRecord } from "@/data/civic";

export interface PlacePhoto { file: string; alt: string; caption: string }
interface MediaData extends PlacePhoto { projectCode?: string; dimensions: string; credit: string }

const media = records.filter((record): record is CivicRecord<MediaData> =>
  record.type === "media-item" && typeof (record.data as { file?: unknown }).file === "string");
const plain = ({ data }: CivicRecord<MediaData>): PlacePhoto => ({ file: data.file, alt: data.alt, caption: data.caption });

/** Photos of a public work, by its project or contract code. */
export const photoByCode = Object.fromEntries(media.flatMap((record): [string, PlacePhoto][] => (record.data.projectCode ? [[record.data.projectCode, plain(record)]] : [])));

export function photo(id: string): PlacePhoto {
  const record = media.find((entry) => entry.id === id);
  if (!record) throw new Error(`No reviewed photo ${id}`);
  return plain(record);
}

/** One photo taken on the ground in each barangay. Six barangays have none we may use. */
const PLACES: Record<string, string> = {
  abbag: "subaybayan-photo-34927",
  balligui: "subaybayan-photo-3219",
  "cabua-an": "subaybayan-photo-35114",
  cofcaville: "subaybayan-photo-34923",
  diduyon: "dpwh-photo-diduyon-corn-drying-2025-11",
  dipintin: "subaybayan-photo-34920",
  "divisoria-sur": "subaybayan-photo-3236",
  "dumabato-norte": "subaybayan-photo-3218",
  "dumabato-sur": "subaybayan-photo-27482",
  "jose-ancheta": "dpwh-photo-kimmalugong-road-1-2026-07",
  lusod: "subaybayan-photo-39946",
  manglad: "subaybayan-photo-3228",
  pedlisan: "subaybayan-photo-27485",
  "poblacion-norte": "subaybayan-photo-16704",
  "poblacion-sur": "subaybayan-photo-27564",
  "san-martin": "subaybayan-photo-35259",
  "san-pedro": "dpwh-photo-san-pedro-dike-2-2026-10",
  "san-salvador": "dpwh-photo-san-salvador-road-2026-09",
  "santa-maria": "subaybayan-photo-3225",
  "santo-nino": "subaybayan-photo-35115",
  "santo-tomas": "subaybayan-photo-27486",
  "villa-agullana": "dpwh-photo-villa-agullana-bantay-aran-road-2026-06",
  "villa-gracia": "subaybayan-photo-3232",
  "villa-hermosa-norte": "dpwh-photo-villa-hermosa-norte-dike-2026-04",
  "villa-hermosa-sur": "dpwh-photo-villa-hermosa-sur-road-fields-2026-08",
  "villa-jose-v-ylanan": "subaybayan-photo-34928",
};

/** A photo for the top of a page, with its size and who took it. */
export function headerPhoto(id: string, caption: string) {
  const record = media.find((entry) => entry.id === id);
  if (!record) throw new Error(`No reviewed photo ${id}`);
  const [width, height] = record.data.dimensions.split("x").map(Number);
  return { file: record.data.file, alt: record.data.alt, width, height, caption, by: record.data.credit.includes("DILG") ? "DILG" : "DPWH" };
}
/** Villa Gracia's photo has a camera mark in its middle, so it is not shown large. */
export const barangayHeaderPhoto = (slug: string, name: string) => (PLACES[slug] && slug !== "villa-gracia" ? headerPhoto(PLACES[slug], name) : undefined);
export const placePhoto = (slug: string) => (PLACES[slug] ? photo(PLACES[slug]) : null);
