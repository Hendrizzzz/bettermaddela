"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const FIRST = 7;

/**
 * Filters the list the server already printed, so the whole list also works without
 * scripts. With scripts, the newest few show first and one button shows the rest.
 */
export function OrdinanceSearch({ children, total, listed }: { children: ReactNode; total: number; listed: number }) {
  const list = useRef<HTMLUListElement>(null);
  const [words, setWords] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const [found, setFound] = useState<number | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let count = 0;
    let index = 0;
    for (const item of list.current?.querySelectorAll("li") ?? []) {
      const text = item.textContent?.toLowerCase() ?? "";
      const match = words.every((word) => text.includes(word));
      item.hidden = words.length > 0 ? !match : !all && index >= FIRST;
      if (match) count += 1;
      index += 1;
    }
    setFound(words.length > 0 ? count : null);
    setReady(true);
  }, [words, all]);

  const shown = all ? total : Math.min(FIRST, total);
  return (
    <>
      <div className="section-head gov-ord-head">
        <div>
          <h2>Search the list</h2>
          <p>Each title opens the scanned paper, kept by the Internet Archive.</p>
        </div>
        <input
          className="gov-input gov-ord-find"
          type="search"
          onChange={(event) => setWords(event.target.value.toLowerCase().split(/\s+/).filter(Boolean))}
          placeholder="Search titles, e.g. tricycle"
          aria-label="Search ordinances by title or year"
          aria-describedby="ord-status"
        />
      </div>
      <ul className="gov-ord-list" ref={list}>{children}</ul>
      <div className="gov-ord-foot">
        <p id="ord-status" className="fine" aria-live="polite">
          {found === null
            ? ready ? `Showing ${shown} of ${total}, newest first.` : `${total} ordinances, newest first.`
            : found === 0 ? "None found. Try a shorter word or a year, such as 1996." : `${found} found.`}
          {" "}{listed > total && <>The town’s list has {listed}. <a href="#sources-and-notes">Why {listed - total} are left out</a>.</>} An ordinance on the list may since have been changed or repealed.
        </p>
        {ready && found === null && total > FIRST && (
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setAll((value) => !value)} aria-expanded={all}>
            {all ? `Show the newest ${FIRST} only` : `Show all ${total}`}
          </button>
        )}
      </div>
    </>
  );
}
