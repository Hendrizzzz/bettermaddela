"use client";

import { useState } from "react";

const peso = (value: number) => `₱${Math.round(value).toLocaleString("en-PH")}`;

/** Put in the kilowatt-hours from a bill and see it at the newest rate and one from about a year before. */
export function PowerBill({ now, before, nowLabel, beforeLabel }: { now: number; before: number; nowLabel: string; beforeLabel: string }) {
  const [used, setUsed] = useState(100);
  const most = 300 * Math.max(now, before);
  const change = used * (now - before);
  return (
    <div className="bill">
      <label htmlFor="bill-used">If your home uses <output htmlFor="bill-used">{used}</output> kilowatt-hours a month</label>
      <input id="bill-used" type="range" min={20} max={300} step={10} value={used} onChange={(event) => setUsed(Number(event.target.value))} />
      <ul aria-live="polite">
        {[{ label: beforeLabel, rate: before, tone: "tint" }, { label: nowLabel, rate: now, tone: "coral" }].map((row) => (
          <li key={row.label}>
            <span>{row.label}</span>
            <strong>{peso(used * row.rate)}</strong>
            <i aria-hidden="true"><b className={`tone-${row.tone}`} style={{ width: `${((used * row.rate) / most) * 100}%` }} /></i>
          </li>
        ))}
      </ul>
      <p className="bill-change"><strong>{peso(Math.abs(change))} {change > 0 ? "more" : "less"}</strong> every month</p>
    </div>
  );
}
