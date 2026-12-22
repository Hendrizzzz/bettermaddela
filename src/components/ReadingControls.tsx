"use client";

import { useLanguage } from "@/contexts/LanguageContext";

/** Language and text size. Sits in the top bar on wide screens and in the menu on small ones. */
export function ReadingControls({ className }: { className: string }) {
  const { language, setLanguage, largeText, setLargeText, t } = useLanguage();
  return (
    <div className={`reading ${className}`}>
      <button type="button" onClick={() => setLanguage("en")} aria-pressed={language === "en"} aria-label={t("lang-to-en")}>EN</button>
      <button type="button" onClick={() => setLanguage("fil")} aria-pressed={language === "fil"} aria-label={t("lang-to-fil")}>FIL</button>
      <button type="button" className="reading-size" onClick={() => setLargeText(!largeText)} aria-pressed={largeText}>{t("text-larger")}</button>
    </div>
  );
}
