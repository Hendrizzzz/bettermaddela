"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, type PointerEvent } from "react";
import { useMyBarangay } from "@/lib/my-barangay";

export interface ChoroplethPlace {
  slug: string;
  name: string;
  d: string;
  population: number;
  homes: number;
  /** 0 (fewest people) to 4 (most). */
  step: number;
}

const format = (value: number) => value.toLocaleString("en-PH");

/**
 * The 32 barangays shaded by how many people live there. Pointing names one and compares it;
 * a click opens its page. Keyboards and screen readers use the list of links below the map and
 * the picker, which this device remembers.
 */
export function BarangayChoropleth({ places, outline, viewBox, labels, label }: {
  places: ChoroplethPlace[];
  outline: string;
  viewBox: string;
  labels: { slug: string; name: string; x: number; y: number }[];
  label: string;
}) {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<{ place: ChoroplethPlace; x: number; y: number } | null>(null);
  const [left, top, width, height] = viewBox.split(" ").map(Number);
  const move = (event: PointerEvent<SVGSVGElement>) => {
    const slug = (event.target as SVGElement).dataset?.slug;
    const place = slug && places.find((entry) => entry.slug === slug);
    const rect = box.current?.getBoundingClientRect();
    if (!place || !rect) return setTip(null);
    setTip({ place, x: event.clientX - rect.left, y: event.clientY - rect.top });
  };
  return (
    <div className="choro-box" ref={box}>
      <svg
        className="choro"
        viewBox={viewBox}
        role="img"
        aria-label={label}
        onPointerMove={move}
        onPointerLeave={() => setTip(null)}
        onClick={(event) => {
          const slug = (event.target as SVGElement).dataset?.slug;
          if (slug) router.push(`/government/barangays/${slug}`);
        }}
      >
        {places.map((place, index) => (
          <path
            key={place.slug}
            className={`fade choro-step-${place.step}${tip?.place.slug === place.slug ? " is-on" : ""}`}
            style={{ "--i": index % 16 } as React.CSSProperties}
            d={place.d}
            data-slug={place.slug}
          />
        ))}
        <path className="choro-outline" d={outline} />
      </svg>
      {labels.map((entry) => (
        <span key={entry.slug} className="choro-label" aria-hidden="true" style={{ left: `${((entry.x - left) / width) * 100}%`, top: `${((entry.y - top) / height) * 100}%` }}>{entry.name}</span>
      ))}
      <div className="choro-tip" aria-hidden="true" style={tip ? { left: tip.x, top: tip.y, opacity: 1 } : undefined}>
        {tip && (
          <>
            <b>{tip.place.name}</b>
            <span>{format(tip.place.population)} people, {format(tip.place.homes)} households, 2024</span>
          </>
        )}
      </div>
    </div>
  );
}

/** Go straight to one barangay. The choice stays on this device, like the picker on Home. */
export function BarangayPicker({ places }: { places: { slug: string; name: string }[] }) {
  const sorted = [...places].sort((a, b) => a.name.localeCompare(b.name, "en-PH"));
  const { slug, choose } = useMyBarangay(sorted.map((place) => place.slug));
  const chosen = sorted.find((place) => place.slug === slug);
  return (
    <div className="choro-pick">
      <label htmlFor="choro-pick">Your barangay</label>
      <div>
        <select id="choro-pick" value={slug} onChange={(event) => choose(event.target.value)}>
          <option value="">Choose a barangay</option>
          {sorted.map((place) => <option key={place.slug} value={place.slug}>{place.name}</option>)}
        </select>
        {chosen && (
          <Link className="text-link" href={`/government/barangays/${chosen.slug}/`}>
            Open {chosen.name} <i className="bi bi-arrow-right" aria-hidden="true" />
          </Link>
        )}
      </div>
    </div>
  );
}
