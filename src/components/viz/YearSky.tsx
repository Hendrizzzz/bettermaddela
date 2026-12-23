"use client";

import { useEffect, useState } from "react";

/**
 * One year at a glance. Above the line, one swirl for every storm that passed
 * close by in that month. Below it, how much rain usually falls. Without
 * storms it shows the rain alone.
 */
export function YearSky({ months, storms, rain, label, copy }: {
  months: string[];
  storms?: number[];
  rain: number[];
  label: string;
  copy: { storms?: string; rain: string; now: string };
}) {
  const [today, setToday] = useState<number | null>(null);
  useEffect(() => setToday(new Date().getMonth()), []);
  const most = Math.max(...(storms ?? [1])), wettest = Math.max(...rain);
  return (
    <div className={storms ? "sky" : "sky sky--rain"}>
      {storms && <p className="sky-key"><i className="bi bi-hurricane" aria-hidden="true" />{copy.storms}</p>}
      <div className="sky-year" role="img" aria-label={label}>
        {months.map((month, index) => (
          <div key={month} className={storms && storms[index] >= most * 0.75 ? "is-peak" : undefined} aria-hidden="true">
            {storms && <span className="sky-storms">{Array.from({ length: storms[index] }, (_, storm) => <i key={storm} className="bi bi-hurricane" />)}</span>}
            <span className={index === today ? "sky-month is-now" : "sky-month"}><span className="sky-long">{month}</span><span className="sky-short">{month[0]}</span>{index === today && <b>{copy.now}</b>}</span>
            <span className="sky-rain"><i style={{ height: `${(rain[index] / wettest) * 100}%` }} /></span>
          </div>
        ))}
      </div>
      <p className="sky-key"><i className="bi bi-droplet-fill" aria-hidden="true" />{copy.rain}</p>
    </div>
  );
}
