"use client";

import { usePathname } from "next/navigation";
import { useLanguage } from "@/contexts/LanguageContext";

/** The pages whose words are all in both languages. Home and the 404 page are translated too, and have no page header. */
const TRANSLATED = /^\/(services|contact|faq)(\/|$)/;

/** One honest line for a reader who chose Filipino, on every page that is still in English. */
export function EnglishOnly() {
  const { language } = useLanguage();
  const pathname = usePathname();
  if (language !== "fil" || TRANSLATED.test(pathname)) return null;
  return <p className="english-only" lang="fil">Nasa Ingles pa ang pahinang ito.</p>;
}
