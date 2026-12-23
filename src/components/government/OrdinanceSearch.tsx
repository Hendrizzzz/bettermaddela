"use client";

import { useRef, useState, type ReactNode } from "react";

/** Filters the list the server already printed, so the list also works without scripts. */
export function OrdinanceSearch({ children, total }: { children: ReactNode; total: number }) {
  const list = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<number | null>(null);

  function filter(value: string) {
    const words = value.toLowerCase().split(/\s+/).filter(Boolean);
    let count = 0;
    for (const group of list.current?.querySelectorAll("details") ?? []) {
      let shown = 0;
      for (const item of group.querySelectorAll("li")) {
        const text = item.textContent?.toLowerCase() ?? "";
        item.hidden = !words.every((word) => text.includes(word));
        if (!item.hidden) shown += 1;
      }
      group.hidden = shown === 0;
      group.open = words.length > 0 && shown > 0;
      count += shown;
    }
    setFound(words.length > 0 ? count : null);
  }

  return (
    <>
      <div className="ord-find">
        <div className="field">
          <i className="bi bi-search" aria-hidden="true" />
          <input type="search" onChange={(event) => filter(event.target.value)} placeholder="Try tricycle, market or 1996" aria-label="Search ordinances by title or year" />
        </div>
        <p aria-live="polite">{found === null ? `${total} ordinances` : found === 0 ? "None found. Try a shorter word." : `${found} found`}</p>
      </div>
      <noscript><style>{".ord-find{display:none!important}"}</style></noscript>
      <div className="rows ord-list" ref={list}>{children}</div>
    </>
  );
}
