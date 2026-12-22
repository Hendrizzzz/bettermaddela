import type { ReactNode } from "react";

export type Tone = "river" | "forest" | "coral" | "sky" | "mint" | "tint" | "ink";

const PERSON = "M10 0a4.6 4.6 0 1 1 0 9.2A4.6 4.6 0 0 1 10 0Zm-5 10.6h10a4 4 0 0 1 4 4V24h-3.4v11H4.4V24H1v-9.4a4 4 0 0 1 4-4Z";

/** One hundred people, some highlighted, filled row by row from the top. */
export function PeopleGrid({ filled, total = 100, label, tone = "coral" }: { filled: number; total?: number; label: string; tone?: Tone }) {
  return (
    <div className="people-grid" role="img" aria-label={label}>
      {Array.from({ length: total }, (_, index) => (
        <svg key={index} viewBox="0 0 20 35" aria-hidden="true" className={index < filled ? `fill-${tone}` : "fill-tint"}><path d={PERSON} /></svg>
      ))}
    </div>
  );
}

/** One bar cut into parts of a whole, with the words on or under each part. */
export function SplitBar({ parts, label, format = (value) => `${Math.round(value)}%` }: {
  parts: { label: string; value: number; tone: Tone; text?: string }[];
  label: string;
  format?: (share: number) => string;
}) {
  const total = parts.reduce((sum, part) => sum + part.value, 0);
  return (
    <div className="share" role="img" aria-label={label}>
      <div className="share-track" aria-hidden="true">
        {parts.map((part) => <span key={part.label} className={`tone-${part.tone}`} style={{ flexGrow: part.value }} />)}
      </div>
      <ul aria-hidden="true">
        {parts.map((part) => (
          <li key={part.label}>
            <i className={`tone-${part.tone}`} />
            <span>{part.label}</span>
            <strong>{part.text ?? format((part.value / total) * 100)}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ranked bars with the label above and the value at the end of each bar. */
export function Bars({ rows, max, label }: {
  rows: { key: string; label: ReactNode; value: number; text: string; tone?: Tone; href?: string; icon?: string }[];
  max?: number;
  label: string;
}) {
  const top = max ?? Math.max(...rows.map((row) => row.value));
  return (
    <ul className="hbars" aria-label={label}>
      {rows.map((row) => {
        const inner = (
          <>
            {row.icon && <i className={`bi ${row.icon}`} aria-hidden="true" />}
            <span className="hbars-label">{row.label}</span>
            <strong>{row.text}</strong>
            <span className="hbars-track" aria-hidden="true"><span className={`tone-${row.tone ?? "river"}`} style={{ width: `${Math.max((row.value / top) * 100, 0.6)}%` }} /></span>
          </>
        );
        return <li key={row.key} className={row.icon ? "has-icon" : undefined}>{row.href ? <a href={row.href}>{inner}</a> : <div>{inner}</div>}</li>;
      })}
    </ul>
  );
}

export interface TrendPoint {
  x: number;
  y: number;
  /** Shown under the line. Leave empty to keep the axis quiet. */
  label: string;
  text: string;
  strong?: boolean;
  /** The years before this point are missing, so no line is drawn into it. */
  gap?: boolean;
}

/** A line from zero, drawn once per screen size so its text never shrinks below the page text. */
export function Trend({ points, label, tone = "river", band, compact = false, dots = true }: {
  points: TrendPoint[];
  label: string;
  tone?: Tone;
  band?: { index: number; low: number; high: number };
  compact?: boolean;
  dots?: boolean;
}) {
  const draw = (width: number, height: number, size: number, kind: string) => {
    const pad = { left: size * 0.6, right: size * 0.6, top: size * 2.8, bottom: size * 2.2 };
    const minX = points[0].x, maxX = points[points.length - 1].x;
    const maxY = Math.max(...points.map((point) => point.y), band?.high ?? 0) * 1.06;
    const px = (value: number) => pad.left + ((value - minX) / (maxX - minX)) * (width - pad.left - pad.right);
    const py = (value: number) => height - pad.bottom - (value / maxY) * (height - pad.top - pad.bottom);
    const base = height - pad.bottom;
    const runs: TrendPoint[][] = [];
    points.forEach((point) => { if (point.gap || !runs.length) runs.push([point]); else runs[runs.length - 1].push(point); });
    const line = (run: TrendPoint[]) => run.map((point, index) => `${index ? "L" : "M"}${px(point.x).toFixed(1)} ${py(point.y).toFixed(1)}`).join("");
    const last = points.length - 1;
    // Keep the first and last label, then any other that has room.
    const roomy = (gap: number) => {
      const kept: number[] = [0, last];
      points.forEach((point, index) => {
        if (point.label && kept.every((other) => other === index || Math.abs(px(points[other].x) - px(point.x)) >= gap)) kept.push(index);
      });
      return new Set(kept);
    };
    const years = roomy(size * 4.4), values = roomy(size * 6.4);
    return (
      <svg viewBox={`0 0 ${width} ${height}`} className={`trend trend--${kind}`} aria-hidden="true">
        {runs.map((run, index) => <path key={index} d={`${line(run)}L${px(run[run.length - 1].x).toFixed(1)} ${base}L${px(run[0].x).toFixed(1)} ${base}Z`} className="trend-area" />)}
        <line x1={0} x2={width} y1={base} y2={base} className="trend-base" />
        {band && <line x1={px(points[band.index].x)} x2={px(points[band.index].x)} y1={py(band.low)} y2={py(band.high)} className="trend-band" />}
        {runs.map((run, index) => <path key={index} d={line(run)} className={`trend-line stroke-${tone}`} />)}
        {points.map((point, index) => {
          const anchor = index === 0 ? "start" : index === last ? "end" : "middle";
          const x = index === 0 ? 0 : index === last ? width : px(point.x);
          const strong = point.strong ?? (index === 0 || index === last);
          // The first label runs to the right, so it also has to clear the points beside it.
          const under = index === 0 ? points.filter((other) => px(other.x) - px(point.x) < size * 4.5) : [point];
          const top = Math.min(...under.map((other) => py(other.y)));
          return (
            <g key={`${point.x}`} className={strong ? "is-strong" : undefined}>
              {(dots || strong) && <circle cx={px(point.x)} cy={py(point.y)} r={strong ? size * 0.5 : size * 0.34} className={`fill-${tone}`} />}
              {(strong || (kind !== "phone" && values.has(index) && point.label)) && <text x={x} y={top - size * 1.05} textAnchor={anchor} fontSize={strong ? size * 1.5 : size}>{point.text}</text>}
              {point.label && years.has(index) && <text x={x} y={height - size * 0.5} textAnchor={anchor} fontSize={size} className="trend-year">{point.label}</text>}
            </g>
          );
        })}
      </svg>
    );
  };
  return <div className="trend-wrap" {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}>{draw(350, 250, 16, "phone")}{compact ? draw(540, 320, 16, "wide") : <>{draw(720, 320, 16, "mid")}{draw(1100, 340, 17, "wide")}</>}</div>;
}

/** Every barangay as a dot on one line, with this one picked out. */
export function DotStrip({ values, current, label, format }: { values: number[]; current: number; label: string; format: (value: number) => string }) {
  const low = Math.min(...values), high = Math.max(...values);
  const at = (value: number) => ((value - low) / (high - low)) * 100;
  return (
    <div className="dots" role="img" aria-label={label}>
      <div className="dots-line" aria-hidden="true">
        {values.map((value, index) => <i key={index} style={{ left: `${at(value)}%` }} />)}
        <i className="is-current" style={{ left: `${at(current)}%` }} />
      </div>
      <p aria-hidden="true"><span>{format(low)}</span><span>{format(high)}</span></p>
    </div>
  );
}

/** Two bars back to back for each age group. */
export function Pyramid({ rows, left, right, label, format }: {
  rows: { label: string; left: number; right: number }[];
  left: string;
  right: string;
  label: string;
  format: (value: number) => string;
}) {
  const top = Math.max(...rows.flatMap((row) => [row.left, row.right]));
  return (
    <div className="pyramid" role="img" aria-label={label}>
      <p aria-hidden="true"><strong className="text-river">{left}</strong><span>Age</span><strong className="text-forest">{right}</strong></p>
      <ul aria-hidden="true">
        {rows.map((row) => (
          <li key={row.label}>
            <span className="pyramid-side"><em>{format(row.left)}</em><i className="tone-river" style={{ width: `${(row.left / top) * 78}%` }} /></span>
            <span className="pyramid-age">{row.label}</span>
            <span className="pyramid-side"><i className="tone-forest" style={{ width: `${(row.right / top) * 78}%` }} /><em>{format(row.right)}</em></span>
          </li>
        ))}
      </ul>
    </div>
  );
}
