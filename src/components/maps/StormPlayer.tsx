"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import type { PassingStorm } from "@/lib/storms";

/** The part of the map worth showing: Luzon and the sea the storms come from. */
const VIEW = { x: 70, y: 40, width: 860, height: 560 };
const FLIGHT = 3;
const HEADS = 8;
const LATE = new Set([7, 8, 9, 10]);
const monthOf = (storm: PassingStorm) => Number(storm.date.slice(5, 7)) - 1;
const yearOf = (storm: PassingStorm) => storm.date.slice(0, 4);
const nameOf = (storm: PassingStorm) => storm.name ?? "Unnamed";

type Mode = "all" | "playing" | "paused";

/**
 * Every storm that passed close to town, one after another, with its name. As
 * each one passes, its swirl drops into its month, so the storm months build up
 * in front of the reader. The finished picture is what loads first, and what
 * stays for people who ask for less motion.
 */
export function StormPlayer({ storms, land, town, months, townName, highlight, label }: {
  storms: PassingStorm[];
  land: string;
  town: [number, number];
  months: { short: string; long: string }[];
  townName: string;
  highlight: string;
  label: string;
}) {
  const last = storms.length;
  const [mode, setMode] = useState<Mode>("all");
  const [passed, setPassed] = useState(last);
  const [month, setMonth] = useState<number | null>(null);
  const stage = useRef<HTMLDivElement>(null);
  const lines = useRef<(SVGPathElement | null)[]>([]);
  const heads = useRef<(HTMLSpanElement | null)[]>([]);
  const lengths = useRef<number[]>([]);
  const clock = useRef<gsap.core.Tween | null>(null);
  const hand = useRef({ t: 0 });
  const touched = useRef(false);
  const play = useRef<HTMLButtonElement>(null);
  const live = useRef<Mode>("all");

  /** When each storm passes town, in seconds. Recent ones get more time. */
  const times = useMemo(() => {
    let at = storms[0].near * FLIGHT;
    const pass = storms.map((storm, index) => (index ? (at += yearOf(storm) >= "2011" ? 1.05 : 0.5) : at));
    return { pass, start: pass.map((value, index) => value - storms[index].near * FLIGHT), end: at + FLIGHT };
  }, [storms]);

  function change(next: Mode) { live.current = next; setMode(next); }

  /** Draw the moment t: how long each trail is, and where each swirl stands. */
  function draw(t: number) {
    const narrow = (stage.current?.clientWidth ?? 900) < 640;
    let free = 0;
    const count = times.pass.filter((value) => value <= t + 0.001).length;
    // A phone has room for one name on the map: the storm the large text is about.
    const told = Math.max(0, count - 1);
    storms.forEach((storm, index) => {
      const line = lines.current[index];
      if (!line) return;
      const share = Math.min(1, Math.max(0, (t - times.start[index]) / FLIGHT));
      const moving = share > 0 && share < 1;
      line.style.strokeDashoffset = String(1 - share);
      line.style.visibility = share > 0 ? "visible" : "hidden";
      line.classList.toggle("is-moving", moving);
      if (!moving || free >= HEADS) return;
      const head = heads.current[free++];
      if (!head) return;
      const size = (lengths.current[index] ??= line.getTotalLength());
      const point = line.getPointAtLength(size * share);
      const x = (point.x - VIEW.x) / VIEW.width, y = (point.y - VIEW.y) / VIEW.height;
      head.style.left = `${x * 100}%`;
      head.style.top = `${y * 100}%`;
      head.hidden = x < 0 || x > 1 || y < 0 || y > 1;
      head.className = `storm-head${LATE.has(monthOf(storm)) ? " is-late" : ""}${x > (narrow ? 0.6 : 0.8) ? " is-left" : ""}${narrow && index !== told ? " is-quiet" : ""}`;
      head.lastElementChild!.textContent = `${nameOf(storm)} ${yearOf(storm)}`;
    });
    for (; free < HEADS; free += 1) { const head = heads.current[free]; if (head) head.hidden = true; }
    setPassed(count);
  }

  function rest() {
    clock.current?.kill();
    hand.current.t = times.end;
    draw(times.end);
    change("all");
  }
  function run(from: number) {
    clock.current?.kill();
    setMonth(null);
    hand.current.t = from;
    draw(from);
    change("playing");
    clock.current = gsap.to(hand.current, { t: times.end, duration: times.end - from, ease: "none", onUpdate: () => draw(hand.current.t), onComplete: rest });
  }
  function toggle() {
    touched.current = true;
    if (mode === "playing") { clock.current?.kill(); change("paused"); }
    else run(mode === "paused" ? hand.current.t : 0);
  }
  function seek(count: number) {
    touched.current = true;
    clock.current?.kill();
    setMonth(null);
    hand.current.t = times.pass[count - 1];
    draw(hand.current.t);
    change("paused");
  }
  function pick(index: number) {
    touched.current = true;
    rest();
    setMonth(month === index ? null : index);
  }

  // Start once, when the map is really on screen, and hold while it is off screen.
  useEffect(() => {
    const node = stage.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !touched.current) { touched.current = true; run(0); }
      else if (live.current === "playing") clock.current?.paused(!entry.isIntersecting);
    }, { threshold: 0.45 });
    observer.observe(node);
    return () => { observer.disconnect(); clock.current?.kill(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const recent = storms[Math.max(0, passed - 1)];
  const special = storms.find((storm) => storm.id === highlight)!;
  const picked = month === null ? [] : storms.filter((storm) => monthOf(storm) === month);
  const date = (storm: PassingStorm) => `${months[monthOf(storm)].long} ${yearOf(storm)}`;
  const at = (x: number, y: number) => ({ left: `${((x - VIEW.x) / VIEW.width) * 100}%`, top: `${((y - VIEW.y) / VIEW.height) * 100}%` });

  return (
    <div className="storms" data-mode={mode}>
      <div className="storms-map" ref={stage}>
        <div role="img" aria-label={label}>
          <svg viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.width} ${VIEW.height}`} focusable="false" aria-hidden="true">
            <path className="storms-land" d={land} />
            {storms.map((storm, index) => (
              <path
                key={storm.id}
                ref={(node) => { lines.current[index] = node; }}
                pathLength={1}
                d={storm.d}
                className={["storm", LATE.has(monthOf(storm)) && "is-late", mode === "all" && month === null && storm === special && "is-named", month !== null && (monthOf(storm) === month ? "is-picked" : "is-dim")].filter(Boolean).join(" ")}
              />
            ))}
            {mode === "all" && month === null && <path className="storm is-named" d={special.d} />}
            <circle cx={town[0]} cy={town[1]} r="7" />
          </svg>
          <span className="map-label" aria-hidden="true" style={at(town[0], town[1] - 9)}>{townName}</span>
          {mode === "all" && month === null && <span className="storm-tag" aria-hidden="true">{nameOf(special)} {yearOf(special)}</span>}
          {Array.from({ length: HEADS }, (_, index) => (
            <span key={index} hidden aria-hidden="true" className="storm-head" ref={(node) => { heads.current[index] = node; }}><i className="bi bi-hurricane" /><b /></span>
          ))}
        </div>
      </div>

      <div className="storms-side">
        <div className="storms-now" aria-live={mode === "playing" ? "off" : "polite"}>
          {month !== null ? (
            <><strong>{months[month].long}</strong><p>{picked.length === 0 ? "No storm passed within 50 km" : `${picked.length} ${picked.length === 1 ? "storm" : "storms"} since 1951`}</p></>
          ) : mode === "all" ? (
            <><strong>{last} storms</strong><p>{yearOf(storms[0])} to {yearOf(storms[last - 1])}. Pick a month to see its storms.</p></>
          ) : passed === 0 ? (
            <><strong>{yearOf(storms[0])}</strong><p>The first storm is coming</p></>
          ) : (
            <><strong>{nameOf(recent)}</strong><p>{date(recent)}, {recent.km < 5 ? "less than 5" : recent.km} km from town</p></>
          )}
        </div>
        <div className="storms-months" role="group" aria-label="Storms by month. Pick a month to see its storms on the map.">
          {months.map((entry, index) => {
            const own = storms.map((storm, order) => ({ storm, order })).filter(({ storm }) => monthOf(storm) === index);
            return (
              <button type="button" key={entry.short} aria-pressed={month === index} aria-label={`${entry.short}, ${own.length} ${own.length === 1 ? "storm" : "storms"}`} className={LATE.has(index) ? "is-late" : undefined} onClick={() => pick(index)}>
                <span>{entry.short}</span>
                <span className="storms-count">{own.map(({ storm, order }) => <i key={storm.id} className={order < passed ? "bi bi-hurricane is-here" : "bi bi-hurricane"} aria-hidden="true" />)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="storms-tools">
        <button ref={play} type="button" className="works-play" onClick={toggle}>
          <i className={mode === "playing" ? "bi bi-pause-fill" : "bi bi-play-fill"} aria-hidden="true" />
          {mode === "playing" ? "Pause" : mode === "paused" ? "Continue" : "Play again"}
        </button>
        {mode !== "all" && <button type="button" className="storms-all" onClick={() => { touched.current = true; play.current?.focus({ preventScroll: true }); rest(); }}>Show all {last}</button>}
        <label className="works-years">
          <span>{yearOf(storms[0])}</span>
          <input type="range" min={1} max={last} value={Math.max(1, passed)} aria-label="Go to a storm" aria-valuetext={`${nameOf(recent)}, ${date(recent)}`} onChange={(event) => seek(Number(event.target.value))} />
          <span>{yearOf(storms[last - 1])}</span>
        </label>
      </div>
      {picked.length > 0 && <p className="storms-names">{picked.map((storm) => `${nameOf(storm)} ${yearOf(storm)}`).join(", ")}</p>}
    </div>
  );
}
