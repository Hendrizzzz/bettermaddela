import atlasGeometry from "@/data/atlas/geometry.json";
import satellite from "@/data/atlas/satellite.json";
import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";

const geometry = atlasGeometry as unknown as {
  width: number;
  height: number;
  municipality: { d: string };
  barangays: { psgc: string; d: string }[];
};

const names = new Map(
  getRecord<{ barangays: { name: string; psgcCode: string; population: number }[] }>("barangay-dataset-2026q2")
    .data.barangays.map((entry) => [entry.psgcCode, entry]),
);

export const atlas = {
  width: geometry.width,
  height: geometry.height,
  outline: geometry.municipality.d,
  barangays: geometry.barangays.map(({ psgc, d }) => {
    const entry = names.get(psgc);
    if (!entry) throw new Error(`Boundary ${psgc} has no reviewed barangay row`);
    return { psgc, d, name: entry.name, slug: slugify(entry.name), population: entry.population };
  }),
};

/** Map units covered by maddela-town.webp, a small crop for close maps around the town. */
export const TOWN_CROP = { left: 130, top: 160, width: 170, height: 120 };

/** Map units each barangay's satellite picture covers: left, top, right, bottom. */
export const satelliteFrame = (slug: string) => (satellite.frames as unknown as Record<string, [number, number, number, number]>)[slug];
export const SATELLITE_CREDIT = "Contains modified Copernicus Sentinel data 2026";
