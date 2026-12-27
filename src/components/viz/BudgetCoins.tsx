"use client";

import { useState } from "react";
import type { BudgetKind, BudgetLine } from "@/lib/national-budget";
import { useMyBarangay } from "@/lib/my-barangay";

const COIN = 5e6;
const KINDS: { kind: BudgetKind; label: string; icon: string }[] = [
  { kind: "road", label: "Roads and bridges", icon: "bi-signpost-2" },
  { kind: "flood", label: "Flood control", icon: "bi-water" },
  { kind: "water", label: "Water supply", icon: "bi-droplet" },
  { kind: "building", label: "Buildings", icon: "bi-building" },
];
const ICON = Object.fromEntries(KINDS.map(({ kind, icon }) => [kind, icon]));
const sum = (lines: BudgetLine[]) => lines.reduce((total, line) => total + line.amount, 0);
const millions = (value: number) => `₱${Number((value / 1e6).toFixed(value < 1e7 ? 1 : 0)).toLocaleString("en-PH")}`;
const projects = (count: number) => `${count} ${count === 1 ? "project" : "projects"}`;

/** One coin for every ₱5 million of each kind, so the piles can be compared by eye. */
const coinsOf = (lines: BudgetLine[]) => KINDS.flatMap(({ kind }) => {
  const amount = sum(lines.filter((line) => line.kind === kind));
  return Array.from({ length: amount ? Math.max(1, Math.round(amount / COIN)) : 0 }, () => kind);
});

function Lines({ lines, names, place, years }: { lines: BudgetLine[]; names: Record<string, string>; place: string; years: boolean }) {
  return (
    <ul className="budget-lines">
      {lines.map((line, index) => {
        const shared = place ? line.places.filter((slug) => slug !== place).map((slug) => names[slug]) : [];
        const facts = [years && line.year, shared.length > 0 && `shared with ${shared.join(" and ")}`].filter(Boolean).join(", ");
        return (
          <li key={index}>
            <i className={`bi ${ICON[line.kind]}`} aria-hidden="true" />
            <strong>{millions(line.amount)} million</strong>
            <span>{line.title}{facts && <small>{facts}</small>}</span>
          </li>
        );
      })}
    </ul>
  );
}

/** What the national budget set aside for Maddela, as piles of coins. Pick a year or a barangay to see the projects. */
export function BudgetCoins({ lines, next, nextAsOf, nextChecked, barangays, documents }: {
  lines: BudgetLine[];
  /** Next year's lines, approved by Congress but not yet law. */
  next: BudgetLine[];
  /** Printed dates: when both houses approved the draft, and when we last checked it. */
  nextAsOf: string;
  nextChecked: string;
  barangays: { slug: string; name: string }[];
  documents: Record<number, { href: string; size: string }[]>;
}) {
  const { slug: mine } = useMyBarangay(barangays.map(({ slug }) => slug));
  const [picked, setPicked] = useState<string | null>(null);
  const [year, setYear] = useState<number | null>(null);
  const place = picked ?? mine;
  const names = Object.fromEntries(barangays.map(({ slug, name }) => [slug, name]));
  const nextYear = next[0].year;
  const all = [...lines, ...next];
  const years = [...new Set(all.map((line) => line.year))].sort();
  const here = (line: BudgetLine) => !place || line.places.includes(place);

  // The whole town opens on this year. A barangay opens on every year, since most have only a few lines.
  const open = year ?? (place ? null : nextYear - 1);
  const shown = all.filter((line) => here(line) && (open ? line.year === open : line.year < nextYear)).sort((a, b) => (open ? 0 : b.year - a.year) || b.amount - a.amount);
  // Lines for Maddela that name no barangay, so a small pile is not read as "got nothing".
  const unnamed = place ? all.filter((line) => !line.places.length && (open ? line.year === open : line.year < nextYear)) : [];
  const where = place ? names[place] : "Maddela";
  const title = !shown.length
    ? `No project names ${where}${open ? ` in ${open}` : ""}`
    : `${where}, ${open ?? `${years[0]} to ${nextYear - 1}`}: ${millions(sum(shown))} million for ${projects(shown.length)}`;

  return (
    <div className="budget">
      <label className="field">
        <span className="sr-only">Pick a barangay</span>
        <select value={place} onChange={(event) => { setPicked(event.target.value); setYear(null); }}>
          <option value="">All of Maddela</option>
          {barangays.map(({ slug, name }) => <option key={slug} value={slug}>{name}</option>)}
        </select>
      </label>

      <div className="piles" role="group" aria-label="Pick a year">
        {years.map((entry) => {
          const every = all.filter((line) => line.year === entry);
          const ours = every.filter(here);
          const coins = coinsOf(ours);
          const rest = place ? Math.max(0, coinsOf(every).length - coins.length) : 0;
          const draft = entry === nextYear;
          return (
            <button
              type="button"
              key={entry}
              className={draft ? "pile is-draft" : "pile"}
              aria-pressed={open === entry}
              onClick={() => setYear(open === entry && place ? null : entry)}
            >
              <span className="pile-sum">{ours.length ? `${millions(sum(ours))}M` : <small>none named</small>}</span>
              <span className="pile-coins">
                {coins.map((kind, index) => <i key={index} className={`coin coin--${kind}`} />)}
                {Array.from({ length: rest }, (_, index) => <i key={`rest-${index}`} className="coin" />)}
              </span>
              <span className="pile-year">{entry}{draft && <small>not final</small>}{ours.length > 0 && <span className="sr-only">, {projects(ours.length)}</span>}</span>
            </button>
          );
        })}
      </div>
      <p className="key" aria-hidden="true">
        <span>One coin is ₱5 million</span>
        {KINDS.map(({ kind, label }) => <span key={kind}><i className={`coin coin--${kind}`} />{label}</span>)}
      </p>

      <div className="budget-open" aria-live="polite">
        <h3>{title}</h3>
        {open === nextYear && <p>This {nextYear} draft was approved by both houses on {nextAsOf} and was not yet signed when checked on {nextChecked}.</p>}
        {(place === "villa-hermosa-norte" || place === "villa-hermosa-sur") && <p>The budget also has projects in “Villa Norte” and “Villa Sur”. We leave them out here because it does not say which barangay it means.</p>}
        {unnamed.length > 0 && <p>Another {millions(sum(unnamed))} million for Maddela {open ? `in ${open}` : `from ${years[0]} to ${nextYear - 1}`} names no barangay, so some of it may be here.</p>}
        <Lines lines={shown.slice(0, 6)} names={names} place={place} years={!open} />
        {shown.length > 6 && (
          <details className="disclose disclose--inline" key={`${place}-${open}`}>
            <summary>See the other {shown.length - 6}</summary>
            <Lines lines={shown.slice(6)} names={names} place={place} years={!open} />
          </details>
        )}
        {open && documents[open] && (
          <p className="fine">
            {open === nextYear ? `Read it in the ${nextYear} bicameral report (draft):` : "Read it in the official budget:"} {documents[open].map(({ href, size }, index) => (
              <span key={href}>{index > 0 && ", "}<a href={href} target="_blank" rel="noreferrer">{size}</a></span>
            ))}
          </p>
        )}
      </div>
    </div>
  );
}
