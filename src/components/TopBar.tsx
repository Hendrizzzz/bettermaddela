"use client";

import { ReadingControls } from "@/components/ReadingControls";
import { useLanguage } from "@/contexts/LanguageContext";

export interface EmergencyLine {
  number: string;
  kind: "national" | "red-cross";
}

/** Independence notice and national emergency lines, on every page. */
export function TopBar({ lines }: { lines: EmergencyLine[] }) {
  const { language, t } = useLanguage();
  return (
    <aside className="topbar" lang={language} aria-label={t("info-bar-label")}>
      <div className="container">
        <p>
          <strong>{t("info-independent-bold")}</strong>{" "}
          <span className="topbar-full">{t("info-not-official")}</span>
        </p>
        <div className="topbar-calls">
          {lines.map((line) => (
            <a href={`tel:${line.number}`} key={line.number}>
              <i className="bi bi-telephone" aria-hidden="true" /><span>{t(line.kind === "national" ? "call-emergency" : "call-red-cross")}</span> <strong>{line.number}</strong>
            </a>
          ))}
        </div>
        <ReadingControls className="reading--bar" />
      </div>
    </aside>
  );
}
