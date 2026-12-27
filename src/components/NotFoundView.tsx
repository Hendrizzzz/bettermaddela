"use client";

import Link from "next/link";
import { SiteSearch } from "@/components/SiteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";

const words = {
  en: { title: "We could not find that page", lead: "It may have moved. Search, or look through the services.", services: "See all services", home: "Go to the home page" },
  fil: { title: "Hindi namin mahanap ang pahinang iyon", lead: "Baka nailipat ito. Maghanap, o tingnan ang mga serbisyo.", services: "Lahat ng serbisyo", home: "Pumunta sa home" },
};

export function NotFoundView({ index }: { index: SearchEntry[] }) {
  const { language } = useLanguage();
  const t = words[language];
  return (
    <section className="section" lang={language}>
      <div className="container stack lost">
        <h1>{t.title}</h1>
        <p>{t.lead}</p>
        <SiteSearch index={index} id="lost-search" />
        <p className="lost-links">
          <Link className="btn btn-primary" href="/services">{t.services}</Link>
          <Link className="text-link" href="/">{t.home}</Link>
        </p>
      </div>
    </section>
  );
}
