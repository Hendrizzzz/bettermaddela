"use client";

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";

export interface SourceListRecord {
  id: string;
  label: string;
  reported: boolean;
  checked: string;
  reviewBy: string;
  notes?: string;
  sources: { id: string; title: string; publisher: string; verifiedAt: string; url?: string | null }[];
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
}

const FIRST = 8;

/** Every record collapses to one line; links from other pages open theirs. */
export function SourcesList({ records }: { records: SourceListRecord[] }) {
  const [query, setQuery] = useState("");
  const [all, setAll] = useState(true);

  useEffect(() => {
    function openTarget() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return setAll(false);
      flushSync(() => setAll(true));
      const target = document.getElementById(id);
      if (!(target instanceof HTMLDetailsElement)) return;
      target.open = true;
      target.scrollIntoView({ block: "start" });
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? records.filter((record) =>
          [record.label, ...record.sources.flatMap((source) => [source.title, source.publisher])]
            .some((text) => text.toLowerCase().includes(q)),
        )
      : records;
  }, [query, records]);

  // The full list is in the page first, so it also works without JavaScript.
  const short = !all && !query.trim();

  return (
    <>
      <div className="field">
        <i className="bi bi-search" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search records or publishers"
          aria-label="Search records or publishers"
        />
      </div>
      <p className="dir-status" aria-live="polite">{shown.length} of {records.length} records</p>
      <div className="rows">
        {shown.map((record, index) => (
          <details className="row record-line disclose" id={`record-${record.id}`} key={record.id} hidden={short && index >= FIRST}>
            <summary>
              <span>
                <h3>{record.label}</h3>
                <span className="fine">
                  Checked <time dateTime={record.checked}>{formatDate(record.checked)}</time>
                  {record.reported && ". Community-reported, awaiting official confirmation"}
                </span>
              </span>
            </summary>
            <div className="disclose-body">
              {record.notes && <p>{record.notes}</p>}
              <ul className="source-links">
                {record.sources.map((source) => (
                  <li key={source.id}>
                    {source.url
                      ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
                      : source.title}
                    <span>{source.publisher}, inspected <time dateTime={source.verifiedAt}>{formatDate(source.verifiedAt)}</time></span>
                  </li>
                ))}
              </ul>
              <p className="fine">Next review by <time dateTime={record.reviewBy}>{formatDate(record.reviewBy)}</time></p>
            </div>
          </details>
        ))}
      </div>
      {short && <button type="button" className="btn btn-secondary sources-more" onClick={() => setAll(true)}>Show all {records.length} records</button>}
      {shown.length === 0 && <p className="empty">No record matches that search.</p>}
    </>
  );
}
