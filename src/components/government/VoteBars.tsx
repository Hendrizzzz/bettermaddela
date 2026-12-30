import type { CSSProperties } from "react";
import { plainName } from "@/lib/names";

export interface VoteRow { name: string; votes: number; won: boolean }

const format = (value: number) => value.toLocaleString("en-PH");

/** A ballot name is the surname, then the name the candidate goes by: "MALAB JOSE DINDO" reads "Jose Dindo Malab". */
export const ballotName = (value: string) => plainName(value.replace(/^(\S+)\s+/, "$1, "));

/**
 * Pairs each ballot name with the full name the term record checked, by surname, so a
 * reordered list can never put one person's votes beside another person's name.
 */
export function namedRows(ballot: { ballotName: string; votes: number; won: boolean }[], fullNames: string[]): VoteRow[] {
  const left = [...fullNames];
  return ballot.map((entry) => {
    const surname = entry.ballotName.split(/\s+/)[0].toLowerCase();
    const index = entry.won ? left.findIndex((name) => name.toLowerCase().split(/[\s,]+/).includes(surname)) : -1;
    const name = index >= 0 ? left.splice(index, 1)[0] : ballotName(entry.ballotName);
    return { name, votes: entry.votes, won: entry.won };
  });
}

/** Horizontal vote bars, longest first. Winners in brand green, the rest grey, with a dashed line where the seats run out. */
export function VoteBars({ rows, seats, tall = false }: { rows: VoteRow[]; seats?: number; tall?: boolean }) {
  const max = Math.max(...rows.map((row) => row.votes));
  return (
    <ol className={`gov-bars${tall ? " is-tall" : ""}`}>
      {rows.map((row, index) => (
        <li key={row.name} className={[row.won && "is-won", seats !== undefined && index === seats && "has-cut"].filter(Boolean).join(" ") || undefined}>
          {seats !== undefined && index === seats && <span className="gov-cut" aria-hidden="true"><span>{seats} seats</span></span>}
          <span className="gov-bar-name">{row.name}</span>
          <span className="gov-bar-track" aria-hidden="true">
            <i className="grow-x" style={{ "--i": index, width: `${((row.votes / max) * 100).toFixed(1)}%` } as CSSProperties} />
          </span>
          <span className="gov-bar-num">{format(row.votes)}<span className="sr-only"> votes{row.won ? ", won" : ""}</span></span>
        </li>
      ))}
    </ol>
  );
}
