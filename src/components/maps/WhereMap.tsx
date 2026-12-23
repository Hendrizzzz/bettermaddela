import { atlas, TOWN_CROP } from "@/lib/atlas";
import { places as all } from "@/lib/barangays";

/**
 * Where something is: the real satellite map of Maddela with one or more
 * barangays lit and named. `near` moves in close when they sit side by side.
 * `links` lets a mouse or finger open another barangay; keyboards use the breadcrumb and the picker on /barangays.
 */
export function WhereMap({ spots, label, near = false, links = false }: {
  /** `below` hangs the name under the barangay, for places at the left edge. Close up, it moves the name to the middle. */
  spots: { slug: string; text?: string; below?: boolean }[];
  label: string;
  near?: boolean;
  links?: boolean;
}) {
  const lit = spots.map((spot) => ({ ...all.find((entry) => entry.slug === spot.slug)!, text: spot.text, below: spot.below }));
  let frame = { left: 20, top: 20, width: atlas.width - 40, height: atlas.height - 40 };
  if (near) {
    const xs = lit.map(({ center }) => center[0]), ys = lit.map(({ center }) => center[1]);
    const width = Math.max(130, Math.max(...xs) - Math.min(...xs) + 90, (Math.max(...ys) - Math.min(...ys) + 50) * 1.6), height = width / 1.6;
    frame = { left: (Math.max(...xs) + Math.min(...xs) - width) / 2, top: (Math.max(...ys) + Math.min(...ys) - height) / 2 - height * 0.05, width, height };
  }
  const id = `where-${spots.map((spot) => spot.slug).join("-")}${near ? "-near" : ""}`;
  const inTown = frame.left >= TOWN_CROP.left && frame.top >= TOWN_CROP.top
    && frame.left + frame.width <= TOWN_CROP.left + TOWN_CROP.width && frame.top + frame.height <= TOWN_CROP.top + TOWN_CROP.height;
  const picture = inTown ? { file: "maddela-town", ...TOWN_CROP } : { file: near ? "maddela" : "maddela-small", left: 0, top: 0, width: atlas.width, height: atlas.height };
  return (
    <div className={near ? "where where--near" : "where"} {...(links ? {} : { role: "img", "aria-label": label })}>
      {picture.file === "maddela" && <link rel="preload" as="image" href="/assets/images/satellite/maddela.webp" fetchPriority="high" />}
      {links && <span className="sr-only">{label}</span>}
      <svg viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`} aria-hidden="true" focusable="false">
        <defs><clipPath id={id}><path d={atlas.outline} /></clipPath></defs>
        <image href={`/assets/images/satellite/${picture.file}.webp`} x={picture.left} y={picture.top} width={picture.width} height={picture.height} clipPath={`url(#${id})`} preserveAspectRatio="none" />
        {all.map((entry) => {
          const path = <path key={entry.slug} d={entry.d} vectorEffect={near ? "non-scaling-stroke" : undefined} className={lit.some(({ slug }) => slug === entry.slug) ? "is-on" : undefined} />;
          return links ? <a key={entry.slug} href={`/government/barangays/${entry.slug}`} tabIndex={-1}><title>{entry.name}</title>{path}</a> : path;
        })}
        {!near && lit.map((entry) => (
          <g key={entry.slug}>
            <path d={entry.d} className={entry.ring ? "is-lit" : "is-lit is-large"} />
            {entry.ring > 0 && <circle className="sat-ring" cx={entry.center[0]} cy={entry.center[1]} r={entry.ring} />}
          </g>
        ))}
      </svg>
      {lit.map((entry) => entry.text && (
        <span
          key={entry.slug}
          aria-hidden="true"
          className={entry.below && !near ? "map-label map-label--below" : "map-label"}
          style={{
            left: `${((entry.center[0] - frame.left) / frame.width) * 100}%`,
            top: `${(((near ? (entry.below ? entry.center[1] + entry.reach * 0.35 : entry.frame[1] + 2) : entry.below ? entry.center[1] + entry.reach * 0.35 : entry.tip[1]) - frame.top) / frame.height) * 100}%`,
          }}
        >
          {entry.text}
        </span>
      ))}
    </div>
  );
}
