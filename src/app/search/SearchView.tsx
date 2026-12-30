"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from "react";
import { NextSteps } from "@/components/layout/NextSteps";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";
import { search, wholeWords, wordsOf } from "@/lib/search-match";

type Kind = SearchEntry["kind"];
const ORDER: Kind[] = ["service", "page", "barangay"];

const SECTIONS: Record<string, { en: string; fil: string }> = {
  "": { en: "Home", fil: "Home" },
  services: { en: "Services", fil: "Mga serbisyo" },
  government: { en: "Government", fil: "Pamahalaan" },
  barangays: { en: "Barangays", fil: "Mga barangay" },
  statistics: { en: "Statistics", fil: "Estadistika" },
  budget: { en: "Budget", fil: "Badyet" },
  projects: { en: "Projects", fil: "Mga proyekto" },
  legislative: { en: "Ordinances", fil: "Mga ordinansa" },
  "legal-history": { en: "History", fil: "Kasaysayan" },
  visit: { en: "Places to see", fil: "Mga pasyalan" },
  news: { en: "News", fil: "Balita" },
  contact: { en: "Contact", fil: "Contact" },
  faq: { en: "Questions and answers", fil: "Mga tanong at sagot" },
  privacy: { en: "Privacy", fil: "Privacy" },
  sources: { en: "Sources", fil: "Mga sanggunian" },
};

const copy = {
  en: {
    title: "Search BetterMaddela",
    label: "Search for a service, office, page or barangay",
    placeholder: "Search services, offices or barangays",
    button: "Search",
    groups: { service: "Services", page: "Pages", barangay: "Barangays" } as Record<Kind, string>,
    barangay: "Map, officials, schools and health facilities", part: "goes to one part of the page",
    count: (n: number, q: string) => `${n} ${n === 1 ? "result" : "results"} for “${q}”`,
    close: (q: string) => `No page has every word of “${q}”. These come closest.`,
    none: (q: string) => `Nothing on this site matches “${q}”`,
    start: "Type what you need, then press Search. Or try one of these:",
    tries: ["birth certificate", "mayor", "business permit", "flood", "property tax"],
    missTitle: "Didn’t find it?",
    miss: "Try a shorter word, like “birth”, or browse all services. You can also ask the municipality directly.",
    noneText: "Check the spelling or try a shorter word. Every service is also on one page, and the contact page lists who to ask.",
    person: "Looking for a barangay official by name?",
    lookup: "Search the officials list",
    all: "All services",
    mail: "Email the Mayor’s office",
    contact: "Who to call",
    next: [
      { href: "/services/", title: "All services", text: "Certificates, permits, health and more" },
      { href: "/contact/", title: "Who to call", text: "911, offices and power outages" },
      { href: "/sitemap/", title: "All pages", text: "Every page of this site in one list" },
    ],
  },
  fil: {
    title: "Maghanap sa BetterMaddela",
    label: "Maghanap ng serbisyo, opisina, pahina o barangay",
    placeholder: "Maghanap ng serbisyo, opisina o barangay",
    button: "Hanapin",
    groups: { service: "Mga serbisyo", page: "Mga pahina", barangay: "Mga barangay" } as Record<Kind, string>,
    barangay: "Mapa, mga opisyal, paaralan at pasilidad pangkalusugan", part: "sa isang bahagi ng pahina",
    count: (n: number, q: string) => `${n} resulta para sa “${q}”`,
    close: (q: string) => `Walang pahinang may lahat ng salita sa “${q}”. Ito ang pinakamalapit.`,
    none: (q: string) => `Walang tumutugma sa “${q}”`,
    start: "I-type ang kailangan mo, saka pindutin ang Hanapin. O subukan ang isa rito:",
    tries: ["birth certificate", "mayor", "negosyo", "baha", "amilyar"],
    missTitle: "Hindi mo nakita?",
    miss: "Subukan ang mas maikling salita, gaya ng “birth”, o tingnan ang lahat ng serbisyo. Puwede ka ring magtanong mismo sa munisipyo.",
    noneText: "Suriin ang baybay o subukan ang mas maikling salita. Nasa iisang pahina ang lahat ng serbisyo, at nasa pahina ng Contact kung sino ang tatanungin.",
    person: "May hinahanap na opisyal ng barangay?",
    lookup: "Hanapin sa listahan ng opisyal",
    all: "Lahat ng serbisyo",
    mail: "Mag-email sa opisina ng Mayor",
    contact: "Sino ang tatawagan",
    next: [
      { href: "/services/", title: "Lahat ng serbisyo", text: "Sertipiko, permit, kalusugan at iba pa" },
      { href: "/contact/", title: "Sino ang tatawagan", text: "911, mga opisina at brownout" },
      { href: "/sitemap/", title: "Lahat ng pahina", text: "Bawat pahina ng site sa isang listahan" },
    ],
  },
};

/** Words that show the reader is asking something, not typing a person's name. Same test as the header search. */
const NOT_A_NAME = new Set("ang ng sa mga may walang wala paano saan ano sino kailan magkano how where what who when the is for my cedula sedula".split(" "));
const couldBeName = (query: string) => {
  const words = query.trim().split(/\s+/);
  return words.length <= 4 && words.every((word) => /^\p{L}[\p{L}.'’-]+$/u.test(word) && !NOT_A_NAME.has(word.toLowerCase()));
};

/** The same matching as the header search, without its limit of seven. */
function findAll(index: SearchEntry[], query: string) {
  const pages = index.map((entry) => ({ item: entry, words: wordsOf(`${entry.label.en} ${entry.label.fil} ${entry.keywords}`) }));
  const { found, words, exact } = search(pages, query);
  const long = words.filter((word) => word.length > 3);
  const close = found.length > 0 ? found : pages.filter((page) => page.item.kind !== "barangay" && long.some((word) => page.words.includes(word)));
  const entries = [...close].sort((a, b) => wholeWords(b, words) - wholeWords(a, words)).map(({ item }) => item);
  return { entries, words, guess: entries.length > 0 && (!exact || found.length === 0) };
}

/** Underlines the start of each word that a typed word begins. */
function marked(label: string, words: string[]): ReactNode[] {
  return label.split(/([\p{L}\p{N}'’]+)/u).map((part, at) => {
    const plain = wordsOf(part)[0];
    const hit = plain && words.filter((word) => plain.startsWith(word)).sort((a, b) => b.length - a.length)[0];
    if (!hit) return part;
    const cut = Math.min(part.length, hit.length);
    return <span key={at}><mark>{part.slice(0, cut)}</mark>{part.slice(cut)}</span>;
  });
}

const readQuery = () => new URLSearchParams(window.location.search).get("q")?.trim() ?? "";

export function SearchView({ index, mayor }: { index: SearchEntry[]; mayor?: { email: string; reviewBy: string } }) {
  const { language } = useLanguage();
  const t = copy[language];
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const sync = () => {
      const words = readQuery();
      setQuery(words);
      setField(words);
    };
    sync();
    setReady(true);
    if (!readQuery()) input.current?.focus();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const result = useMemo(() => (query ? findAll(index, query) : null), [index, query]);
  const groups = result ? ORDER.map((kind) => ({ kind, entries: result.entries.filter((entry) => entry.kind === kind) })).filter((group) => group.entries.length > 0) : [];

  function submit(event: FormEvent) {
    event.preventDefault();
    const words = field.trim();
    setQuery(words);
    window.history.pushState(null, "", words ? `/search/?q=${encodeURIComponent(words)}` : "/search/");
  }

  const where = (entry: SearchEntry) => {
    const [path, hash] = entry.href.split("#");
    if (entry.kind === "barangay") return t.barangay;
    const [, first = "", second] = path.split("/");
    const topic = first === "services" && second ? second[0].toUpperCase() + second.slice(1).replace(/-/g, " ") : null;
    return [SECTIONS[first]?.[language], topic, hash ? t.part : null].filter(Boolean).join(", ");
  };

  return (
    <div lang={language}>
      <section className="page-header sr-head" data-r="">
        <div className="container">
          <h1 className="sr-only">{t.title}</h1>
          <form className="sr-form rise" role="search" action="/search/" method="get" onSubmit={submit}>
            <i className="bi bi-search" aria-hidden="true" />
            <label className="sr-only" htmlFor="search-page-q">{t.label}</label>
            <input
              ref={input}
              id="search-page-q"
              name="q"
              type="search"
              autoComplete="off"
              placeholder={t.placeholder}
              value={field}
              onChange={(event) => setField(event.target.value)}
            />
            <button type="submit" className="btn btn-primary">{t.button}</button>
          </form>
          <p className="sr-count rise" style={{ "--i": 1 } as CSSProperties} role="status">
            {!ready ? "" : !result ? t.start : result.entries.length === 0 ? t.none(query) : result.guess ? t.close(query) : t.count(result.entries.length, query)}
          </p>
          {ready && !result && (
            <p className="search-tries">
              {t.tries.map((word) => <a key={word} href={`/search/?q=${encodeURIComponent(word)}`} onClick={(event) => { event.preventDefault(); setField(word); setQuery(word); window.history.pushState(null, "", `/search/?q=${encodeURIComponent(word)}`); }}>{word}</a>)}
            </p>
          )}
        </div>
      </section>

      <section className="section" data-r="">
        <div className="container sr-wrap">
          {groups.map((group, at) => (
            <div className="sr-group rise" style={{ "--i": at } as CSSProperties} key={group.kind}>
              <h2>{t.groups[group.kind]}</h2>
              <ul>
                {group.entries.map((entry) => (
                  <li key={entry.href}>
                    <Link className="sr-hit" href={entry.href}>
                      <strong>{marked(entry.label[language], result?.words ?? [])}</strong>
                      <span>{where(entry)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {ready && (
            <div className="sr-help rise" style={{ "--i": groups.length } as CSSProperties}>
              <h2>{t.missTitle}</h2>
              <p>{result && result.entries.length === 0 ? t.noneText : t.miss}</p>
              {result && result.entries.length === 0 && couldBeName(query) && (
                <p>{t.person} <a className="sr-inline" href={`/government/barangay-officials/?name=${encodeURIComponent(query)}`}>{t.lookup}</a></p>
              )}
              <div className="sr-actions">
                <Link className="btn btn-primary" href="/services/">{t.all} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                {/* The address shows only while its record is inside its check date. */}
                {mayor && Date.now() <= new Date(`${mayor.reviewBy}T23:59:59+08:00`).getTime()
                  ? <a className="btn btn-secondary" href={`mailto:${mayor.email}`}>{t.mail}</a>
                  : <Link className="btn btn-secondary" href="/contact/">{t.contact}</Link>}
              </div>
            </div>
          )}
        </div>
      </section>
      <NextSteps items={t.next} title={language === "fil" ? "Saan susunod" : "Where to next"} />
    </div>
  );
}
