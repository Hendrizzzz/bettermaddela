"use client";

import Link from "next/link";
import { LiveWeather, type WeatherConfigData } from "@/components/LiveWeather";
import { RecordLinks } from "@/components/RecordLinks";
import { SatelliteMap, type MapBarangay } from "@/components/SatelliteMap";
import { SiteSearch } from "@/components/SiteSearch";
import { StoryDeck, type Story } from "@/components/home/StoryDeck";
import { round, Shelf, type Good } from "@/components/viz/Basket";
import { Crowd } from "@/components/viz/Crowd";
import { YearSky } from "@/components/viz/YearSky";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";

export interface HomeData {
  searchIndex: SearchEntry[];
  map: { width: number; height: number; outline: string; barangays: MapBarangay[] };
  ages: [number, number, number];
  rice: Good;
  riceMonths: { now: string; before: string };
  storms: { months: number[]; rain: number[]; late: number; total: number };
  outsideShare: number;
  /** Finished works only. Not every work has a published point. */
  works: { total: number; roads: number; points: { at: [number, number]; road: boolean }[] };
  photos: { file: string; alt: string; caption: string }[];
  mayor: string | null;
  viceMayor: string | null;
  barangayOfficialCount: number;
  news: { id: string; title: string; publisher: string; publishedAt: string; canonicalUrl: string }[];
  weather: WeatherConfigData;
  records: { id: string; label: { en: string; fil: string }; checked: string; reviewBy: string }[];
}

const services = [
  { slug: "certificates", icon: "bi-file-earmark-text", title: { en: "Get a birth or marriage certificate", fil: "Kumuha ng birth o marriage certificate" } },
  { slug: "business", icon: "bi-shop", title: { en: "Open or renew a business", fil: "Magbukas o mag-renew ng negosyo" } },
  { slug: "tax-payments", icon: "bi-cash-coin", title: { en: "Pay property tax and fees", fil: "Magbayad ng amilyar at iba pang singil" } },
  { slug: "health", icon: "bi-heart-pulse", title: { en: "See a doctor or clinic", fil: "Magpatingin sa doktor o klinika" } },
  { slug: "social-services", icon: "bi-people", title: { en: "Ask for assistance", fil: "Humingi ng tulong" } },
  { slug: "education", icon: "bi-mortarboard", title: { en: "Find school support", fil: "Humanap ng tulong sa pag-aaral" } },
  { slug: "agriculture", icon: "bi-flower1", title: { en: "Get help for farmers", fil: "Tulong para sa magsasaka" } },
  { slug: "public-safety", icon: "bi-shield-check", title: { en: "Prepare for storms", fil: "Maghanda sa bagyo" } },
  { slug: "infrastructure", icon: "bi-cone-striped", title: { en: "Ask about a road or building", fil: "Magtanong tungkol sa kalsada o gusali" } },
  { slug: "environment", icon: "bi-recycle", title: { en: "Waste and environment", fil: "Basura at kapaligiran" } },
] as const;

const homeCopy = {
  en: {
    title: "Find what you need in Maddela",
    intro: "Services, officials, money and projects of Maddela, Quirino, in plain words and pictures.",
    tryLabel: "Try",
    tries: [["Birth certificate", "/services/certificates"], ["My barangay", "/barangays"], ["Emergency and office numbers", "/contact"]],
    map: {
      pick: "Pick your barangay", open: "See {name}", people: "people", homes: "homes", children: "of every 10 are children", works: ["public work on record", "public works on record"], barangays: "barangays",
      town: "Tap the map or pick your barangay.", kept: "This device will remember your barangay.", forget: "Forget it", above: "{name} seen from above",
      credit: "Maddela on November 17, 2026. Contains modified Copernicus Sentinel data 2026.",
    },
    services: "What do you need to do?",
    servicesNote: "Town fees and papers are not confirmed yet. Ask the office first.",
    deck: { title: "What people ask", previous: "Previous picture", next: "Next picture", list: "Pick a question" },
    money: {
      ask: "Where does the town’s money come from?", title: (share: number) => `Of every ₱100 the town earned in 2025, ₱${share} came from outside`,
      groups: ["from outside Maddela", "raised in Maddela"], note: "Loans and money left from 2024 are not counted", link: "Follow the money",
    },
    works: {
      ask: "What has been built?", title: (total: number, roads: number) => `${roads} of ${total} finished public works are roads`,
      note: (mapped: number) => `The map shows the ${mapped} with a published place. Big blue dots are roads`,
      picture: (roads: number, others: number) => `Map of Maddela with ${roads} finished roads and ${others} other finished works that have a published location`, link: "Play the years",
    },
    rice: {
      ask: "How much rice does ₱500 buy?", title: (gap: number, now: string, before: string) => `₱500 bought ${gap} fewer kilos of rice in ${now} than in ${before}`, unit: "kilos",
      note: "Average price of regular rice in Quirino", link: "Try eggs, chicken and pork",
    },
    storms: {
      ask: "When do storms come?", title: "Most storms come from August to November", key: { storms: "One swirl is one storm since 1951", rain: "Longer blue bars mean more rain", now: "Now" },
      note: (late: number, total: number) => `${late} of the ${total} that passed within 50 km`, link: "See storms and rain",
    },
    people: {
      ask: "Who lives here?", title: (young: number) => `In 2020, ${young} of every 100 people were children`,
      groups: ["under 15", "aged 15 to 64", "65 and older"], note: "From the 2020 census", link: "Ask more about the 100",
    },
    photos: "Around Maddela", photosLink: "Places to see",
    photosCredit: "Photos by DPWH and the Municipality of Maddela, taken for public projects.",
    government: "Who runs the town",
    governmentLink: "See the Sangguniang Bayan",
    mayor: "Mayor",
    viceMayor: "Vice mayor",
    barangayLeaders: "Your barangay officials",
    barangayLeadersNote: (count: string) => `Search ${count} names`,
    updates: "What is new",
    updatesLink: "All news",
    weather: "Weather now",
  },
  fil: {
    title: "Hanapin ang kailangan mo sa Maddela",
    intro: "Mga serbisyo, opisyal, pondo at proyekto ng Maddela, Quirino, sa simpleng salita at larawan.",
    tryLabel: "Subukan",
    tries: [["Birth certificate", "/services/certificates"], ["Ang barangay ko", "/barangays"], ["Numero ng emergency at opisina", "/contact"]],
    map: {
      pick: "Piliin ang barangay mo", open: "Tingnan ang {name}", people: "tao", homes: "bahay", children: "sa bawat 10 ay bata", works: ["proyektong nakatala", "proyektong nakatala"], barangays: "barangay",
      town: "Pindutin ang mapa o piliin ang barangay mo.", kept: "Tatandaan ng device na ito ang barangay mo.", forget: "Kalimutan", above: "Ang {name} mula sa itaas",
      credit: <>Ang Maddela noong Nobyembre 17, 2026. <span lang="en">Contains modified Copernicus Sentinel data 2026.</span></>,
    },
    services: "Ano ang kailangan mong gawin?",
    servicesNote: "Hindi pa namin nakukumpirma ang bayad at papeles sa munisipyo. Magtanong muna sa opisina.",
    deck: { title: "Madalas itanong", previous: "Nakaraang larawan", next: "Susunod na larawan", list: "Pumili ng tanong" },
    money: {
      ask: "Saan galing ang pera ng bayan?", title: (share: number) => `Sa bawat ₱100 na kinita ng bayan noong 2025, ₱${share} ay galing sa labas`,
      groups: ["galing sa labas ng Maddela", "nalikom sa Maddela"], note: "Hindi kasama ang utang at ang perang natira mula 2024", link: "Tingnan ang pondo",
    },
    works: {
      ask: "Ano na ang naipatayo?", title: (total: number, roads: number) => `${roads} sa ${total} natapos na proyekto ay kalsada`,
      note: (mapped: number) => `Nasa mapa ang ${mapped} na may inilathalang lugar. Malaking asul na tuldok ang kalsada`,
      picture: (roads: number, others: number) => `Mapa ng Maddela na may ${roads} natapos na kalsada at ${others} iba pang natapos na proyektong may inilathalang lokasyon`, link: "Panoorin ang bawat taon",
    },
    rice: {
      ask: "Ilang kilong bigas ang ₱500?", title: (gap: number, now: string, before: string) => `Mas kaunti ng ${gap} kilo ang bigas na nabibili ng ₱500 noong ${now} kaysa noong ${before}`, unit: "kilo",
      note: "Karaniwang presyo ng regular na bigas sa Quirino", link: "Subukan ang itlog, manok, baboy",
    },
    storms: {
      ask: "Kailan dumarating ang bagyo?", title: "Karamihan ng bagyo ay mula Agosto hanggang Nobyembre", key: { storms: "Bawat ikot ay isang bagyo mula 1951", rain: "Mas mahabang asul, mas maraming ulan", now: "Ngayon" },
      note: (late: number, total: number) => `${late} sa ${total} na dumaan sa loob ng 50 km`, link: "Tingnan ang bagyo at ulan",
    },
    people: {
      ask: "Sino ang nakatira rito?", title: (young: number) => `Noong 2020, ${young} sa bawat 100 tao ay bata`,
      groups: ["wala pang 15", "edad 15 hanggang 64", "65 pataas"], note: "Mula sa 2020 census", link: "Magtanong pa tungkol sa 100",
    },
    photos: "Sa paligid ng Maddela", photosLink: "Mga pasyalan",
    photosCredit: "Mga larawan ng DPWH at ng Munisipyo ng Maddela, kuha para sa mga proyekto.",
    government: "Sino ang namumuno",
    governmentLink: "Tingnan ang konseho",
    mayor: "Alkalde",
    viceMayor: "Bise alkalde",
    barangayLeaders: "Mga opisyal ng barangay mo",
    barangayLeadersNote: (count: string) => `Hanapin sa ${count} pangalan`,
    updates: "Ano ang bago",
    updatesLink: "Lahat ng balita",
    weather: "Panahon ngayon",
  },
} as const;

export function HomeView({ data }: { data: HomeData }) {
  const { language } = useLanguage();
  const copy = homeCopy[language];
  const locale = language === "fil" ? "fil-PH" : "en-PH";
  const format = (value: number) => value.toLocaleString("en-PH");
  const formatDate = (value: string) =>
    new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric", timeZone: "Asia/Manila" })
      .format(new Date(`${value}T00:00:00+08:00`));
  const month = (value: string) => new Intl.DateTimeFormat(locale, { month: "short", year: "numeric" }).format(new Date(`${value}-15T00:00:00`));
  const months = Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat(locale, { month: "short" }).format(new Date(2026, index, 15)));
  const riceNow = 500 / data.rice.now, riceBefore = 500 / data.rice.before;
  const { money, works, rice, storms, people } = copy;
  const spoken = (labels: readonly string[], counts: number[]) => labels.map((label, index) => `${counts[index]} ${label}`).join("; ");

  // Zoom in to where the works are, so each dot can be told apart.
  const xs = data.works.points.map(({ at }) => at[0]), ys = data.works.points.map(({ at }) => at[1]);
  const roads = data.works.points.filter(({ road }) => road), others = data.works.points.filter(({ road }) => !road);
  const lights = [Math.min(...xs) - 16, Math.min(...ys) - 16, Math.max(...xs) - Math.min(...xs) + 32, Math.max(...ys) - Math.min(...ys) + 32].join(" ");

  const stories: Story[] = [
    {
      key: "money", ask: money.ask, title: money.title(data.outsideShare), note: money.note, link: money.link, href: "/budget", look: "river",
      scene: (
        <Crowd
          shape="coin"
          label={spoken(money.groups, [data.outsideShare, 100 - data.outsideShare])}
          groups={[
            { key: "out", label: money.groups[0], count: data.outsideShare, tone: "white" },
            { key: "in", label: money.groups[1], count: 100 - data.outsideShare, tone: "mint" },
          ]}
        />
      ),
    },
    {
      key: "works", ask: works.ask, title: works.title(data.works.total, data.works.roads), note: works.note(roads.length + others.length), link: works.link, href: "/projects", look: "ink",
      scene: (
        <svg className="lights-map" viewBox={lights} preserveAspectRatio="xMidYMid slice" role="img" aria-label={works.picture(roads.length, others.length)} focusable="false">
          <defs><clipPath id="lights-clip"><path d={data.map.outline} /></clipPath></defs>
          <image href="/assets/images/satellite/maddela.webp" width={data.map.width} height={data.map.height} clipPath="url(#lights-clip)" preserveAspectRatio="none" />
          <path d={data.map.outline} />
          {others.map(({ at }, index) => <circle key={index} cx={at[0]} cy={at[1]} r="1.8" />)}
          {roads.map(({ at }, index) => <circle key={index} className="is-road" cx={at[0]} cy={at[1]} r="3.4" />)}
        </svg>
      ),
    },
    {
      key: "rice", ask: rice.ask, title: rice.title(round(riceBefore - riceNow), month(data.riceMonths.now), month(data.riceMonths.before)), note: rice.note, link: rice.link, href: "/statistics#prices", look: "light",
      scene: (
        <div className="shelves">
          <Shelf amount={riceBefore} photo={data.rice.photo} unit={rice.unit} when={month(data.riceMonths.before)} />
          <Shelf amount={riceNow} photo={data.rice.photo} unit={rice.unit} when={month(data.riceMonths.now)} faded={riceBefore} />
        </div>
      ),
    },
    {
      key: "storms", ask: storms.ask, title: storms.title, note: storms.note(data.storms.late, data.storms.total), link: storms.link, href: "/statistics#storms", look: "ink",
      scene: <YearSky months={months} storms={data.storms.months} rain={data.storms.rain} label={spoken(months, data.storms.months)} copy={storms.key} />,
    },
    {
      key: "people", ask: people.ask, title: people.title(data.ages[0]), note: people.note, link: people.link, href: "/statistics", look: "forest",
      scene: (
        <Crowd
          label={spoken(people.groups, data.ages)}
          groups={[
            { key: "young", label: people.groups[0], count: data.ages[0], tone: "mint", shape: "child" },
            { key: "grown", label: people.groups[1], count: data.ages[1], tone: "white" },
            { key: "older", label: people.groups[2], count: data.ages[2], tone: "tint", shape: "elder" },
          ]}
        />
      ),
    },
  ];

  return (
    <div lang={language}>
      <section className="hero">
        <div className="container hero-grid">
          <div>
            <h1>{copy.title}</h1>
            <p className="hero-intro">{copy.intro}</p>
            <SiteSearch index={data.searchIndex} id="verified-search" />
            <p className="search-tries">
              <span>{copy.tryLabel}</span>
              {copy.tries.map(([label, href]) => <Link key={label} href={href}>{label}</Link>)}
            </p>
          </div>
          <SatelliteMap {...data.map} copy={copy.map} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>{copy.services}</h2>
              <p>{copy.servicesNote}</p>
            </div>
          </div>
          <div className="tiles">
            {services.map((service) => (
              <Link key={service.slug} href={`/services/${service.slug}`} className="tile">
                <i className={`bi ${service.icon}`} aria-hidden="true" />
                <h3>{service.title[language]}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <StoryDeck stories={stories} copy={copy.deck} />
          <RecordLinks records={data.records.map((record) => ({ ...record, label: record.label[language] }))} />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="section-head"><h2>{copy.photos}</h2><Link className="text-link" href="/visit">{copy.photosLink} <i className="bi bi-arrow-right" aria-hidden="true" /></Link></div>
          <div className="mosaic" lang="en">
            {data.photos.map((photo) => (
              <figure className="photo" key={photo.file}>
                <img src={photo.file} alt={photo.alt} loading="lazy" />
                <figcaption>{photo.caption}</figcaption>
              </figure>
            ))}
          </div>
          <p className="fine">{copy.photosCredit}</p>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container two">
          <div>
            <div className="section-head">
              <h2>{copy.government}</h2>
              <Link className="text-link" href="/government">{copy.governmentLink} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </div>
            <ul className="rows">
              {[[data.mayor, copy.mayor], [data.viceMayor, copy.viceMayor]].map(([name, role]) => name && (
                <li className="row who" key={role}><h3>{name}</h3><p>{role}</p></li>
              ))}
              <li className="row">
                <Link className="who" href="/government/barangay-officials">
                  <h3>{copy.barangayLeaders} <i className="bi bi-arrow-right" aria-hidden="true" /></h3>
                  <p>{copy.barangayLeadersNote(format(data.barangayOfficialCount))}</p>
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <div className="section-head">
              <h2>{copy.updates}</h2>
              <Link className="text-link" href="/news">{copy.updatesLink} <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </div>
            <ul className="rows" lang="en">
              {data.news.map((item) => (
                <li className="row" key={item.id}>
                  <a className="who" href={item.canonicalUrl} target="_blank" rel="noreferrer">
                    <h3>{item.title} <i className="bi bi-arrow-up-right" aria-hidden="true" /></h3>
                    <p><span lang={language}>{formatDate(item.publishedAt)}</span>, {item.publisher}</p>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>{copy.weather}</h2></div>
          <LiveWeather config={data.weather} />
        </div>
      </section>
    </div>
  );
}
