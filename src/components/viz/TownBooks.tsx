import type { CSSProperties } from "react";

export interface BookYear { year: number; owns: number; owes: number }

const millions = (value: number) => `₱${Math.round(value / 1e6).toLocaleString("en-PH")}`;

/** One bar a year for all that the town owns. The coral foot of the bar is what it owes. */
export function TownBooks({ years }: { years: BookYear[] }) {
  const most = Math.max(...years.map(({ owns }) => owns));
  return (
    <div className="books">
      <p className="key" aria-hidden="true"><span><i className="tone-river" />What the town owns</span><span><i className="tone-coral" />What it owes</span><span>In million pesos</span></p>
      <ol>
        {years.map(({ year, owns, owes }) => (
          <li key={year} style={{ "--owns": owns / most, "--owes": owes / most } as CSSProperties}>
            <span className="sr-only">{`${year}: owns ${millions(owns)} million, owes ${millions(owes)} million`}</span>
            <span className="books-owns" aria-hidden="true">{millions(owns)}</span>
            <span className="books-bar" aria-hidden="true"><i /></span>
            <span className="books-owes" aria-hidden="true">{millions(owes)}</span>
            <span className="books-year" aria-hidden="true">{year}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
