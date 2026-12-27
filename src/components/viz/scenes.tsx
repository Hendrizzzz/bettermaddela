import type { Tone } from "@/components/viz/charts";
import { Mark } from "@/components/viz/Crowd";
import { outOf } from "@/lib/share";

export interface Stream { value: number; tone: Tone; label: string; lines: string[] }

/**
 * A year of town money drawn as a river. Streams run in on the left and out on
 * the right, and each is as wide as its share of every 100 pesos.
 */
export function MoneyRiver({ into, out, label }: { into: Stream[]; out: Stream[]; label: string }) {
  const draw = (kind: "phone" | "wide") => {
    const phone = kind === "phone";
    const width = phone ? 350 : 1160, height = phone ? 560 : 520;
    const unit = phone ? 2.6 : 3.4;
    const text = phone ? 15.5 : 18, big = phone ? 22 : 34;
    const bank = phone ? 118 : 236, trunk = phone ? 52 : 190;
    const [left, right] = [(width - trunk) / 2, (width + trunk) / 2];
    const slot = 74;
    const side = (streams: Stream[], incoming: boolean) => {
      const shares = outOf(streams.map((stream) => stream.value));
      const room = shares.map((share) => Math.max(share * unit, slot));
      let bankY = (height - room.reduce((sum, value) => sum + value, 0)) / 2;
      let trunkY = (height - 100 * unit) / 2;
      return streams.map((stream, index) => {
        const thick = shares[index] * unit;
        const middle = bankY + room[index] / 2;
        const inner = trunkY + thick / 2;
        const [x1, x2] = incoming ? [bank, left] : [right, width - bank];
        const [y1, y2] = incoming ? [middle, inner] : [inner, middle];
        const bend = (x1 + x2) / 2;
        const path = `M${x1} ${(y1 - thick / 2).toFixed(1)}C${bend} ${(y1 - thick / 2).toFixed(1)} ${bend} ${(y2 - thick / 2).toFixed(1)} ${x2} ${(y2 - thick / 2).toFixed(1)}V${(y2 + thick / 2).toFixed(1)}C${bend} ${(y2 + thick / 2).toFixed(1)} ${bend} ${(y1 + thick / 2).toFixed(1)} ${x1} ${(y1 + thick / 2).toFixed(1)}Z`;
        const lines = phone ? stream.lines : [stream.label];
        const top = middle - (big + lines.length * text * 1.25) / 2 + big * 0.82;
        const x = incoming ? bank - (phone ? 8 : 18) : width - bank + (phone ? 8 : 18);
        bankY += room[index];
        trunkY += thick;
        return (
          <g key={stream.label}>
            <path d={path} className={`fill-${stream.tone}`} />
            <text x={x} y={top} textAnchor={incoming ? "end" : "start"}>
              <tspan className="river-money" fontSize={big}>₱{shares[index]}</tspan>
              {lines.map((line, at) => <tspan key={line} x={x} dy={at ? text * 1.25 : text * 1.35} fontSize={text}>{line}</tspan>)}
            </text>
          </g>
        );
      });
    };
    const top = (height - 100 * unit) / 2;
    return (
      <svg viewBox={`0 0 ${width} ${height}`} className={`river river--${kind}`} aria-hidden="true">
        {side(into, true)}
        {side(out, false)}
        <rect x={left - 1} y={top} width={trunk + 2} height={100 * unit} className="fill-ink" />
        <text x={width / 2} y={height / 2 + (phone ? 6 : 14)} textAnchor="middle" className="river-hundred" fontSize={phone ? 19 : 60}>₱100</text>
      </svg>
    );
  };
  return <div role="img" aria-label={label}>{draw("phone")}{draw("wide")}</div>;
}

/** Ten neighbors, with children, grown-ups and elders each in their own shape. */
export function TenPeople({ groups, label }: { groups: { shape: "child" | "person" | "elder"; label: string; value: number; tone: Tone }[]; label: string }) {
  const counts = outOf(groups.map((group) => group.value), 10);
  const people = groups.flatMap((group, index) => Array.from({ length: counts[index] }, () => group));
  return (
    <div className="ten" role="img" aria-label={label}>
      <div aria-hidden="true">{people.map((person, index) => <Mark key={index} index={index} shape={person.shape} tone={person.tone} />)}</div>
      <p className="key" aria-hidden="true">{groups.map((group, index) => <span key={group.label}><i className={`tone-${group.tone}`} />{counts[index] || "Under 1"} {group.label}</span>)}</p>
    </div>
  );
}

/** A small row of things for each count, big enough to tally by eye. */
export function Tally({ rows, label }: { rows: { count: number; text: string; icon: string; tone: string }[]; label: string }) {
  return (
    <ul className="tally" aria-label={label}>
      {rows.map((row) => (
        <li key={row.text}>
          <p><strong>{row.count}</strong> {row.text}</p>
          <span aria-hidden="true">{Array.from({ length: row.count }, (_, index) => <i key={index} className={`bi ${row.icon} text-${row.tone}`} />)}</span>
        </li>
      ))}
    </ul>
  );
}

export interface Block { key: string; label: string; icon: string; value: number; text: string; tone: Tone; photo?: string }

/** Splits a rectangle so that every block's area matches its value. */
function pack(values: number[], width: number, height: number) {
  const boxes: { left: number; top: number; width: number; height: number }[] = [];
  const cut = (start: number, end: number, left: number, top: number, w: number, h: number) => {
    if (end - start === 1) { boxes[start] = { left, top, width: w, height: h }; return; }
    const total = values.slice(start, end).reduce((sum, value) => sum + value, 0);
    let middle = start + 1, first = values[start];
    while (middle < end - 1 && first + values[middle] / 2 < total / 2) { first += values[middle]; middle += 1; }
    const share = first / total;
    if (w >= h) { cut(start, middle, left, top, w * share, h); cut(middle, end, left + w * share, top, w * (1 - share), h); }
    else { cut(start, middle, left, top, w, h * share); cut(middle, end, left, top + h * share, w, h * (1 - share)); }
  };
  cut(0, values.length, 0, 0, width, height);
  return boxes.map((box) => ({ left: `${(box.left / width) * 100}%`, top: `${(box.top / height) * 100}%`, width: `${(box.width / width) * 100}%`, height: `${(box.height / height) * 100}%` }));
}

/** Blocks sized by cost, like goods on a shelf. */
export function Blocks({ blocks, label }: { blocks: Block[]; label: string }) {
  const values = blocks.map((block) => block.value);
  return (
    <div role="img" aria-label={label}>
      {([["wide", 1200, 520], ["phone", 350, 620]] as const).map(([kind, width, height]) => (
        <div key={kind} className={`blocks blocks--${kind}`} aria-hidden="true">
          {pack(values, width, height).map((box, index) => (
            <div key={blocks[index].key} style={box}>
              <div className={blocks[index].photo ? "has-photo" : `tone-${blocks[index].tone}`}>
                {blocks[index].photo ? <img src={blocks[index].photo} alt="" loading="lazy" /> : <i className={`bi ${blocks[index].icon}`} />}
                <strong>{blocks[index].text}</strong>
                <span>{blocks[index].label}</span>
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** A photo of one thing, repeated as many times as it fits into something bigger. */
export function ManyOf({ count, photo, label }: { count: number; photo: string; label: string }) {
  return (
    <div className="many" role="img" aria-label={label}>
      {Array.from({ length: count }, (_, index) => <img key={index} src={photo} alt="" width={240} height={153} loading="lazy" />)}
    </div>
  );
}

/** A year's projects as a photo wall: a picture when finished, an empty frame when not. */
export function Checklist({ items, label }: { items: { key: string; label: string; icon: string; status: string; photo?: { file: string; alt: string }; url?: string | null }[]; label: string }) {
  return (
    <ul className="checklist" aria-label={label}>
      {items.map((item) => (
        <li key={item.key} className={item.status === "Completed" ? "is-done" : undefined}>
          {item.photo ? <img src={item.photo.file} alt={item.photo.alt} loading="lazy" /> : <div aria-hidden="true"><i className={`bi ${item.icon}`} /></div>}
          <span>{item.url ? <a href={item.url} target="_blank" rel="noopener noreferrer">{item.label} <i className="bi bi-arrow-up-right" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : item.label}</span>
          <b>{item.status === "Completed" ? <><i className="bi bi-check-lg" aria-hidden="true" /> Done</> : item.status}</b>
        </li>
      ))}
    </ul>
  );
}
