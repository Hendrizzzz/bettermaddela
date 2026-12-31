"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useRef, useState } from "react";
import { HomeMap, type HomeMapBarangay, type HomeMapCopy, type HomeMapCore } from "@/components/home/HomeMap";
import { Notes, Sources, type SourceRow } from "@/components/services/Parts";
import { SiteSearch } from "@/components/SiteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import type { CompletedKey } from "@/lib/completed-works";
import type { SearchEntry } from "@/lib/search-index";


export interface HomeData {
  searchIndex: SearchEntry[];
  facts: { population: number; populationYear: number; barangays: number };
  map: { core: HomeMapCore; barangays: HomeMapBarangay[]; hall: [number, number]; populationYear: number };
  mayor: string | null;
  viceMayor: string | null;
  news: { id: string; title: string; publisher: string; publishedAt: string; canonicalUrl: string }[];
  budget: { year: number; available: number; allotment: number; capital: number };
  hero: string;
  finished: { key: CompletedKey; file: string; href: string; amount: number; year: number; taken: string }[];
  hotlines: { red: boolean; number: string }[];
  records: Record<"facts" | "officials" | "budget" | "hotlines" | "photos", SourceRow[]>;
}

const services = [
  { slug: "certificates", en: ["Get a birth, marriage or death certificate", "From the municipal hall, or a PSA copy by courier"], fil: ["Kumuha ng birth, marriage o death certificate", "Sa munisipyo, o kopya ng PSA na ipapadala sa iyo"] },
  { slug: "business", en: ["Open or renew a business", "Business permit at the municipal hall"], fil: ["Magbukas o mag-renew ng negosyo", "Business permit sa munisipyo"] },
  { slug: "tax-payments", en: ["Pay property tax", "Amilyar and other local fees"], fil: ["Magbayad ng amilyar", "Amilyar at iba pang lokal na bayarin"] },
  { slug: "health", en: ["See a doctor or clinic", "Hospital, clinics and barangay health stations"], fil: ["Magpatingin sa doktor o klinika", "Ospital, klinika at barangay health station"] },
  { slug: "social-services", en: ["Ask for assistance", "For seniors, persons with disability and families"], fil: ["Humingi ng tulong", "Para sa senior, PWD at mga pamilya"] },
  { slug: "education", en: ["Find a school or school support", "Public schools and school dates"], fil: ["Humanap ng paaralan o tulong sa pag-aaral", "Mga pampublikong paaralan at petsa ng klase"] },
  { slug: "agriculture", en: ["Get help for farmers", "Crop insurance and the agriculture office"], fil: ["Humingi ng tulong para sa magsasaka", "Crop insurance at opisina ng agrikultura"] },
  { slug: "public-safety", en: ["Prepare for a storm", "Warnings, hazards and hotlines"], fil: ["Maghanda sa bagyo", "Mga babala, panganib at hotline"] },
  { slug: "infrastructure", en: ["Report a road or building problem", "Roads, water lines, building permits and power"], fil: ["Mag-ulat ng sira sa kalsada o gusali", "Kalsada, tubig, building permit at kuryente"] },
  { slug: "environment", en: ["Ask about garbage and the environment", "Waste collection and environmental concerns"], fil: ["Magtanong tungkol sa basura at kapaligiran", "Pangongolekta ng basura at usaping pangkapaligiran"] },
] as const;

const arrow = <i className="bi bi-arrow-right" aria-hidden="true" />;

const homeCopy = {
  en: {
    title: "Maddela, Quirino",
    lede: "Find a service, an office, your barangay, or how public money is used.",
    search: "Search",
    common: "Common searches:",
    commons: [["Birth certificate", "/services/certificates/"], ["Business permit", "/services/business/"], ["Real property tax", "/services/tax-payments/"]],
    services: "Services",
    allServices: "All services",
    barangays: "Find your barangay",
    barangaysNote: (people: string, year: number, count: number) => `${people} people live in the ${count} barangays of Maddela (${year} census).`,
    barangaysHow: "Each page lists the barangay officials, clinics, schools and public works.",
    choose: "Choose a barangay",
    go: "Open",
    allBarangays: "All barangays",
    visit: "Places to visit",
    photoCredit: "Photo: ",
    hero: { alt: "Concrete road through green rice and corn fields towards forested mountains", caption: "Villa Hermosa Sur", by: "DPWH, 2026" },
    finished: "Finished public works",
    allWorks: "All projects on a map",
    workCost: (cost: string, year: number) => `₱${cost} million, DPWH budget for ${year}`,
    works: {
      rapids: { alt: "Completed concrete access road winding through farmland with guardrails", caption: "Road to Governor’s Rapids, Divisoria Sur" },
      dike: { alt: "Stone-filled wire dike between corn fields and the Cagayan River", caption: "Flood dike, Villa Hermosa Norte" },
      falls: { alt: "Completed concrete road curving through banana plants and forest", caption: "Road to Kimmalugong Falls, Jose Ancheta" },
    },
    officials: "Who runs the municipality",
    directory: "All municipal officials",
    barangayOfficials: "Barangay officials",
    mayor: "Municipal Mayor",
    viceMayor: "Municipal Vice Mayor",
    news: "News",
    allNews: "All news",
    newTab: "(opens in a new tab)",
    budget: "Public money",
    budgetLine: (year: number, total: string) => `The municipality had ₱${total} million available in ${year}.`,
    budgetMore: (year: number, allotment: string, capital: string) => `That includes loans and cash left from ${year - 1}. ₱${allotment} million came from its share of national taxes. ₱${capital} million was spent on infrastructure and equipment.`,
    links: [
      ["/budget/", "See where it came from and went"],
      ["/legislative/", "Find an ordinance"],
      ["/sources/#download", "Download the data"],
    ],
    hotlines: "Emergency hotlines",
    national: "National emergency",
    redCross: "Philippine Red Cross",
    allHotlines: "All hotlines and offices",
    map: {
      label: "Satellite map of the Philippines centred on Maddela, Quirino. Drag to move, plus and minus keys zoom, arrow keys move, 0 returns to Maddela. Every barangay page is also listed on the Barangays page.",
      views: { philippines: "Philippines", quirino: "Quirino", maddela: "Maddela", town: "Town centre" },
      goTo: "Go to",
      hint: <>Drag to move. Double-click or <kbd>Ctrl</kbd> + scroll to zoom.</>,
      hintTouch: "Drag to move. Pinch to zoom.",
      toast: "Click the map, or hold Ctrl and scroll, to zoom",
      open: "Click to open this barangay",
      tapAgain: "Tap again to open this barangay",
      hall: "Municipal hall",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
    },
  },
  fil: {
    title: "Maddela, Quirino",
    lede: "Hanapin ang serbisyo, opisina, iyong barangay, o kung paano ginagamit ang pondo ng bayan.",
    search: "Hanapin",
    common: "Madalas hanapin:",
    commons: [["Birth certificate", "/services/certificates/"], ["Business permit", "/services/business/"], ["Amilyar", "/services/tax-payments/"]],
    services: "Mga serbisyo",
    allServices: "Lahat ng serbisyo",
    barangays: "Hanapin ang iyong barangay",
    barangaysNote: (people: string, year: number, count: number) => `${people} katao ang nakatira sa ${count} barangay ng Maddela (census ng ${year}).`,
    barangaysHow: "Nasa bawat pahina ang mga opisyal ng barangay, klinika, paaralan at proyekto.",
    choose: "Pumili ng barangay",
    go: "Buksan",
    allBarangays: "Lahat ng barangay",
    visit: "Mga lugar na mapupuntahan",
    photoCredit: "Larawan: ",
    hero: { alt: "Kongkretong kalsada sa gitna ng palayan at maisan patungo sa magubat na bundok", caption: "Villa Hermosa Sur", by: "DPWH, 2026" },
    finished: "Mga natapos na proyekto",
    allWorks: "Lahat ng proyekto sa mapa",
    workCost: (cost: string, year: number) => `₱${cost} milyon, pondo ng DPWH para sa ${year}`,
    works: {
      rapids: { alt: "Tapos na kongkretong kalsada sa gitna ng bukirin, may mga guardrail", caption: "Kalsada patungong Governor’s Rapids, Divisoria Sur" },
      dike: { alt: "Dike na bato at alambre sa pagitan ng maisan at Ilog Cagayan", caption: "Dike laban sa baha, Villa Hermosa Norte" },
      falls: { alt: "Tapos na kongkretong kalsada sa gitna ng mga saging at gubat", caption: "Kalsada patungong Kimmalugong Falls, Jose Ancheta" },
    },
    officials: "Sino ang namumuno sa munisipyo",
    directory: "Lahat ng opisyal ng munisipyo",
    barangayOfficials: "Mga opisyal ng barangay",
    mayor: "Punong Bayan",
    viceMayor: "Pangalawang Punong Bayan",
    news: "Balita",
    allNews: "Lahat ng balita",
    newTab: "(magbubukas sa bagong tab)",
    budget: "Pera ng bayan",
    budgetLine: (year: number, total: string) => `May ₱${total} milyon na magagamit ang munisipyo noong ${year}.`,
    budgetMore: (year: number, allotment: string, capital: string) => `Kasama rito ang utang at perang natira mula ${year - 1}. ₱${allotment} milyon ang galing sa bahagi nito sa buwis ng bansa. ₱${capital} milyon ang ginastos sa imprastraktura at kagamitan.`,
    links: [
      ["/budget/", "Tingnan kung saan galing at napunta"],
      ["/legislative/", "Maghanap ng ordinansa"],
      ["/sources/#download", "I-download ang datos"],
    ],
    hotlines: "Mga emergency hotline",
    national: "Pambansang emergency",
    redCross: "Philippine Red Cross",
    allHotlines: "Lahat ng hotline at opisina",
    map: {
      label: "Mapa mula sa satellite ng Pilipinas na nakatuon sa Maddela, Quirino. I-drag para gumalaw, plus at minus para mag-zoom, mga arrow key para gumalaw, 0 para bumalik sa Maddela. Nakalista rin ang bawat barangay sa pahina ng mga Barangay.",
      views: { philippines: "Pilipinas", quirino: "Quirino", maddela: "Maddela", town: "Sentro ng bayan" },
      goTo: "Pumunta sa",
      hint: <>I-drag para gumalaw. I-double-click o <kbd>Ctrl</kbd> + scroll para mag-zoom.</>,
      hintTouch: "I-drag para gumalaw. I-pinch para mag-zoom.",
      toast: "Pindutin ang mapa, o pindutin ang Ctrl habang nag-i-scroll, para mag-zoom",
      open: "Pindutin para buksan ang barangay na ito",
      tapAgain: "Pindutin ulit para buksan ang barangay na ito",
      hall: "Munisipyo",
      zoomIn: "Palakihin ang mapa",
      zoomOut: "Paliitin ang mapa",
    },
  },
} as const;

const CREDIT_TITLE = "Borders: UN OCHA Philippines COD-AB. Pictures: NASA Blue Marble, EOX Sentinel-2 cloudless 2016, Copernicus Sentinel data 2016 to 2026. Full credits on GitHub.";

export function HomeView({ data }: { data: HomeData }) {
  const { language } = useLanguage();
  const copy = homeCopy[language];
  const locale = language === "fil" ? "fil-PH" : "en-PH";
  const format = (value: number) => value.toLocaleString("en-PH");
  const longDate = (value: string) => new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));
  const searchBox = useRef<HTMLDivElement>(null);
  const { year } = data.budget;
  const router = useRouter();
  const barangayNames = useMemo(() => [...data.map.barangays].sort((left, right) => left.name.localeCompare(right.name)), [data.map.barangays]);
  const mapCopy: HomeMapCopy = {
    ...copy.map,
    people: (count) => (language === "fil" ? `${count} katao noong ${data.map.populationYear}` : `${count} people in ${data.map.populationYear}`),
    credit: "© OCHA, NASA, EOX, Copernicus Sentinel",
    creditTitle: CREDIT_TITLE,
  };
  const [barangay, setBarangay] = useState("");
  const millions = (value: number) => format(Math.round(value / 1e6));
  const monthYear = (value: string) => new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

  return (
    <div lang={language} className="home">
      <section className="home-hero">
        <div className="container">
          <figure className="home-hero-photo">
            <img src={data.hero} alt={copy.hero.alt} loading="eager" fetchPriority="high" decoding="async" />
            <figcaption>{copy.hero.caption}<span>{copy.photoCredit}{copy.hero.by}</span></figcaption>
          </figure>
          <div className="home-start">
            <h1>{copy.title}</h1>
            <p className="home-lede">{copy.lede}</p>
            <div className="home-search" ref={searchBox}>
              <SiteSearch index={data.searchIndex} id="verified-search" />
              <button type="button" className="home-search-go" onClick={() => searchBox.current?.querySelector("form")?.requestSubmit()}>{copy.search}</button>
            </div>
            <p className="home-common">
              <span>{copy.common}</span>
              {copy.commons.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
            </p>
          </div>
        </div>
      </section>

      <section className="home-band">
        <div className="container home-side">
          <div className="home-side-head">
            <h2>{copy.services}</h2>
            <Link className="home-more" href="/services/">{copy.allServices} {arrow}</Link>
          </div>
          <ul className="home-tasks">
            {services.map((service) => (
              <li key={service.slug}>
                <Link href={`/services/${service.slug}/`}><h3>{service[language][0]}</h3><p>{service[language][1]}</p></Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-find">
        <div className="container home-find-grid">
          <div className="home-find-copy">
            <h2>{copy.barangays}</h2>
            <p>{copy.barangaysNote(format(data.facts.population), data.facts.populationYear, data.facts.barangays)} {copy.barangaysHow}</p>
            <form className="home-pick" onSubmit={(event) => { event.preventDefault(); if (barangay) router.push(`/government/barangays/${barangay}/`); }}>
              <label className="sr-only" htmlFor="home-barangay">{copy.choose}</label>
              <select id="home-barangay" required value={barangay} onChange={(event) => setBarangay(event.target.value)}>
                <option value="">{copy.choose}</option>
                {barangayNames.map((entry) => <option key={entry.slug} value={entry.slug}>{entry.name}</option>)}
              </select>
              <button type="submit">{copy.go}</button>
            </form>
            <p className="home-links"><Link className="home-more" href="/barangays/">{copy.allBarangays} {arrow}</Link><Link className="home-more" href="/visit/">{copy.visit} {arrow}</Link></p>
            <Sources rows={data.records.facts} />
          </div>
          <HomeMap core={data.map.core} barangays={data.map.barangays} hall={data.map.hall} copy={mapCopy} />
        </div>
      </section>

      <section className="home-band">
        <div className="container">
          <div className="home-side">
            <h2>{copy.budget}</h2>
            <div className="home-money">
              <p className="home-money-line">{copy.budgetLine(year, millions(data.budget.available))}</p>
              <p>{copy.budgetMore(year, millions(data.budget.allotment), millions(data.budget.capital))}</p>
              <p className="home-links">{copy.links.map(([href, label]) => <Link key={href} className="home-more" href={href}>{label} {arrow}</Link>)}</p>
            </div>
          </div>
          <div className="home-head home-head--works">
            <h3>{copy.finished}</h3>
            <Link className="home-more" href="/projects/">{copy.allWorks} {arrow}</Link>
          </div>
          <ul className="home-photos">
            {data.finished.map((work) => (
              <li key={work.key}>
                <Link href={work.href}>
                  <figure>
                    <img src={work.file} alt={copy.works[work.key].alt} loading="lazy" decoding="async" />
                    <figcaption>
                      <b>{copy.works[work.key].caption}</b>
                      <span>{copy.workCost((work.amount / 1e6).toFixed(1), work.year)}</span>
                      <span>{copy.photoCredit}DPWH, {monthYear(work.taken)}</span>
                    </figcaption>
                  </figure>
                </Link>
              </li>
            ))}
          </ul>
          <Sources rows={data.records.budget} />
        </div>
      </section>

      <section className="home-band home-band--line">
        <div className="container home-two">
          <div>
            <h2>{copy.news}</h2>
            <ul className="home-news">
              {data.news.map((item) => (
                <li key={item.id}>
                  <a href={item.canonicalUrl} target="_blank" rel="noopener noreferrer" lang="en">{item.title}<span className="sr-only"> {copy.newTab}</span></a>
                  <p>{longDate(item.publishedAt)}, <span lang="en">{item.publisher}</span></p>
                </li>
              ))}
            </ul>
            <Link className="home-more" href="/news/">{copy.allNews} {arrow}</Link>
          </div>
          <div>
            <h2>{copy.officials}</h2>
            <dl className="home-leads">
              {([[data.mayor, copy.mayor], [data.viceMayor, copy.viceMayor]] as const).map(([name, role]) => name && (
                <div key={role}><dt>{role}</dt><dd lang="en">{name}</dd></div>
              ))}
            </dl>
            <p className="home-links"><Link className="home-more" href="/government/">{copy.directory} {arrow}</Link><Link className="home-more" href="/government/barangay-officials/">{copy.barangayOfficials} {arrow}</Link></p>
          </div>
          <div className="home-two-wide"><Sources rows={data.records.officials} /></div>
        </div>
      </section>

      <section className="home-hotline-band">
        <div className="container">
          <div className="home-hotlines">
            <h2>{copy.hotlines}</h2>
            <div className="home-nums">
              {data.hotlines.map((line) => (
                <a key={line.number} href={`tel:${line.number}`}><small>{line.red ? copy.redCross : copy.national}</small><b>{line.number}</b></a>
              ))}
            </div>
            <Link className="home-more" href="/contact/">{copy.allHotlines} {arrow}</Link>
          </div>
          <Sources rows={data.records.hotlines} />
        </div>
      </section>

      <Notes rows={[...data.records.facts, ...data.records.officials, ...data.records.budget, ...data.records.hotlines, ...data.records.photos]} />
    </div>
  );
}
