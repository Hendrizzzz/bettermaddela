"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";

export interface SourceListRecord {
  id: string;
  label: string;
  topic: string;
  reported: boolean;
  checked: string;
  reviewBy: string;
  /** One plain limit from the record. Internal notes are never passed here. */
  limit?: string;
  from: string;
  sources: { id: string; title: string; publisher: string; verifiedAt: string; url?: string | null }[];
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
}

function RecordLine({ record }: { record: SourceListRecord }) {
  return (
    <details className="row record-line disclose" id={`record-${record.id}`}>
      <summary>
        <span>
          <h3>{record.label}</h3>
          <span className="fine">
            {record.from}. Checked <time dateTime={record.checked}>{formatDate(record.checked)}</time>
            {record.reported && ". Community-reported, awaiting official confirmation"}
          </span>
        </span>
      </summary>
      <div className="disclose-body">
        {record.limit && <p>{record.limit}</p>}
        <ul className="source-links">
          {record.sources.map((source) => (
            <li key={source.id}>
              {source.url
                ? <a href={source.url} target="_blank" rel="noopener noreferrer">{source.title}</a>
                : source.title}
              <span>{source.publisher}, read <time dateTime={source.verifiedAt}>{formatDate(source.verifiedAt)}</time></span>
            </li>
          ))}
        </ul>
        <p className="fine">Next check due by <time dateTime={record.reviewBy}>{formatDate(record.reviewBy)}</time></p>
      </div>
    </details>
  );
}

/** Records sit in topics that open. Links from other pages open their topic and their record. */
export function SourcesList({ records, topics }: { records: SourceListRecord[]; topics: string[] }) {
  const [query, setQuery] = useState("");
  const field = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function openTarget() {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id.startsWith("record-")) return;
      flushSync(() => setQuery(""));
      const target = document.getElementById(id);
      if (!(target instanceof HTMLDetailsElement)) return;
      const topic = target.parentElement?.closest("details");
      if (topic) topic.open = true;
      target.open = true;
      target.querySelector("summary")?.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start" });
    }
    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);

  const words = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  const found = useMemo(() => {
    const wanted = query.toLowerCase().split(/[^\p{L}\p{N}]+/u).filter(Boolean);
    return records.filter((record) => {
      const text = [record.label, record.topic, record.limit, ...record.sources.flatMap((source) => [source.title, source.publisher])]
        .join(" ").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ");
      // Short words match the start of a word, so "rice" does not find "price".
      return wanted.every((word) => ` ${text}`.includes(word.length > 4 ? word : ` ${word}`));
    });
  }, [query, records]);

  return (
    <>
      <div className="field">
        <i className="bi bi-search" aria-hidden="true" />
        <input
          ref={field}
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search a fact or an office"
          aria-label="Search the records"
        />
      </div>
      <p className="dir-status" aria-live="polite">
        {words.length ? `${found.length} of ${records.length} records` : `${records.length} records in ${topics.length} topics`}
      </p>
      {words.length > 0
        ? <div className="rows">{found.map((record) => <RecordLine key={record.id} record={record} />)}</div>
        : (
          <div className="rows">
            {topics.map((topic) => {
              const inside = records.filter((record) => record.topic === topic);
              return (
                <details className="row disclose record-topic" key={topic}>
                  <summary><h2>{topic}</h2><span className="fine">{inside.length}</span></summary>
                  <div className="rows">{inside.map((record) => <RecordLine key={record.id} record={record} />)}</div>
                </details>
              );
            })}
          </div>
        )}
      {words.length > 0 && found.length === 0 && (
        <div className="empty">
          <p>No record matches that search.</p>
          <button type="button" className="btn btn-secondary" onClick={() => { setQuery(""); field.current?.focus(); }}>Clear search</button>
        </div>
      )}
    </>
  );
}
