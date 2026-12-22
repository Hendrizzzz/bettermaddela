"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";

export interface PlaceQuestion {
  key: string;
  ask: string;
  answer: string;
  note: string;
  /** Largest first. */
  values: { slug: string; value: number; text: string }[];
  /** How many of the largest are lit. */
  top: number;
}
export interface QuestionPlace { slug: string; name: string; d: string; center: [number, number] }

/** One question at a time, answered on the real map: a bigger circle means more. */
export function BarangayQuestions({ questions, places, outline, width, height }: {
  questions: PlaceQuestion[];
  places: QuestionPlace[];
  outline: string;
  width: number;
  height: number;
}) {
  const [current, setCurrent] = useState(0);
  const [active, setActive] = useState("");
  const question = questions[current];
  const place = (slug: string) => places.find((entry) => entry.slug === slug)!;
  const frame = { left: 20, top: 20, width: width - 40, height: height - 40 };
  const most = Math.max(...question.values.map((entry) => entry.value));
  const radius = (value: number) => 1.6 + Math.sqrt(Math.max(0, value) / most) * 11;
  const named = active || question.values[0].slug;
  const [x, y] = place(named).center;
  const lift = radius(question.values.find((entry) => entry.slug === named)!.value);
  return (
    <div>
      <div className="asks" role="group" aria-label="Pick a question">
        {questions.map((entry, index) => <button type="button" key={entry.key} aria-pressed={index === current} onClick={() => { setCurrent(index); setActive(""); }}>{entry.ask}</button>)}
      </div>
      <div className="hundred-answer" aria-live="polite"><h3>{question.answer}</h3><p>{question.note}</p></div>
      <div className="spots">
        <div className="spots-map" aria-hidden="true">
          <svg viewBox={`${frame.left} ${frame.top} ${frame.width} ${frame.height}`} focusable="false" onMouseLeave={() => setActive("")}>
            <defs><clipPath id="spots-clip"><path d={outline} /></clipPath></defs>
            <image href="/assets/images/satellite/maddela.webp" width={width} height={height} clipPath="url(#spots-clip)" preserveAspectRatio="none" />
            {places.map((entry) => <path key={entry.slug} d={entry.d} />)}
            {question.values.map((entry, index) => (
              <circle
                key={entry.slug}
                cx={place(entry.slug).center[0]}
                cy={place(entry.slug).center[1]}
                style={{ "--r": radius(entry.value) } as CSSProperties}
                className={index < question.top ? "is-top" : undefined}
                onMouseEnter={() => setActive(entry.slug)}
                onClick={() => setActive(entry.slug)}
              />
            ))}
          </svg>
          <span className="map-label" style={{ left: `${((x - frame.left) / frame.width) * 100}%`, top: `${((y - lift - frame.top) / frame.height) * 100}%` }}>
            {place(named).name}, {question.values.find((entry) => entry.slug === named)!.text}
          </span>
        </div>
        <ol className="spots-list">
          {question.values.slice(0, 5).map((entry) => (
            <li key={entry.slug} onMouseEnter={() => setActive(entry.slug)}>
              <Link href={`/government/barangays/${entry.slug}`}><span>{place(entry.slug).name}</span><strong>{entry.text}</strong></Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
