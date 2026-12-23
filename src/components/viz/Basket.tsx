"use client";

import { useState } from "react";

export interface Good { key: string; label: string; unit: string; photo: string; now: number; before: number }

export const round = (value: number) => (value >= 20 ? Math.round(value) : Math.round(value * 10) / 10);

/** What the same money carries home, this year and last, one photo for each kilo or egg. */
export function Shelf({ amount, photo, unit, when, faded = 0 }: { amount: number; photo: string; unit: string; when: string; faded?: number }) {
  const slots = Math.ceil(Math.max(amount, faded));
  return (
    <div className="shelf">
      <p><strong>{round(amount).toLocaleString("en-PH")} {unit}</strong><span>{when}</span></p>
      <div className={slots > 24 ? "shelf-row shelf-row--many" : "shelf-row"} aria-hidden="true">
        {Array.from({ length: slots }, (_, index) => {
          const part = Math.max(0, Math.min(1, amount - index));
          return (
            <span key={index}>
              <img src={photo} alt="" width={200} height={200} className="is-gone" />
              {part > 0 && <img src={photo} alt="" width={200} height={200} style={{ clipPath: `inset(0 ${(1 - part) * 100}% 0 0)` }} />}
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function Basket({ goods, money, when }: { goods: Good[]; money: number; when: { now: string; before: string } }) {
  const [current, setCurrent] = useState(0);
  const good = goods[current];
  // Eggs are sold whole, so a part of an egg is not a difference.
  const buys = (price: number) => (good.key === "mediumEggPiece" ? Math.round(money / price) : money / price);
  const now = buys(good.now), before = buys(good.before);
  const gap = round(Math.abs(now - before));
  const name = good.key === "mediumEggPiece" ? "eggs" : `kilos of ${good.label.toLowerCase()}`;
  return (
    <div className="basket">
      <div className="asks" role="group" aria-label="Pick something to buy">
        {goods.map((entry, index) => (
          <button type="button" key={entry.key} aria-pressed={index === current} onClick={() => setCurrent(index)}>{entry.label}</button>
        ))}
      </div>
      <h3 aria-live="polite">{gap === 0 ? `In ${when.now}, ₱${money} bought as many ${name} as a year before` : `In ${when.now}, ₱${money} bought ${gap} ${now < before ? "fewer" : "more"} ${name} than a year before`}</h3>
      <div className="shelves">
        <Shelf amount={before} photo={good.photo} unit={good.unit} when={when.before} faded={Math.max(now, before)} />
        <Shelf amount={now} photo={good.photo} unit={good.unit} when={when.now} faded={Math.max(now, before)} />
      </div>
    </div>
  );
}
