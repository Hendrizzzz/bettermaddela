"use client";

import { useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useMyBarangay } from "@/lib/my-barangay";

export interface MapBarangay {
  name: string;
  slug: string;
  population: number;
  d: string;
  center: [number, number];
  ring: number;
  tip: [number, number];
  homes: number;
  childrenIn10: number;
  works: number;
  photo: { file: string; alt: string } | null;
}

export interface MapCopy {
  pick: string;
  /** "{name}" stands for the barangay. */
  open: string;
  people: string;
  homes: string;
  children: string;
  /** For one work, then for any other number. */
  works: readonly [string, string];
  barangays: string;
  town: string;
  above: string;
  credit: ReactNode;
  /** Shown once a choice is kept on the device. */
  kept: string;
  forget: string;
}

const EDGE = 20;
const fill = (text: string, name: string) => text.replace("{name}", name);

/**
 * Maddela from space, cut to its own outline, with the 32 barangays drawn on
 * top. Choosing one lights it up where it really is and shows a picture and
 * the numbers people ask for. The list reaches the same places by keyboard.
 */
export function SatelliteMap({ barangays, outline, width, height, copy, locale = "en-PH" }: {
  barangays: MapBarangay[];
  outline: string;
  width: number;
  height: number;
  copy: MapCopy;
  locale?: string;
}) {
  const [active, setActive] = useState("");
  const picker = useRef<HTMLSelectElement>(null);
  const { slug: chosen, saved, choose } = useMyBarangay(barangays.map((entry) => entry.slug));
  const find = (slug: string) => barangays.find((entry) => entry.slug === slug) ?? null;
  const place = find(chosen);
  const named = find(active) ?? place;
  const format = (value: number) => value.toLocaleString(locale);
  const total = barangays.reduce((sum, entry) => sum + entry.population, 0);
  const at = ([x, y]: [number, number]) => ({ left: `${((x - EDGE) / (width - EDGE * 2)) * 100}%`, top: `${((y - EDGE) / (height - EDGE * 2)) * 100}%` });
  return (
    <div className="sat">
      {/* The map is what people look at first, so it loads ahead of the photos below it. */}
      <link rel="preload" as="image" href="/assets/images/satellite/maddela.webp" fetchPriority="high" />
      <div className="sat-map" aria-hidden="true">
        <svg viewBox={`${EDGE} ${EDGE} ${width - EDGE * 2} ${height - EDGE * 2}`} focusable="false" className={place ? "has-pick" : undefined} onMouseLeave={() => setActive("")}>
          <defs><clipPath id="sat-clip"><path d={outline} /></clipPath></defs>
          <image href="/assets/images/satellite/maddela.webp" width={width} height={height} clipPath="url(#sat-clip)" preserveAspectRatio="none" />
          {barangays.map((entry) => (
            <path
              key={entry.slug}
              d={entry.d}
              className={entry.slug === chosen ? "is-on" : undefined}
              onMouseEnter={() => setActive(entry.slug)}
              onClick={() => choose(entry.slug)}
            />
          ))}
          {place && <path d={place.d} className={place.ring ? "is-lit" : "is-lit is-large"} />}
          {place && place.ring > 0 && <circle className="sat-ring" cx={place.center[0]} cy={place.center[1]} r={place.ring} />}
        </svg>
        {named && <span className="map-label" style={at(named.tip)}>{named.name}</span>}
      </div>
      <label className="field">
        <span className="sr-only">{copy.pick}</span>
        <select ref={picker} value={chosen} onChange={(event) => choose(event.target.value)}>
          <option value="">{copy.pick}</option>
          {[...barangays].sort((a, b) => a.name.localeCompare(b.name)).map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
        </select>
      </label>
      <div className="sat-card" aria-live="polite">
        {place
          ? <img key={place.slug} lang={place.photo ? "en" : undefined} src={place.photo?.file ?? `/assets/images/satellite/barangay-${place.slug}.webp`} alt={place.photo?.alt ?? fill(copy.above, place.name)} />
          : <img src="/assets/images/satellite/town-small.webp" alt={fill(copy.above, "Maddela")} fetchPriority="low" />}
        <div>
          <p className="sat-name">{place ? place.name : "Maddela"}</p>
          <ul>
            <li><strong>{format(place ? place.population : total)}</strong> {copy.people}</li>
            {place ? (
              <>
                <li><strong>{format(place.homes)}</strong> {copy.homes}</li>
                <li><strong>{place.childrenIn10}</strong> {copy.children}</li>
                <li><strong>{place.works}</strong> {copy.works[place.works === 1 ? 0 : 1]}</li>
              </>
            ) : <li><strong>{barangays.length}</strong> {copy.barangays}</li>}
          </ul>
          {place ? <Link className="btn btn-primary" href={`/government/barangays/${place.slug}`}>{fill(copy.open, place.name)}</Link> : <p className="sat-hint">{copy.town}</p>}
        </div>
      </div>
      {saved && <p className="fine sat-kept">{copy.kept} <button type="button" onClick={() => { picker.current?.focus({ preventScroll: true }); choose(""); }}>{copy.forget}</button></p>}
      <p className="fine">{copy.credit}</p>
    </div>
  );
}
