import type { CSSProperties } from "react";
import type { Tone } from "@/components/viz/charts";

export type Shape = "person" | "child" | "elder" | "home" | "coin";
export interface CrowdGroup { key: string; label: string; count: number; tone: Tone | "white"; shape?: Shape }

const HEAD = "M12 1a4.6 4.6 0 1 1 0 9.2A4.6 4.6 0 0 1 12 1Z";
const BODIES = [
  "M8 11.4h8a4.4 4.4 0 0 1 4.4 4.4v8.6a1.7 1.7 0 0 1-3.4 0v-7h-.6V37a2 2 0 0 1-4 0V26h-.8v11a2 2 0 0 1-4 0V17.4h-.6v7a1.7 1.7 0 0 1-3.4 0v-8.6A4.4 4.4 0 0 1 8 11.4Z",
  "M8.6 11.4h6.8a4 4 0 0 1 3.9 3.1l2.2 9.2a1.6 1.6 0 0 1-3.1.8l-1.7-6.4 2.5 10.9h-3.3V37a1.8 1.8 0 0 1-3.6 0v-8h-.6v8a1.8 1.8 0 0 1-3.6 0v-8H4.8l2.5-10.9-1.7 6.4a1.6 1.6 0 0 1-3.1-.8l2.2-9.2a4 4 0 0 1 3.9-3.1Z",
];
const HOME = "M12 5 23 15.2h-3V32H4V15.2H1Z M9.5 22v10h5V22Z";

/** One mark that stands for one in a hundred. */
export function Mark({ shape, index, tone }: { shape: Shape; index: number; tone: string }) {
  if (shape === "coin") {
    return <span className={`mark mark--coin tone-${tone}`} data-mark={index}>₱</span>;
  }
  const small = shape === "child";
  return (
    <svg className={`mark fill-${tone}`} data-mark={index} viewBox="0 0 24 39" focusable="false">
      {shape === "home"
        ? <path fillRule="evenodd" d={HOME} />
        : (
          <g transform={small ? "translate(3 9.8) scale(.75)" : undefined}>
            <path d={HEAD} /><path d={BODIES[index % 2]} />
            {shape === "elder" && <path d="M21.6 23h1.6v16h-1.6Z" />}
          </g>
        )}
    </svg>
  );
}

/** A hundred marks standing in labelled groups. The count is the headline of each group. */
export function Crowd({ groups, shape = "person", label }: { groups: CrowdGroup[]; shape?: Shape; label: string }) {
  let index = -1;
  // Five marks stand in each column, so the stylesheet can size them to fit one row.
  const columns = groups.reduce((sum, group) => sum + Math.ceil(group.count / 5), 0);
  return (
    <div className={groups.length > 3 ? "crowd crowd--many" : "crowd"} style={{ "--columns": columns, "--groups": groups.length } as CSSProperties} role="img" aria-label={label}>
      {groups.map((group) => (
        <div className="crowd-group" key={group.key} aria-hidden="true">
          <p><strong>{shape === "coin" ? `₱${group.count}` : group.count}</strong> {group.label}</p>
          <div className="crowd-marks">
            {Array.from({ length: group.count }, () => {
              index += 1;
              return <Mark key={index} index={index} shape={group.shape ?? shape} tone={group.tone} />;
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
