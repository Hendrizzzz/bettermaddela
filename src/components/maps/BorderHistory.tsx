"use client";

import { useState } from "react";
import region from "@/data/atlas/region.json";

type Shape = "whole" | "nuevaVizcaya" | "quirino" | "maddela" | "nagtipunan" | "maddelaBefore" | "maddela1950";
interface Step {
  year: string;
  title: string;
  say: string;
  /** Shaded because it is no longer part of the same province. */
  dim?: Shape;
  lines: Shape[];
  town: Shape;
  left?: Shape;
  labels: { text: string; x: number; y: number; tone?: "town" | "left" }[];
}

const STEPS: Step[] = [
  {
    year: "1950", title: "A town of Nueva Vizcaya", lines: ["whole"], town: "maddela1950",
    say: "The order that set these borders gave Maddela 225,972 hectares, almost three times the Maddela drawn here.",
    labels: [{ text: "Nueva Vizcaya", x: 285, y: 330 }, { text: "Maddela", x: 640, y: 420, tone: "town" }],
  },
  {
    year: "1966", title: "Placed in the new Quirino subprovince", lines: ["whole", "quirino"], town: "maddelaBefore",
    say: "Quirino began as a part of Nueva Vizcaya, with Maddela inside it.",
    labels: [{ text: "Nueva Vizcaya", x: 285, y: 330 }, { text: "Quirino", x: 650, y: 235 }, { text: "Maddela", x: 640, y: 420, tone: "town" }],
  },
  {
    year: "1971", title: "Quirino becomes its own province", lines: ["quirino"], dim: "nuevaVizcaya", town: "maddelaBefore",
    say: "The law made Quirino a province of its own, subject to a local vote.",
    labels: [{ text: "Nueva Vizcaya", x: 285, y: 330 }, { text: "Quirino", x: 650, y: 235 }, { text: "Maddela", x: 640, y: 420, tone: "town" }],
  },
  {
    year: "1983", title: "Thirteen barangays leave to form Nagtipunan", lines: ["quirino"], dim: "nuevaVizcaya", town: "maddela", left: "nagtipunan",
    say: "The new town took the southern land, subject to a local vote. What stayed is the Maddela of today.",
    labels: [{ text: "Quirino", x: 650, y: 235 }, { text: "Maddela", x: 770, y: 335, tone: "town" }, { text: "Nagtipunan", x: 590, y: 500, tone: "left" }],
  },
];
const { width, height } = region;
const outside = `M0 0H${width}V${height}H0Z${region.whole}`;

function Borders({ step }: { step: Step }) {
  return (
    <>
      {step.dim && <use href={`#r-${step.dim}`} className="hist-dim" />}
      {step.left && <use href={`#r-${step.left}`} className="hist-left" />}
      <use href={`#r-${step.town}`} className="hist-town" />
      {step.lines.map((line) => <use key={line} href={`#r-${line}`} className="hist-line" />)}
    </>
  );
}

/** One real map, four moments: who Maddela belonged to and how much land it had. */
export function BorderHistory() {
  const [current, setCurrent] = useState(0);
  const step = STEPS[current];
  return (
    <div className="hist">
      <div className="hist-map">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Satellite map for ${step.year}. ${step.title}. ${step.say}`}>
          <defs>{(["whole", "nuevaVizcaya", "quirino", "maddela", "nagtipunan", "maddelaBefore", "maddela1950"] as Shape[]).map((shape) => <path key={shape} id={`r-${shape}`} d={region[shape]} />)}</defs>
          <image href="/assets/images/satellite/region.webp" width={width} height={height} preserveAspectRatio="none" />
          <path d={outside} fillRule="evenodd" className="hist-outside" />
          {STEPS.map((entry, index) => <g key={entry.year} className={index === current ? "hist-step is-on" : "hist-step"}><Borders step={entry} /></g>)}
        </svg>
        {step.labels.map(({ text, x, y, tone }) => (
          <span key={text} aria-hidden="true" className={tone ? `map-label map-label--flat map-label--${tone}` : "map-label map-label--flat"} style={{ left: `${(x / width) * 100}%`, top: `${(y / height) * 100}%` }}>{text}</span>
        ))}
      </div>
      <ol className="hist-steps">
        {STEPS.map((entry, index) => (
          <li key={entry.year}>
            <button type="button" aria-pressed={index === current} onClick={() => setCurrent(index)}>
              <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true" focusable="false"><use href="#r-whole" className="hist-mini" /><Borders step={entry} /></svg>
              <strong>{entry.year}</strong>
              <span>{entry.title}</span>
            </button>
          </li>
        ))}
      </ol>
      <p className="hist-say" aria-live="polite">{step.say}</p>
    </div>
  );
}
