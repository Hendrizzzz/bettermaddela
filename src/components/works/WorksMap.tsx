"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { Work, WorkKind } from "@/lib/works";
import { KINDS } from "@/components/works/kinds";

export interface WorkPhoto { file: string; alt: string }
export interface MapWork extends Work { statusLine: string }

const OFFICE = { municipality: "Municipality of Maddela", province: "Province of Quirino", dpwh: "DPWH" };
const officeOf = (work: Work) => (work.office ? OFFICE[work.office] : "Listed by DILG, office not shown");
const amountOf = (work: Work) => (work.amount ? peso(work.amount) : "No amount listed");


function peso(value: number) {
  return new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(value);
}

/** The box around the town outline, with a little air. */
function frameOf(outline: string) {
  const numbers = (outline.match(/-?\d+(?:\.\d+)?/g) ?? []).map(Number);
  const xs = numbers.filter((_, index) => index % 2 === 0), ys = numbers.filter((_, index) => index % 2);
  const left = Math.min(...xs) - 8, top = Math.min(...ys) - 8;
  return { left, top, width: Math.max(...xs) + 8 - left, height: Math.max(...ys) + 8 - top };
}

/**
 * Every public work the sources give a point for, on the town seen from space. The years play once
 * when the map comes into view, and can be played again or dragged. The list under the map holds
 * every work, with the same filters, so nothing depends on being able to use the map.
 */
export function WorksMap({ works, barangays, outlines, outline, width, height, photos, start, credit }: {
  works: MapWork[];
  barangays: { slug: string; name: string }[];
  outlines: { slug: string; d: string }[];
  /** The town's own outline. */
  outline: string;
  width: number;
  height: number;
  photos: Record<string, WorkPhoto>;
  start: string;
  credit: string;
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
  const touched = useRef(false);
  useEffect(() => () => { clock.current?.kill(); }, []);
  // A barangay page sends its readers here with ?barangay=, so the map opens on that barangay alone.
  const [place, setPlace] = useState("");
  useEffect(() => {
    const wanted = new URLSearchParams(window.location.search).get("barangay") ?? "";
    if (barangays.some(({ slug }) => slug === wanted)) { setPlace(wanted); touched.current = true; }
  }, [barangays]);
  function choosePlace(slug: string) {
    touched.current = true;
    setPlace(slug);
    window.history.replaceState(null, "", slug ? `?barangay=${slug}` : window.location.pathname);
  }
  const here = useMemo(() => (place ? works.filter((work) => work.barangay === place) : works), [works, place]);

  function stop() {
    clock.current?.kill();
    setPlaying(false);
  }
  function run(from: number) {
    const hand = { year: from };
    setYear(from);
    setPlaying(true);
    clock.current = gsap.to(hand, {
      year: lastYear, duration: (lastYear - from) * 0.7, ease: "none", delay: 0.4,
      onUpdate: () => setYear(Math.floor(hand.year + 0.001)),
      onComplete: () => setPlaying(false),
    });
  }
  function play() {
    touched.current = true;
    if (playing) return stop();
    run(year === lastYear ? firstYear : year);
  }

  // Play the years once when the map comes into view, unless the reader asked for less motion or already chose something.
  useEffect(() => {
    const node = svg.current;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const once = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      once.disconnect();
      if (!touched.current) run(firstYear);
    }, { threshold: 0.45 });
    once.observe(node);
    return () => once.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const frame = useMemo(() => frameOf(outline), [outline]);

  useEffect(() => {
    const node = svg.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => setScale(frame.width / Math.max(entry.contentRect.width, 1)));
    observer.observe(node);
    return () => observer.disconnect();
  }, [frame]);

  const shown = useMemo(() => here.filter((work) => (kind === "all" || work.kind === kind) && work.year <= year), [here, kind, year]);
  const mapped = useMemo(() => shown.filter((work) => work.point), [shown]);
  // The card follows the clock: while the years play, it shows the largest work of each year.
  // It always shows one of the works on the map, or nothing when the filter leaves none.
  const chosen = shown.find((entry) => entry.code === current);
  const dearest = (list: MapWork[]) => list.reduce<MapWork | null>((best, entry) => (!best || (entry.amount ?? 0) > (best.amount ?? 0) ? entry : best), null);
  const work = (playing ? dearest(shown.filter((entry) => entry.year === year)) : null) ?? chosen ?? dearest(shown);
  const radius = (entry: Work) => (entry.kind === "road" ? 3.6 : 4.6) * scale;

  function pick(event: React.PointerEvent<SVGSVGElement> | React.MouseEvent<SVGSVGElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = frame.left + ((event.clientX - box.left) / box.width) * frame.width;
    const y = frame.top + ((event.clientY - box.top) / box.height) * frame.height;
    let best: Work | null = null;
    let distance = 18 * scale;
    for (const entry of mapped) {
      const gap = Math.hypot(entry.point![0] - x, entry.point![1] - y);
      if (gap <= distance) { distance = gap; best = entry; }
    }
    if (best) setCurrent(best.code);
  }

  const photo = work && photos[work.code];
  const counts = KINDS.map((entry) => ({ ...entry, count: here.filter((item) => item.kind === entry.key).length }));
  return (
    <div className="works-map">
      <link rel="preload" as="image" href="/assets/images/satellite/maddela.webp" fetchPriority="high" />
      <div className="wk-grid">
        <div className="wk-main">
        <div className="wk-box">
          <svg
            ref={svg}
            viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`}
            role="img"
            aria-label={`Satellite map of Maddela with ${mapped.length} public works marked, coloured by kind. The same works are in the list below.`}
            onClick={pick}
            onPointerMove={(event) => event.pointerType === "mouse" && pick(event)}
          >
            <defs><clipPath id="works-clip"><path d={outline} /></clipPath></defs>
            <image href="/assets/images/satellite/maddela.webp" width={width} height={height} clipPath="url(#works-clip)" preserveAspectRatio="none" />
            <g className="wk-land">{outlines.map((entry) => <path key={entry.slug} d={entry.d} className={entry.slug === place ? "is-current" : undefined} />)}</g>
            <path d={outline} className="wk-outline" />
            {mapped.map((entry) => (
              <circle key={entry.code} cx={entry.point![0]} cy={entry.point![1]} r={radius(entry)} className={`kind-${entry.kind}`} />
            ))}
            {work?.point && <circle cx={work.point[0]} cy={work.point[1]} r={radius(work) + 3 * scale} className="wk-ring" />}
          </svg>
          <div className="wk-ctl">
            <button type="button" className="btn btn-primary wk-play" onClick={play}>{playing ? "Pause" : "Play"}</button>
            <input type="range" min={firstYear} max={lastYear} value={year} style={{ "--p": `${((year - firstYear) / Math.max(lastYear - firstYear, 1)) * 100}%` } as React.CSSProperties} aria-label="Show works up to this funding year" onChange={(event) => { touched.current = true; stop(); setYear(Number(event.target.value)); }} />
            <p className="wk-now" aria-live={playing ? "off" : "polite"}><b>{year}</b><span>{mapped.length} {mapped.length === 1 ? "work" : "works"} mapped</span></p>
          </div>
        </div>
      <p className="fine mn-after">Point at or tap a dot to see the project. {mapped.length} of these {shown.length} works have a published location; the rest are in the list. DPWH reports the status of its own works, and local governments report theirs to DILG. The DPWH list ends in 2025. Satellite image: {credit}.</p>

      <details className="disclose disclose--inline mn-more">
        <summary>See the list</summary>
        <div className="disclose-body">
          {shown.length === 0 && <p>No works on record match. Choose “All barangays” or another kind of work.</p>}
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

        <div className="wk-side">
          <p className="wk-side-title">By kind</p>
          <div className="wk-stack" aria-hidden="true">
            {counts.map((entry) => entry.count > 0 && <i key={entry.key} className={`kind-${entry.key}`} style={{ flexGrow: entry.count }} />)}
          </div>
          <div className="wk-kinds" role="group" aria-label="Show one kind of work">
            <button type="button" aria-pressed={kind === "all"} onClick={() => { touched.current = true; setKind("all"); }}>All {here.length}</button>
            {counts.map((entry) => (
              <button type="button" key={entry.key} aria-pressed={kind === entry.key} onClick={() => { touched.current = true; setKind(entry.key); }}>
                <i className={`kind-${entry.key}`} aria-hidden="true" />{entry.label} {entry.count}
              </button>
            ))}
          </div>
          <div className="field works-place">
            <select value={place} aria-label="Show one barangay" onChange={(event) => choosePlace(event.target.value)}>
              <option value="">All barangays</option>
              {barangays.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
            </select>
          </div>
          {work && <aside className="wk-card" aria-live={playing ? "off" : "polite"}>
            {photo && <img src={photo.file} alt={photo.alt} />}
            <p className="wk-amount">{amountOf(work)}</p>
            {work.amount && <p className="fine">{work.office === "dpwh" ? "DPWH budget" : "Money committed"}</p>}
            <h3>{work.title}</h3>
            <dl>
              {work.barangayName && <div><dt>Barangay</dt><dd>{work.barangayName}</dd></div>}
              <div><dt>Funding year</dt><dd>{work.year}</dd></div>
              <div><dt>Status</dt><dd>{work.statusLine}</dd></div>
              <div><dt>Project of</dt><dd>{officeOf(work)}</dd></div>
              <div><dt>{work.office === "dpwh" ? "Contract number" : "Project number"}</dt><dd>{work.url ? <a href={work.url} target="_blank" rel="noopener noreferrer">{work.code}<span className="sr-only"> (opens in a new tab)</span></a> : work.code}</dd></div>
            </dl>
          </aside>}
        </div>
      </div>
    </div>
  );
}
