import type { WorkKind } from "@/lib/works";

/** One colour for each kind of work, the same on the map, its key and the chart on the projects page. */
export const KINDS: { key: WorkKind; label: string }[] = [
  { key: "road", label: "Roads" },
  { key: "building", label: "Buildings" },
  { key: "water", label: "Water and drainage" },
  { key: "bridge", label: "Bridges" },
];
