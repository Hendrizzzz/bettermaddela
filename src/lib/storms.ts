import atlas from "@/data/atlas/storms.json";
import { getRecord } from "@/data/civic";

interface CountedStorm { name: string; localName?: string; date: string; closestDistanceKm: number; ibtracsId: string }

export const stormRecord = getRecord<{ countWithin50Km: number; storms: CountedStorm[] }>("maddela-storm-tracks-within-50km");

export interface PassingStorm {
  id: string;
  /** The name people here would know, or null when the storm never had one. */
  name: string | null;
  date: string;
  km: number;
  d: string;
  /** How far along its path the storm comes closest to town, from 0 to 1. */
  near: number;
}

/** Where on a drawn path the town is closest, as a share of the path's length. */
function nearest(d: string, [tx, ty]: number[]) {
  let length = 0, best = Infinity, at = 0;
  for (const part of d.split("M").filter(Boolean)) {
    const points = part.split("L").map((pair) => pair.trim().split(" ").map(Number));
    for (let index = 1; index < points.length; index += 1) {
      const [ax, ay] = points[index - 1], [bx, by] = points[index];
      const size = Math.hypot(bx - ax, by - ay) || 1e-6;
      const along = Math.min(1, Math.max(0, ((tx - ax) * (bx - ax) + (ty - ay) * (by - ay)) / size ** 2));
      const gap = Math.hypot(ax + (bx - ax) * along - tx, ay + (by - ay) * along - ty);
      if (gap < best) { best = gap; at = length + along * size; }
      length += size;
    }
  }
  return Math.round((at / length) * 1000) / 1000;
}

const paths = new Map(atlas.tracks.map((track) => [track.id, track.d]));

export const passingStorms: PassingStorm[] = [...stormRecord.data.storms]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((storm) => {
    const d = paths.get(storm.ibtracsId)!;
    return {
      id: storm.ibtracsId,
      name: storm.localName ?? (storm.name === "Unnamed" ? null : storm.name.replace(":", " or ")),
      date: storm.date,
      km: storm.closestDistanceKm,
      d,
      near: nearest(d, atlas.town),
    };
  });

export const stormMap = { land: atlas.land, town: atlas.town as [number, number] };
