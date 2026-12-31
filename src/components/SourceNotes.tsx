"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useLanguage } from "@/contexts/LanguageContext";

export interface SourceFile { csvUrl: string; jsonUrl: string; label: string }

const words = {
  en: { title: "Sources and notes", sources: "Where this comes from", notes: "Notes", files: "Download the data", all: "All data downloads" },
  fil: { title: "Mga sanggunian at tala", sources: "Saan galing ang mga ito", notes: "Mga tala", files: "I-download ang data", all: "Lahat ng data" },
};

/** Where the facts on a page come from, the small print and the files: one closed line at its foot. */
export function SourceNotes({ records, files = [], children }: { records: { id: string; label: string }[]; files?: SourceFile[]; children?: ReactNode }) {
  const { language } = useLanguage();
  const t = words[language];
  return (
    <section className="source-notes">
      <div className="container">
        <details className="disclose" id="sources-and-notes">
          <summary><h2 lang={language}>{t.title}</h2></summary>
          <div className="source-notes-body">
            <div>
              <h3 lang={language}>{t.sources}</h3>
              <ul>{records.map(({ id, label }) => <li key={id}><Link href={`/sources#record-${id}`}>{label}</Link></li>)}</ul>
            </div>
            {children && <div><h3 lang={language}>{t.notes}</h3>{children}</div>}
            {files.length > 0 && (
              <div>
                <h3 lang={language}>{t.files}</h3>
                <ul>
                  {files.map(({ csvUrl, jsonUrl, label }) => (
                    <li key={csvUrl}>
                      {label}:{" "}
                      {/* Plain links, so no slash is added after the file name. */}
                      <a href={csvUrl} download>CSV<span className="sr-only">, {label}</span></a>{" "}
                      <a href={jsonUrl} download>JSON<span className="sr-only">, {label}</span></a>
                    </li>
                  ))}
                  <li><Link href="/open-data" lang={language}>{t.all}</Link></li>
                </ul>
              </div>
            )}
          </div>
        </details>
      </div>
    </section>
  );
}
