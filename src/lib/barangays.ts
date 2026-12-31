import { getRecord } from "@/data/civic";
import atlasGeometry from "@/data/atlas/geometry.json";
import { atlas } from "@/lib/atlas";
import { placePhoto } from "@/lib/photos";
import { allWorks, toAtlas } from "@/lib/works";
import type { MapBarangay } from "@/components/SatelliteMap";

type Row = { psgcCode: string };
export const householdRecord = getRecord<{ referenceDate: string; householdsTotal: number; barangays: (Row & { households: number; householdPopulation: number })[] }>("barangay-households-2024");
export const ageRecord = getRecord<{ barangays: (Row & { total: number; under15: number; age15to64: number; age65plus: number })[] }>("barangay-age-structure-2020");
export const historyRecord = getRecord<{ referenceDates: string[]; barangays: (Row & { name: string; population: number[] })[] }>("barangay-population-2015-2024");

const centers = new Map((atlasGeometry as unknown as { barangays: { psgc: string; geoCenter: [number, number] }[] }).barangays.map((entry) => [entry.psgc, entry.geoCenter]));
export const pick = <T extends Row>(rows: T[], psgc: string) => rows.find((row) => row.psgcCode === psgc)!;

function box(d: string) {
  const numbers = (d.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0), ys = numbers.filter((_, index) => index % 2);
  return { left: Math.min(...xs), top: Math.min(...ys), right: Math.max(...xs), bottom: Math.max(...ys) };
}

/** Where a line straight up from the center leaves the barangay, so its name never covers it. */
function upperEdge(d: string, [x, y]: [number, number]) {
  const cuts = d.split("M").filter(Boolean).flatMap((ring) => {
    const numbers = (ring.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
    const corners = Array.from({ length: numbers.length / 2 }, (_, index) => [numbers[index * 2], numbers[index * 2 + 1]]);
    return corners.flatMap(([x1, y1], index) => {
      const [x2, y2] = corners[(index + 1) % corners.length];
      return (x1 > x) === (x2 > x) ? [] : [y1 + ((x - x1) / (x2 - x1)) * (y2 - y1)];
    });
  });
  return Math.min(y, ...cuts);
}

/** Below this size a barangay is hard to spot on the whole map, so it gets a ring. */
const RING = 30;

/** Everything the maps show about one barangay, worked out once. */
export const places = atlas.barangays.map((entry) => {
  const ages = pick(ageRecord.data.barangays, entry.psgc);
  const past = pick(historyRecord.data.barangays, entry.psgc).population;
  const edges = box(entry.d);
  const center = toAtlas(...centers.get(entry.psgc)!);
  /** Half the size of the barangay in map units. */
  const reach = Math.round(Math.hypot(edges.right - edges.left, edges.bottom - edges.top) / 2);
  const ring = reach < RING ? reach + 7 : 0;
  return {
    ...entry,
    geo: centers.get(entry.psgc)!,
    /** Left, top, right and bottom with a little air, for a close-up. */
    frame: [edges.left - 2, edges.top - 2, edges.right + 2, edges.bottom + 2] as [number, number, number, number],
    center,
    reach,
    /** Radius of the ring around a small one, or 0. */
    ring,
    /** Where the name tag points. */
    tip: [center[0], Math.round((ring ? center[1] - ring : upperEdge(entry.d, center)) * 10) / 10] as [number, number],
    homes: pick(householdRecord.data.barangays, entry.psgc).households,
    under15: ages.under15,
    childrenIn10: Math.round((ages.under15 / ages.total) * 10),
    growth: (past[past.length - 1] / past[0] - 1) * 100,
    works: allWorks.filter((work) => work.barangay === entry.slug).length,
  };
});
export type Place = (typeof places)[number];

/** Only what the picker on Home and Barangays needs. */
export const mapBarangays: MapBarangay[] = places.map(({ name, slug, population, d, center, ring, tip, homes, childrenIn10, works }) => {
  const picture = placePhoto(slug);
  return { name, slug, population, d, center, ring, tip, homes, childrenIn10, works, photo: picture && { file: picture.file, alt: picture.alt } };
});
