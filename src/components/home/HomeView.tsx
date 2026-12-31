"use client";

import Link from "next/link";
import { useRef } from "react";
import { HomeMap, type HomeMapBarangay, type HomeMapCopy, type HomeMapCore } from "@/components/home/HomeMap";
import { NextSteps } from "@/components/layout/NextSteps";
import { LiveWeather, type WeatherConfigData } from "@/components/LiveWeather";
import { RecordLinks } from "@/components/RecordLinks";
import { SiteSearch } from "@/components/SiteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";

type Words = { en: string; fil: string };
interface RecordRow { id: string; label: Words; checked?: string; reviewBy?: string }
interface Share { id: string; amount: number; percent: number }

export interface HomeData {
  searchIndex: SearchEntry[];
  facts: { population: number; populationYear: number; barangays: number; households: number; householdsYear: number };
  map: { core: HomeMapCore; barangays: HomeMapBarangay[]; hall: [number, number]; populationYear: number };
  mayor: string | null;
  viceMayor: string | null;
  council: string[];
  electionDate: string;
  news: { id: string; title: string; publisher: string; publishedAt: string; canonicalUrl: string }[];
  budget: { year: number; available: number; sources: Share[]; uses: Share[] };
  finishedWorks: number;
  hotlines: { red: boolean; number: string }[];
  weather: WeatherConfigData;
  records: Record<"facts" | "officials" | "budget" | "hotlines", RecordRow[]>;
}

const services = [
  { slug: "certificates", icon: "bi-file-earmark-text", en: ["Civil registry documents", "Birth, marriage and death certificates, and PSA copies"], fil: ["Mga dokumento sa civil registry", "Birth, marriage at death certificate, at kopya mula sa PSA"] },
  { slug: "business", icon: "bi-shop", en: ["Business permits", "New and renewal applications, and where to go first"], fil: ["Business permit", "Bago at renewal, at kung saan unang pupunta"] },
  { slug: "tax-payments", icon: "bi-cash-coin", en: ["Real property tax", "Amilyar and other local taxes and fees"], fil: ["Amilyar", "Amilyar at iba pang lokal na buwis at bayarin"] },
  { slug: "health", icon: "bi-heart-pulse", en: ["Health services", "Hospital, clinics and barangay health stations"], fil: ["Kalusugan", "Ospital, klinika at barangay health station"] },
  { slug: "social-services", icon: "bi-people", en: ["Social welfare", "Assistance for seniors, persons with disability and families"], fil: ["Kapakanang panlipunan", "Tulong sa senior, PWD at mga pamilya"] },
  { slug: "education", icon: "bi-mortarboard", en: ["Education", "Public schools, school dates and help with school"], fil: ["Edukasyon", "Pampublikong paaralan, petsa ng klase at tulong sa pag-aaral"] },
  { slug: "agriculture", icon: "bi-flower1", en: ["Agriculture", "Programs and assistance for farmers"], fil: ["Agrikultura", "Mga programa at tulong para sa magsasaka"] },
  { slug: "public-safety", icon: "bi-shield-check", en: ["Disaster preparedness", "Storm warnings, hazards and hotlines"], fil: ["Paghahanda sa sakuna", "Babala sa bagyo, panganib at mga hotline"] },
  { slug: "infrastructure", icon: "bi-cone-striped", en: ["Roads and buildings", "Roads, water lines, building permits and power"], fil: ["Kalsada at gusali", "Kalsada, tubig, building permit at kuryente"] },
  { slug: "environment", icon: "bi-recycle", en: ["Environment", "Waste collection and environmental concerns"], fil: ["Kapaligiran", "Pangongolekta ng basura at usaping pangkapaligiran"] },
] as const;

const arrow = <i className="bi bi-arrow-right" aria-hidden="true" />;

const homeCopy = {
  en: {
    title: "Maddela, Quirino",
    lede: "Services, officials, budget, projects and ordinances of the Municipality of Maddela, compiled by volunteers from public records.",
    search: "Search",
    common: "Common searches:",
    commons: [["Birth certificate", "/services/certificates/"], ["Business permit", "/services/business/"], ["Real property tax", "/services/tax-payments/"], ["Barangay officials", "/government/barangay-officials/"]],
    facts: { population: (year: number) => `Population, ${year} census`, barangays: "Barangays", households: (year: number) => `Households, ${year} census` },
    services: "Services",
    servicesNote: "Where to go, what to bring and what it costs, for common transactions with the municipality and national agencies.",
    allServices: "All services",
    officials: "Municipal officials",
    directory: "Government directory",
    mayor: ["Municipal Mayor", "Chief executive of the municipality"],
    viceMayor: ["Municipal Vice Mayor", "Presiding officer, Sangguniang Bayan"],
    council: "Sangguniang Bayan members",
    elected: (date: string) => `Elected ${date}`,
    news: "News",
    allNews: "All news",
    newTab: "(opens in a new tab)",
    budget: "Budget and finances",
    budgetNote: (year: number) => `Where the municipality’s money came from in ${year} and how it was used, from the Statement of Receipts and Expenditures.`,
    fullBudget: "Full budget",
    million: (value: string) => `₱${value} million`,
    available: (year: number) => `available in ${year}, including loans and money carried over from ${year - 1}`,
    sources: "Sources of funds",
    uses: "Use of funds",
    rounded: "Shares are rounded to the nearest percent, so a bar may add up to 99 or 101.",
    rows: {
      allotment: "National tax allotment", loans: "Loans", carried: (year: number) => `Carried over from ${year - 1}`, local: "Local taxes and fees", grants: "Grants and other aid",
      operations: "Operations", capital: "Infrastructure and equipment", repayments: "Loan payments", commitments: "Carried over for earlier commitments", unspent: "Unspent at year end",
    },
    links: [
      ["/budget/", "Annual budget", "Appropriations, receipts and spending by year"],
      ["/projects/", "Infrastructure projects", (count: number) => `${count.toLocaleString("en-PH")} completed works on record, mapped by barangay`],
      ["/legislative/", "Ordinances and resolutions", "Searchable list of measures of the Sangguniang Bayan"],
      ["/sources/#download", "Open data", "Download the records on this site as CSV or JSON"],
    ],
    hotlines: "Emergency hotlines",
    national: "National emergency",
    redCross: "Philippine Red Cross",
    allHotlines: "All hotlines and offices",
    weather: "Weather now",
    next: [
      { href: "/barangays/", title: "Your barangay", text: (count: number) => `Officials, population, schools and works in each of the ${count} barangays` },
      { href: "/legal-history/", title: "History", text: "How Maddela went from a Nueva Vizcaya town to part of Quirino" },
      { href: "/statistics/", title: "Statistics", text: "Population, prices, storms and rain over the years" },
      { href: "/contact/", title: "Contact", text: "Offices, hotlines and how to report a mistake on this site" },
    ],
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
    lede: "Mga serbisyo, opisyal, pondo, proyekto at ordinansa ng Munisipyo ng Maddela, tinipon ng mga boluntaryo mula sa mga pampublikong tala.",
    search: "Hanapin",
    common: "Madalas hanapin:",
    commons: [["Birth certificate", "/services/certificates/"], ["Business permit", "/services/business/"], ["Amilyar", "/services/tax-payments/"], ["Mga opisyal ng barangay", "/government/barangay-officials/"]],
    facts: { population: (year: number) => `Populasyon, census ${year}`, barangays: "Mga barangay", households: (year: number) => `Mga sambahayan, census ${year}` },
    services: "Mga serbisyo",
    servicesNote: "Saan pupunta, ano ang dadalhin at magkano, para sa mga karaniwang transaksyon sa munisipyo at sa mga ahensya ng bansa.",
    allServices: "Lahat ng serbisyo",
    officials: "Mga opisyal ng munisipyo",
    directory: "Direktoryo ng pamahalaan",
    mayor: ["Punong Bayan", "Punong tagapagpaganap ng munisipyo"],
    viceMayor: ["Pangalawang Punong Bayan", "Namumuno sa Sangguniang Bayan"],
    council: "Mga kasapi ng Sangguniang Bayan",
    elected: (date: string) => `Nahalal noong ${date}`,
    news: "Balita",
    allNews: "Lahat ng balita",
    newTab: "(magbubukas sa bagong tab)",
    budget: "Pondo at pananalapi",
    budgetNote: (year: number) => `Saan galing ang pera ng munisipyo noong ${year} at saan ito ginamit, mula sa Statement of Receipts and Expenditures.`,
    fullBudget: "Buong pondo",
    million: (value: string) => `₱${value} milyon`,
    available: (year: number) => `magagamit noong ${year}, kasama ang utang at perang natira mula ${year - 1}`,
    sources: "Pinagmulan ng pondo",
    uses: "Gamit ng pondo",
    rounded: "Bilugan sa pinakamalapit na porsiyento ang bawat bahagi, kaya maaaring 99 o 101 ang kabuuan.",
    rows: {
      allotment: "Bahagi sa buwis ng bansa (NTA)", loans: "Utang", carried: (year: number) => `Natira mula ${year - 1}`, local: "Lokal na buwis at bayarin", grants: "Grant at iba pang tulong",
      operations: "Operasyon", capital: "Imprastraktura at kagamitan", repayments: "Bayad sa utang", commitments: "Nakalaan sa naunang pangako", unspent: "Hindi nagastos sa katapusan ng taon",
    },
    links: [
      ["/budget/", "Taunang pondo", "Laan, kita at gastos bawat taon"],
      ["/projects/", "Mga proyektong imprastraktura", (count: number) => `${count.toLocaleString("en-PH")} natapos na proyektong nakatala, nakamapa ayon sa barangay`],
      ["/legislative/", "Mga ordinansa at resolusyon", "Listahan ng mga panukala ng Sangguniang Bayan na mahahanap"],
      ["/sources/#download", "Bukas na datos", "I-download ang mga tala ng site na ito bilang CSV o JSON"],
    ],
    hotlines: "Mga emergency hotline",
    national: "Pambansang emergency",
    redCross: "Philippine Red Cross",
    allHotlines: "Lahat ng hotline at opisina",
    weather: "Panahon ngayon",
    next: [
      { href: "/barangays/", title: "Ang barangay mo", text: (count: number) => `Mga opisyal, populasyon, paaralan at proyekto sa bawat isa sa ${count} barangay` },
      { href: "/legal-history/", title: "Kasaysayan", text: "Paano naging bahagi ng Quirino ang Maddela mula sa Nueva Vizcaya" },
      { href: "/statistics/", title: "Estadistika", text: "Populasyon, presyo, bagyo at ulan sa paglipas ng mga taon" },
      { href: "/contact/", title: "Makipag-ugnayan", text: "Mga opisina, hotline at paano mag-ulat ng mali sa site na ito" },
    ],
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
  const rows = (list: RecordRow[]) => list.map((record) => ({ ...record, label: record.label[language] }));
  const searchBox = useRef<HTMLDivElement>(null);
  const { year } = data.budget;
  const rowName = (id: string) => {
    const name = copy.rows[id as keyof typeof copy.rows];
    return typeof name === "function" ? name(year) : name;
  };
  const mapCopy: HomeMapCopy = {
    ...copy.map,
    people: (count) => (language === "fil" ? `${count} katao noong ${data.map.populationYear}` : `${count} people in ${data.map.populationYear}`),
    credit: "© OCHA, NASA, EOX, Copernicus Sentinel",
    creditTitle: CREDIT_TITLE,
  };
  const bar = (title: string, list: Share[]) => (
    <div className="home-stack">
      <h3>{title}</h3>
      <div className="home-bar" role="img" aria-label={`${title}: ${list.map((row) => `${rowName(row.id)} ${row.percent}%`).join(", ")}`}>
        {list.map((row, index) => <i key={row.id} className={`grow-x tone-${row.id}`} style={{ flex: row.amount, "--i": index } as React.CSSProperties} />)}
      </div>
      <ul className="home-keys">
        {list.map((row) => <li key={row.id}><i className={`tone-${row.id}`} aria-hidden="true" /><b>{row.percent}%</b><span>{rowName(row.id)}</span></li>)}
      </ul>
    </div>
  );

  return (
    <div lang={language} className="home">
      <section className="home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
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
            <dl className="home-facts" data-r>
              <div><dt>{copy.facts.population(data.facts.populationYear)}</dt><dd data-count={data.facts.population}>{format(data.facts.population)}</dd></div>
              <div><dt>{copy.facts.barangays}</dt><dd>{data.facts.barangays}</dd></div>
              <div><dt>{copy.facts.households(data.facts.householdsYear)}</dt><dd data-count={data.facts.households}>{format(data.facts.households)}</dd></div>
            </dl>
            <RecordLinks records={rows(data.records.facts)} />
          </div>
          <HomeMap core={data.map.core} barangays={data.map.barangays} hall={data.map.hall} copy={mapCopy} />
        </div>
      </section>

      <section className="home-band">
        <div className="container">
          <div className="home-head">
            <div><h2>{copy.services}</h2><p>{copy.servicesNote}</p></div>
            <Link className="home-more" href="/services/">{copy.allServices} {arrow}</Link>
          </div>
          <ul className="home-services" data-r>
            {services.map((service, index) => (
              <li key={service.slug} className="rise" style={{ "--i": index % 5 } as React.CSSProperties}>
                <Link href={`/services/${service.slug}/`}>
                  <i className={`bi ${service.icon}`} aria-hidden="true" />
                  <h3>{service[language][0]}</h3>
                  <p>{service[language][1]}</p>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="home-band home-band--alt">
        <div className="container home-two">
          <div>
            <div className="home-col-head"><h2>{copy.officials}</h2><Link className="home-more" href="/government/">{copy.directory}</Link></div>
            <div className="home-leads">
              {([[data.mayor, copy.mayor], [data.viceMayor, copy.viceMayor]] as const).map(([name, [role, note]]) => name && (
                <div className="home-official" key={role}><span className="home-role">{role}</span><span className="home-who" lang="en">{name}</span><span className="home-note">{note}</span></div>
              ))}
            </div>
            <div className="home-council">
              <h3>{copy.council}</h3>
              <p>{copy.elected(longDate(data.electionDate))}</p>
              <ul lang="en">{data.council.map((name) => <li key={name}>{name}</li>)}</ul>
            </div>
          </div>
          <div>
            <div className="home-col-head"><h2>{copy.news}</h2><Link className="home-more" href="/news/">{copy.allNews}</Link></div>
            <ul className="home-news">
              {data.news.map((item) => (
                <li key={item.id}>
                  <a href={item.canonicalUrl} target="_blank" rel="noopener noreferrer" lang="en">{item.title}<span className="sr-only"> {copy.newTab}</span></a>
                  <p>{longDate(item.publishedAt)}, <span lang="en">{item.publisher}</span></p>
                </li>
              ))}
            </ul>
          </div>
          <div className="home-two-wide"><RecordLinks records={rows(data.records.officials)} /></div>
        </div>
      </section>

      <section className="home-band">
        <div className="container">
          <div className="home-head">
            <div><h2>{copy.budget}</h2><p>{copy.budgetNote(year)}</p></div>
            <Link className="home-more" href="/budget/">{copy.fullBudget}</Link>
          </div>
          <div className="home-budget">
            <div className="home-chart" data-r>
              <p className="home-total"><strong>{copy.million(format(Math.round(data.budget.available / 1e6)))}</strong><span>{copy.available(year)}</span></p>
              {bar(copy.sources, data.budget.sources)}
              {bar(copy.uses, data.budget.uses)}
              <div className="home-chart-src">
                <p className="fine">{copy.rounded}</p>
                <RecordLinks records={rows(data.records.budget)} />
              </div>
            </div>
            <ul className="home-links">
              {copy.links.map(([href, title, text]) => (
                <li key={href}>
                  <Link href={href}><h3>{title}</h3><p>{typeof text === "function" ? text(data.finishedWorks) : text}</p>{arrow}</Link>
                </li>
              ))}
            </ul>
          </div>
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
            <Link className="home-more" href="/contact/">{copy.allHotlines}</Link>
          </div>
          <RecordLinks records={rows(data.records.hotlines)} />
        </div>
      </section>

      <section className="section home-band home-weather">
        <div className="container">
          <div className="home-col-head"><h2>{copy.weather}</h2></div>
          <LiveWeather config={data.weather} />
        </div>
      </section>

      <NextSteps items={copy.next.map((step) => ({ ...step, text: typeof step.text === "function" ? step.text(data.facts.barangays) : step.text }))} title={language === "fil" ? "Saan susunod" : "Where to next"} />
    </div>
  );
}
