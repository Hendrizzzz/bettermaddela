"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { NextSteps } from "@/components/layout/NextSteps";
import { useLanguage } from "@/contexts/LanguageContext";

const words = {
  en: {
    title: "This page is not here",
    lead: "It may have moved when the site changed. Search for it, or open one of the pages people look for most.",
    label: "Search BetterMaddela",
    placeholder: "Search services, offices or barangays",
    button: "Search",
    most: "Pages people look for most",
    links: [["/services/", "Services"], ["/government/", "Officials"], ["/barangays/", "Barangays"], ["/budget/", "Budget"], ["/contact/", "Contact and emergency numbers"]],
    next: "Where to next",
    steps: [
      { href: "/", title: "Back to home", text: "Services, map and figures" },
      { href: "/sitemap/", title: "All pages", text: "Every page of this site in one list" },
      { href: "/faq/#wrong", title: "A link brought you here?", text: "Tell us which one, so we can fix it" },
    ],
  },
  fil: {
    title: "Wala rito ang pahinang ito",
    lead: "Baka nailipat ito nang magbago ang site. Hanapin ito, o buksan ang isa sa mga pahinang madalas hanapin.",
    label: "Maghanap sa BetterMaddela",
    placeholder: "Maghanap ng serbisyo, opisina o barangay",
    button: "Hanapin",
    most: "Mga pahinang madalas hanapin",
    links: [["/services/", "Mga serbisyo"], ["/government/", "Mga opisyal"], ["/barangays/", "Mga barangay"], ["/budget/", "Badyet"], ["/contact/", "Contact at mga numero sa emergency"]],
    next: "Saan susunod",
    steps: [
      { href: "/", title: "Bumalik sa home", text: "Mga serbisyo, mapa at numero" },
      { href: "/sitemap/", title: "Lahat ng pahina", text: "Bawat pahina ng site sa isang listahan" },
      { href: "/faq/#wrong", title: "May link na nagdala sa iyo rito?", text: "Sabihin kung alin, para maayos namin" },
    ],
  },
};

/** A plain form, so search still works on this page before or without script. */
export function NotFoundView() {
  const { language } = useLanguage();
  const t = words[language];
  return (
    <div lang={language}>
      <section className="section nf" data-r="">
        <div className="container nf-grid">
          <div>
            <p className="nf-code rise">404</p>
            <h1 className="rise" style={{ "--i": 1 } as CSSProperties}>{t.title}</h1>
            <p className="nf-lede rise" style={{ "--i": 2 } as CSSProperties}>{t.lead}</p>
            <form className="sr-form nf-search rise" style={{ "--i": 3 } as CSSProperties} role="search" action="/search/" method="get">
              <i className="bi bi-search" aria-hidden="true" />
              <label className="sr-only" htmlFor="lost-search">{t.label}</label>
              <input id="lost-search" name="q" type="search" autoComplete="off" placeholder={t.placeholder} />
              <button type="submit" className="btn btn-primary">{t.button}</button>
            </form>
          </div>
          <nav className="nf-links rise" style={{ "--i": 4 } as CSSProperties} aria-label={t.most}>
            <ul>
              {t.links.map(([href, label]) => (
                <li key={href}><Link href={href}>{label} <i className="bi bi-arrow-right" aria-hidden="true" /></Link></li>
              ))}
            </ul>
          </nav>
        </div>
      </section>
      <NextSteps items={t.steps} title={t.next} />
    </div>
  );
}
