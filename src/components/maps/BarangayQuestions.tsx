"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { Bars } from "@/components/viz/charts";

export interface PlaceQuestion {
  key: string;
  ask: string;
  answer: string;
  note: string;
  /** How the full list below is ordered, such as "most people first". */
  list: string;
  /** Largest first. */
  values: { slug: string; value: number; text: string }[];
  /** How many of the largest are lit. */
  top: number;
}
export interface QuestionPlace { slug: string; name: string; d: string; center: [number, number] }

/** One question at a time, answered on the real map: a bigger circle means more. The full list under it follows. */
export function BarangayQuestions({ questions, places, outline, width, height, mapSources, listSources }: {
  questions: PlaceQuestion[];
  places: QuestionPlace[];
  outline: string;
  width: number;
  height: number;
  mapSources: ReactNode;
  listSources: ReactNode;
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
  const half = Math.ceil(question.values.length / 2);
  const rows = question.values.map((entry, index) => ({
    key: entry.slug, label: place(entry.slug).name, value: entry.value, text: entry.text,
    href: `/government/barangays/${entry.slug}`, tone: index < question.top ? "river" as const : "tint" as const,
  }));
  return (
    <>
    <section className="section section--wash">
      <div className="container">
        <h2 className="sr-only">Compare the barangays</h2>
        <div className="scene">
      <div className="asks" role="group" aria-label="Pick a question">
        {questions.map((entry, index) => <button type="button" key={entry.key} aria-pressed={index === current} onClick={() => { setCurrent(index); setActive(""); }}>{entry.ask}</button>)}
      </div>
      <div className="hundred-answer" aria-live="polite"><h3>{question.answer}</h3><p>{question.note}</p></div>
      <div className={question.top > 5 ? "spots spots--long" : "spots"}>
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
          {question.values.slice(0, Math.max(5, question.top)).map((entry) => (
            <li key={entry.slug} onMouseEnter={() => setActive(entry.slug)}>
              <Link href={`/government/barangays/${entry.slug}`}><span>{place(entry.slug).name}</span><strong>{entry.text}</strong></Link>
            </li>
          ))}
        </ol>
      </div>
        </div>
        {mapSources}
      </div>
    </section>
    <section className="section">
      <div className="container">
        <div className="section-head"><h2>All {question.values.length}, {question.list}</h2></div>
        <div className="cols-two">
          <Bars label={`Barangays, ${question.list}, 1 to ${half}`} max={most} rows={rows.slice(0, half)} />
          <Bars label={`Barangays, ${question.list}, ${half + 1} to ${rows.length}`} max={most} rows={rows.slice(half)} />
        </div>
        {listSources}
      </div>
    </section>
    </>
  );
}
