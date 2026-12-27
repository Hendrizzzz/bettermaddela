"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { Work, WorkKind } from "@/lib/works";

export interface WorkPhoto { file: string; alt: string }
export interface MapWork extends Work { statusLine: string }

const OFFICE = { municipality: "Municipality of Maddela", province: "Province of Quirino", dpwh: "DPWH" };
const officeOf = (work: Work) => (work.office ? OFFICE[work.office] : "Listed by DILG, office not shown");
const amountOf = (work: Work) => (work.amount ? peso(work.amount) : "No amount listed");

const KINDS: { key: WorkKind; label: string; short: string }[] = [
  { key: "road", label: "Roads", short: "Roads" },
  { key: "building", label: "Buildings and facilities", short: "Buildings" },
  { key: "water", label: "Water and flood control", short: "Water" },
  { key: "bridge", label: "Bridges", short: "Bridges" },
];

function peso(value: number) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(value);
}

/**
 * Every public work the sources give a point for. The size of a dot is its
 * cost, and the years can be played or dragged. The list under the map holds every work, with the same filter, so
 * nothing depends on being able to use the map.
 */
export function WorksMap({ works, barangays, outlines, width, height, photos, start }: {
  works: MapWork[];
  barangays: { slug: string; name: string }[];
  outlines: { slug: string; d: string }[];
  width: number;
  height: number;
  photos: Record<string, WorkPhoto>;
  start: string;
}) {
  const [kind, setKind] = useState<WorkKind | "all">("all");
  const [current, setCurrent] = useState(start);
  const [scale, setScale] = useState(1);
  const svg = useRef<SVGSVGElement>(null);
  const firstYear = useMemo(() => Math.min(...works.map((work) => work.year)), [works]);
  const lastYear = useMemo(() => Math.max(...works.map((work) => work.year)), [works]);
  const [year, setYear] = useState(lastYear);
  const [playing, setPlaying] = useState(false);
  const clock = useRef<gsap.core.Tween | null>(null);
  useEffect(() => () => { clock.current?.kill(); }, []);
  // A barangay page sends its readers here with ?barangay=, so the map opens on that barangay alone.
  const [place, setPlace] = useState("");
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("barangay") ?? "";
    if (barangays.some(({ slug }) => slug === wanted)) setPlace(wanted);
  }, [barangays]);
  function choosePlace(slug: string) {
    setPlace(slug);
    window.history.replaceState(null, "", slug ? `?barangay=${slug}` : window.location.pathname);
  }
  const here = useMemo(() => (place ? works.filter((work) => work.barangay === place) : works), [works, place]);

  function stop() {
    clock.current?.kill();
    setPlaying(false);
  }
  function play() {
    if (playing) return stop();
    const from = year === lastYear ? firstYear : year;
    const hand = { year: from };
    setYear(from);
    setPlaying(true);
    clock.current = gsap.to(hand, {
      year: lastYear, duration: (lastYear - from) * 0.75, ease: "none", delay: 0.4,
      onUpdate: () => setYear(Math.floor(hand.year + 0.001)),
      onComplete: () => setPlaying(false),
    });
  }

  // Show the part of town where the works are, not the empty forest beside it.
  const frame = useMemo(() => {
    const points = works.flatMap((work) => (work.point ? [work.point] : []));
    const xs = points.map(([x]) => x), ys = points.map(([, y]) => y);
    const left = Math.max(0, Math.min(...xs) - 22), top = Math.max(0, Math.min(...ys) - 22);
    return { left, top, width: Math.min(width, Math.max(...xs) + 22) - left, height: Math.min(height, Math.max(...ys) + 22) - top };
  }, [works, width, height]);

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(Math.min(1.4, Math.max(0.42, frame.width / entry.contentRect.width))));
    observer.observe(node);
    return () => observer.disconnect();
  }, [frame]);

  const shown = useMemo(() => here.filter((work) => (kind === "all" || work.kind === kind) && work.year <= year), [here, kind, year]);
  // Large dots first, so small ones stay on top and reachable.
  const mapped = useMemo(() => shown.filter((work) => work.point).sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0)), [shown]);
  // The card follows the clock: while the years play, it shows the largest work of each year.
  // It always shows one of the works on the map, or nothing when the filter leaves none.
  const chosen = shown.find((entry) => entry.code === current);
  const dearest = (list: MapWork[]) => list.reduce<MapWork | null>((best, entry) => (!best || (entry.amount ?? 0) > (best.amount ?? 0) ? entry : best), null);
  const work = (playing ? dearest(shown.filter((entry) => entry.year === year)) : null)
    ?? chosen ?? dearest(shown);
  const radius = (amount: number | null) => (2.4 + Math.sqrt((amount ?? 0) / 1e6) * 0.62) * scale;

  function pick(event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = frame.left + ((event.clientX - box.left) / box.width) * frame.width;
    const y = frame.top + ((event.clientY - box.top) / box.height) * frame.height;
    let best: Work | null = null;
    let distance = 26 * scale;
    for (const entry of mapped) {
      const gap = Math.max(0, Math.hypot(entry.point![0] - x, entry.point![1] - y) - radius(entry.amount) * 0.5);
      if (gap <= distance) { distance = gap; best = entry; }
    }
    if (best) setCurrent(best.code);
  }

  const photo = work && photos[work.code];
  const finished = shown.filter((entry) => entry.status === "Completed").length;
  return (
    <div className="works-map">
      <link rel="preload" as="image" href="/assets/images/satellite/maddela.webp" fetchPriority="high" />
      <div className="field works-place">
        <select value={place} aria-label="Show one barangay" onChange={(event) => choosePlace(event.target.value)}>
          <option value="">All barangays</option>
          {barangays.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </div>

      <div className="filters" role="group" aria-label="Show one kind of work">
        <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")}>All {here.length}</button>
        {KINDS.map((entry) => (
          <button type="button" key={entry.key} aria-pressed={kind === entry.key} onClick={() => setKind(entry.key)}>
            <i className={`kind-${entry.key}`} aria-hidden="true" />
            {entry.label} {here.filter((item) => item.kind === entry.key).length}
          </button>
        ))}
      </div>

      <div className="works-stage">
        <div className="works-night">
        <div className="works-time">
          <p aria-live={playing ? "off" : "polite"}><strong>{year}</strong><span>{shown.length} works, {finished} finished</span></p>
          <button type="button" className="works-play" onClick={play}><i className={playing ? "bi bi-pause-fill" : "bi bi-play-fill"} aria-hidden="true" />{playing ? "Pause" : "Play the years"}</button>
        </div>
        <svg
          ref={svg}
          viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}
          role="img"
          aria-label={`Map of Maddela with ${mapped.length} public works marked. The same works are in the list below.`}
          onClick={pick}
          onPointerMove={(event) => event.pointerType === "mouse" && pick(event)}
        >
          <defs><clipPath id="works-clip">{outlines.map((entry) => <path key={entry.slug} d={entry.d} />)}</clipPath></defs>
          <image href="/assets/images/satellite/maddela.webp" width={width} height={height} clipPath="url(#works-clip)" preserveAspectRatio="none" className="works-photo" />
          <g className="works-land">{outlines.map((entry) => <path key={entry.slug} d={entry.d} className={entry.slug === (place || work?.barangay) ? "is-current" : undefined} />)}</g>
          {mapped.map((entry) => (
            <circle key={entry.code} cx={entry.point![0]} cy={entry.point![1]} r={radius(entry.amount)} strokeWidth={scale} className={`kind-${entry.kind}`} />
          ))}
          {work?.point && (
            <circle cx={work.point[0]} cy={work.point[1]} r={radius(work.amount) + 3 * scale} strokeWidth={3 * scale} className="works-ring" />
          )}
        </svg>
        <label className="works-years">
          <span>{firstYear}</span>
          <input type="range" min={firstYear} max={lastYear} value={year} aria-label="Show works up to this funding year" onChange={(event) => { stop(); setYear(Number(event.target.value)); }} />
          <span>{lastYear}</span>
        </label>
        </div>
        {work && <aside className="works-card" aria-live={playing ? "off" : "polite"}>
          {photo && <img src={photo.file} alt={photo.alt} />}
          <p className="works-amount">{amountOf(work)}</p>
          {work.amount && <p className="fine">{work.office === "dpwh" ? "DPWH budget" : "Money committed"}</p>}
          <h3>{work.title}</h3>
          <dl className="facts">
            {work.barangayName && <div><dt>Barangay</dt><dd>{work.barangayName}</dd></div>}
            <div><dt>Funding year</dt><dd>{work.year}</dd></div>
            <div><dt>Status</dt><dd>{work.statusLine}</dd></div>
            <div><dt>Project of</dt><dd>{officeOf(work)}</dd></div>
            <div><dt>{work.office === "dpwh" ? "Contract number" : "Project number"}</dt><dd>{work.url ? <a href={work.url} target="_blank" rel="noopener noreferrer">{work.code}</a> : work.code}</dd></div>
          </dl>
        </aside>}
      </div>
      <p className="fig-note">Tap a dot to see the project. Bigger dots cost more. {mapped.length} of these {shown.length} have a published location; the rest are in the list. DPWH reports the status of its own works, and local governments report theirs to DILG. The DPWH list ends in 2025.</p>

      <details className="disclose disclose--inline fig-more">
        <summary>See the list</summary>
        <div className="disclose-body">
          {shown.length === 0 && <p>No works on record match.</p>}
          <ul className="works">
            {shown.map((entry) => (
              <li key={entry.code}>
                <div className="works-head">
                  <h3>{entry.url ? <a href={entry.url} target="_blank" rel="noopener noreferrer">{entry.title}</a> : entry.title}</h3>
                  <span>{amountOf(entry)}</span>
                </div>
                <p>{[entry.statusLine, `funding year ${entry.year}`, entry.barangayName, officeOf(entry), entry.code].filter(Boolean).join(", ")}</p>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
