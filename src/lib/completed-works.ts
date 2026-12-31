import { records, type CivicRecord } from "@/data/civic";
import { allWorks } from "@/lib/works";

interface MediaData { file: string; alt: string; caption: string; projectCode?: string; capturedAt?: string; sourcePage: string }

const photos = records.filter((record): record is CivicRecord<MediaData> => record.type === "media-item");

/**
 * Completion photos published by DPWH, each tied to a finished work. Most records carry the work's code;
 * the Governor's Rapids photo names its contract only in the caption, so the code and a short title are given here.
 */
const COMPLETED = [
  { id: "dpwh-photo-governors-rapids-2026-03", key: "rapids", code: "25BK0001", title: "Access road to Governor’s Rapids" },
  { id: "dpwh-photo-villa-hermosa-norte-dike-2026-04", key: "dike", code: undefined, title: undefined },
  { id: "dpwh-photo-kimmalugong-road-1-2026-07", key: "falls", code: undefined, title: "Road to Kimmalugong Falls" },
] as const;

export type CompletedKey = (typeof COMPLETED)[number]["key"];

/** Finished works we have a photo of. The build stops if a photo or its finished work is missing. */
export const completedWorks = COMPLETED.map(({ id, key, code, title }) => {
  const record = photos.find((entry) => entry.id === id);
  if (!record) throw new Error(`No reviewed photo ${id}`);
  const work = allWorks.find((entry) => entry.code === (code ?? record.data.projectCode));
  if (work?.status !== "Completed") throw new Error(`${id} does not show a finished work`);
  const name = title ?? record.data.caption;
  const where = work.barangayName && !name.includes(work.barangayName) ? `, ${work.barangayName}` : "";
  return { id, key, work, file: record.data.file, alt: record.data.alt, caption: `${name}${where}`, capturedAt: record.data.capturedAt ?? null };
});
