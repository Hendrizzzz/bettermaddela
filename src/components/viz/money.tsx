import type { CSSProperties, ReactNode } from "react";

/** Chart colours, all from the closed palette. River is the brand green. */
export type Fill = "river" | "forest" | "sage" | "coral" | "sky" | "tint" | "ink" | "road" | "building" | "water" | "bridge";

const stagger = (index: number) => ({ "--i": index }) as CSSProperties;
const fixed = (value: number) => value.toFixed(1);

/** ₱440M, or ₱47.0M under a hundred million. */
export const millions = (value: number) => {
  const m = value / 1e6;
  return `₱${m >= 100 ? Math.round(m).toLocaleString("en-PH") : m.toFixed(1)}M`;
};

/**
 * One chart drawn twice: wide for a computer, narrow for a phone, so its text keeps a readable
 * size on both. CSS shows the one that fits. Readers of either hear the same label.
 */
export function Sizes({ label, wide, narrow, className }: { label: string; wide: ReactNode; narrow: ReactNode; className?: string }) {
  return (
    <div className={className ? `mn-viz ${className}` : "mn-viz"} role="img" aria-label={label}>
      <div className="mn-wide" aria-hidden="true">{wide}</div>
      <div className="mn-narrow" aria-hidden="true">{narrow}</div>
    </div>
  );
}

export interface Stream { label: string; value: number; fill: Fill }

/**
 * Where a year's money came from and where it went. Both sides add to the same total, so the
 * left and right columns are the same height and meet in one block.
 */
export function MoneyFlow({ into, out, centre, label }: { into: Stream[]; out: Stream[]; centre: [string, string]; label: string }) {
  const total = into.reduce((sum, stream) => sum + stream.value, 0);
  const draw = (W: number, H: number, side: number, midW: number, words: boolean) => {
    const gap = words ? 10 : 6, nodeW = words ? 14 : 10, top = 10;
    const scale = (H - top * 2 - gap * (Math.max(into.length, out.length) - 1)) / total;
    const midX = (W - midW) / 2, leftX = side, rightX = W - side - nodeW;
    const midH = total * scale + gap * (Math.max(into.length, out.length) - 1), midY = (H - midH) / 2;
    const flows: ReactNode[] = [], nodes: ReactNode[] = [];
    const tags: { y: number; stream: Stream; right: boolean }[] = [];
    const lay = (streams: Stream[], right: boolean) => {
      let at = top, mid = midY;
      streams.forEach((stream, index) => {
        const h = stream.value * scale;
        const x = right ? rightX : leftX, near = right ? midX + midW : midX, far = right ? rightX : leftX + nodeW, bend = (near + far) / 2;
        nodes.push(<rect key={`n${right}${index}`} className={`grow-y fill-${stream.fill}`} style={stagger(index + (right ? 8 : 0))} x={x} y={fixed(at)} width={nodeW} height={fixed(h)} />);
        flows.push(<path key={`f${right}${index}`} className={`fade mn-flow-band fill-${stream.fill}`} style={stagger(index + (right ? 10 : 4))} d={`M${far} ${fixed(at)}C${bend} ${fixed(at)} ${bend} ${fixed(mid)} ${near} ${fixed(mid)}V${fixed(mid + h)}C${bend} ${fixed(mid + h)} ${bend} ${fixed(at + h)} ${far} ${fixed(at + h)}Z`} />);
        tags.push({ y: at + h / 2, stream, right });
        at += h + gap;
        mid += h + (index < streams.length - 1 ? gap : 0);
      });
    };
    lay(into, false);
    lay(out, true);
    // Labels at least 38 units apart, pushed up from the foot when they would run off it.
    const place = (list: typeof tags) => {
      for (let index = 1; index < list.length; index++) list[index].y = Math.max(list[index].y, list[index - 1].y + 38);
      const over = list[list.length - 1].y - (H - 14);
      if (over > 0) for (let index = list.length - 1; index >= 0; index--) { list[index].y -= over; if (index && list[index].y - list[index - 1].y >= 38) break; }
      return list;
    };
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="mn-svg">
        {flows}
        {nodes}
        <rect className="grow-y mn-flow-mid" x={midX} y={fixed(midY)} width={midW} height={fixed(midH)} rx={4} />
        <text x={W / 2} y={H / 2 - (words ? 6 : 4)} textAnchor="middle" className={words ? "mn-flow-total" : "mn-flow-total is-small"}>{centre[0]}</text>
        <text x={W / 2} y={H / 2 + (words ? 16 : 12)} textAnchor="middle" className="mn-flow-sub">{centre[1]}</text>
        {words && [false, true].flatMap((right) => place(tags.filter((tag) => tag.right === right)).map(({ y, stream }) => {
          const x = right ? rightX + nodeW + 14 : leftX - 14, anchor = right ? "start" : "end";
          return (
            <g key={`${right}${stream.label}`}>
              <text x={x} y={fixed(y - 2)} textAnchor={anchor} className="mn-val">{millions(stream.value)}</text>
              <text x={x} y={fixed(y + 15)} textAnchor={anchor}>{stream.label}</text>
            </g>
          );
        }))}
      </svg>
    );
  };
  const list = (title: string, streams: Stream[]) => (
    <div>
      <p className="mn-flow-key-title">{title}</p>
      <ul className="mn-legend mn-legend--list">
        {streams.map((stream) => <li key={stream.label}><i className={`fill-${stream.fill} tone-${stream.fill}`} />{stream.label}<b>{millions(stream.value)}</b></li>)}
      </ul>
    </div>
  );
  return (
    <Sizes
      label={label}
      className="mn-viz--flow"
      wide={draw(1100, 460, 230, 120, true)}
      narrow={<>{draw(340, 300, 4, 76, false)}<div className="mn-flow-key">{list("Money in", into)}{list("Money out", out)}</div></>}
    />
  );
}

export interface LinePoint { x: number; y: number; text: string; tick: string }

/**
 * A line from zero with every value written over its point. `dashedAfter` holds the indexes
 * after which no figure was published, so that stretch is drawn dashed and left unfilled.
 */
export function LineChart({ points, label, yMax, dashedAfter = [], even = false, wide = [1100, 320], narrow = [330, 240] }: {
  points: LinePoint[];
  label: string;
  yMax?: number;
  dashedAfter?: number[];
  /** Space the points evenly instead of by their x value. */
  even?: boolean;
  wide?: [number, number];
  narrow?: [number, number];
}) {
  const draw = ([w, h]: [number, number], room: number) => {
    const [pt, pr, pb, pl] = [30, w > 600 ? 40 : 24, 36, w > 600 ? 48 : 24];
    const xs = points.map((point, index) => (even ? index : point.x));
    const x0 = Math.min(...xs), x1 = Math.max(...xs);
    const top = yMax ?? Math.max(...points.map((point) => point.y)) * 1.15;
    const X = (index: number) => pl + ((xs[index] - x0) / (x1 - x0)) * (w - pl - pr);
    const Y = (value: number) => pt + (1 - value / top) * (h - pt - pb);
    const base = Y(0);
    const runs: { from: number; to: number; dashed: boolean }[] = [];
    points.forEach((_, index) => {
      if (index === 0) return;
      const dashed = dashedAfter.includes(index - 1);
      const last = runs[runs.length - 1];
      if (last && last.dashed === dashed) last.to = index;
      else runs.push({ from: index - 1, to: index, dashed });
    });
    const path = (from: number, to: number) => points.slice(from, to + 1).map((point, offset) => `${offset ? "L" : "M"}${fixed(X(from + offset))} ${fixed(Y(point.y))}`).join("");
    // Keep the last value and any other with room beside the ones already kept.
    const kept: number[] = [points.length - 1];
    points.forEach((_, index) => { if (kept.every((other) => Math.abs(X(other) - X(index)) >= room)) kept.push(index); });
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="mn-svg">
        <line className="mn-axis" x1={pl - 20 > 0 ? pl - 20 : 0} x2={w - pr + (pr > 20 ? 20 : 0)} y1={base} y2={base} />
        {runs.filter((run) => !run.dashed).map((run) => <path key={`a${run.from}`} className="fade mn-area" d={`${path(run.from, run.to)}L${fixed(X(run.to))} ${base}L${fixed(X(run.from))} ${base}Z`} />)}
        {runs.map((run) => run.dashed
          ? <path key={`l${run.from}`} className="mn-gap" d={path(run.from, run.to)} />
          : <path key={`l${run.from}`} className="draw mn-line" pathLength={1} d={path(run.from, run.to)} />)}
        {points.map((point, index) => (
          <g key={point.tick}>
            <circle className="fade mn-dot" style={stagger(index + 6)} cx={fixed(X(index))} cy={fixed(Y(point.y))} r={5} />
            {kept.includes(index) && <text className="fade mn-val" style={stagger(index + 6)} x={fixed(X(index))} y={fixed(Y(point.y) - 14)} textAnchor="middle">{point.text}</text>}
            <text x={fixed(X(index))} y={h - 10} textAnchor="middle">{point.tick}</text>
          </g>
        ))}
      </svg>
    );
  };
  return <Sizes label={label} wide={draw(wide, 64)} narrow={draw(narrow, 58)} />;
}

export interface Column { key: string; tick: string; text: string; parts: { value: number; fill: Fill }[] }

/** Columns, stacked when they have parts. A phone gets the same as bars across, one row a column. */
export function Columns({ columns, label, max, height = 280 }: { columns: Column[]; label: string; max?: number; height?: number }) {
  const sum = (column: Column) => column.parts.reduce((total, part) => total + part.value, 0);
  const top = max ?? Math.max(...columns.map(sum)) * 1.08;
  const W = 1100, foot = height - 34, room = foot - 40, bw = W / columns.length;
  const wide = (
    <svg viewBox={`0 0 ${W} ${height}`} className="mn-svg">
      <line className="mn-axis" x1={0} x2={W} y1={foot} y2={foot} />
      {columns.map((column, index) => {
        const x = index * bw + bw * 0.2, width = bw * 0.6;
        let y = foot;
        return (
          <g key={column.key}>
            <g className="grow-y" style={stagger(index)}>
              {column.parts.map((part, at) => {
                const h = (part.value / top) * room;
                y -= h;
                return h > 0 ? <rect key={at} className={`fill-${part.fill}`} x={fixed(x)} y={fixed(y)} width={fixed(width)} height={fixed(h)} /> : null;
              })}
            </g>
            <text className="fade mn-val" style={stagger(index + 4)} x={fixed(x + width / 2)} y={fixed(y - 8)} textAnchor="middle">{column.text}</text>
            <text x={fixed(x + width / 2)} y={height - 10} textAnchor="middle">{column.tick}</text>
          </g>
        );
      })}
    </svg>
  );
  const narrow = (
    <ul className="mn-rows">
      {columns.map((column) => (
        <li key={column.key}>
          <span>{column.tick}</span>
          <span className="mn-rows-track">{column.parts.map((part, at) => part.value > 0 && <i key={at} className={`tone-${part.fill}`} style={{ width: `${(part.value / top) * 100}%` }} />)}</span>
          <b>{column.text}</b>
        </li>
      ))}
    </ul>
  );
  return <Sizes label={label} wide={wide} narrow={narrow} className="mn-viz--columns" />;
}

/** Ranked bars: the name, a track, and the amount. */
export function HBars({ rows, label }: { rows: { key: string; label: string; value: number; text: string }[]; label: string }) {
  const top = Math.max(...rows.map((row) => row.value));
  return (
    <ul className="mn-hbars" aria-label={label}>
      {rows.map((row, index) => (
        <li key={row.key}>
          <span className="mn-hbars-name">{row.label}</span>
          <span className="mn-hbars-track" aria-hidden="true"><i className="grow-x" style={{ ...stagger(index), width: `${Math.max((row.value / top) * 100, 0.8)}%` }} /></span>
          <b>{row.text}</b>
        </li>
      ))}
    </ul>
  );
}

/** Men and women by age, back to back, oldest at the top. */
export function AgeSex({ rows, label }: { rows: { age: string; male: number; female: number }[]; label: string }) {
  const top = Math.max(...rows.flatMap((row) => [row.male, row.female]));
  const format = (value: number) => value.toLocaleString("en-PH");
  return (
    <div className="mn-agesex" role="img" aria-label={label}>
      <p className="mn-legend" aria-hidden="true"><span><i className="tone-river" />Male</span><span><i className="tone-coral" />Female</span></p>
      <ul className="mn-pyr" aria-hidden="true">
        {[...rows].reverse().map((row, index) => (
          <li key={row.age}>
            <em>{format(row.male)}</em>
            <span className="mn-pyr-m"><i className="grow-x" style={{ ...stagger(index), width: `${((row.male / top) * 100).toFixed(1)}%` }} /></span>
            <span className="mn-pyr-age">{row.age}</span>
            <span className="mn-pyr-f"><i className="grow-x" style={{ ...stagger(index), width: `${((row.female / top) * 100).toFixed(1)}%` }} /></span>
            <em>{format(row.female)}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** A few bars, one of which may carry the range its estimate probably falls in. */
export function RangeBars({ bars, max, label }: { bars: { tick: string; value: number; text: string; range?: [number, number] }[]; max: number; label: string }) {
  const draw = (W: number, H: number) => {
    const foot = H - 38, room = foot - 40, step = (W - 80) / bars.length, bw = Math.min(68, step * 0.5);
    const Y = (value: number) => foot - (value / max) * room;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="mn-svg">
        <line className="mn-axis" x1={40} x2={W - 40} y1={foot} y2={foot} />
        {bars.map((bar, index) => {
          const x = 40 + step * (index + 0.5);
          return (
            <g key={bar.tick}>
              <rect className="grow-y fill-river" style={stagger(index)} x={fixed(x - bw / 2)} y={fixed(Y(bar.value))} width={fixed(bw)} height={fixed(foot - Y(bar.value))} rx={2} />
              <text className="fade mn-val" style={stagger(index + 3)} x={fixed(bar.range ? x + bw / 2 + 8 : x)} y={fixed(Y(bar.value) - 10)} textAnchor={bar.range ? "start" : "middle"}>{bar.text}</text>
              <text x={fixed(x)} y={H - 12} textAnchor="middle">{bar.tick}</text>
              {bar.range && (
                <g className="fade mn-range" style={stagger(5)}>
                  <line x1={fixed(x)} x2={fixed(x)} y1={fixed(Y(bar.range[1]))} y2={fixed(Y(bar.range[0]))} />
                  <line x1={fixed(x - 8)} x2={fixed(x + 8)} y1={fixed(Y(bar.range[1]))} y2={fixed(Y(bar.range[1]))} />
                  <line x1={fixed(x - 8)} x2={fixed(x + 8)} y1={fixed(Y(bar.range[0]))} y2={fixed(Y(bar.range[0]))} />
                </g>
              )}
            </g>
          );
        })}
      </svg>
    );
  };
  return <Sizes label={label} wide={draw(560, 300)} narrow={draw(330, 250)} />;
}

/** A section heading with its one line of context, and an optional link on the right. */
export function SectionHead({ title, sub, more, id }: { title: ReactNode; sub?: ReactNode; more?: ReactNode; id?: string }) {
  return (
    <div className="mn-head">
      <div>
        <h2 id={id} className="rise">{title}</h2>
        {sub && <p className="rise" style={stagger(1)}>{sub}</p>}
      </div>
      {more}
    </div>
  );
}
