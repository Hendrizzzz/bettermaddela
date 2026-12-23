import { HomeView } from "@/components/home/HomeView";
import type { WeatherConfigData } from "@/components/LiveWeather";
import { reviewDates } from "@/components/RecordMeta";
import { getRecord } from "@/data/civic";
import { atlas } from "@/lib/atlas";
import { mapBarangays } from "@/lib/barangays";
import { ageShares, foodMonths, goods, lateStorms, lifeRecords, rainMonths, stormMonths } from "@/lib/life";
import { photo } from "@/lib/photos";
import { buildSearchIndex } from "@/lib/search-index";
import { allWorks, dpwhRecord, municipalRecords } from "@/lib/works";

const PHOTOS = [
  "dpwh-photo-villa-hermosa-sur-road-fields-2026-08",
  "dpwh-photo-villa-hermosa-norte-dike-2026-04",
  "subaybayan-photo-3232",
  "dpwh-photo-diduyon-corn-drying-2025-11",
];

const finished = allWorks.filter((work) => work.status === "Completed");

// Reads every reviewed record on the server and hands the client view only
// the fields it shows.
export default function HomePage() {
  const income = getRecord<{ localSourcesActual: number; externalSourcesActual: number; totalCurrentOperatingIncomeActual: number }>("maddela-fdp-sre-cy2025");
  const term = getRecord<{ leaders: { name: string; title: string }[] }>("maddela-officials-2025-term");
  const barangayOfficials = getRecord<{ officials: { barangay: string; name: string }[] }>("maddela-barangay-officials-2026-dilg-bops");
  const news = getRecord<{ items: { id: string; title: string; publisher: string; publishedAt: string; canonicalUrl: string }[] }>("maddela-news-feed");
  const holder = (title: string) => term.data.leaders.find((leader) => leader.title === title)?.name ?? null;

  return (
    <HomeView
      data={{
        searchIndex: buildSearchIndex(),
        map: {
          width: atlas.width,
          height: atlas.height,
          outline: atlas.outline,
          barangays: mapBarangays,
        },
        ages: ageShares as [number, number, number],
        rice: goods[0],
        riceMonths: foodMonths,
        storms: { months: stormMonths, rain: rainMonths, late: lateStorms, total: lifeRecords.tracks.data.countWithin50Km },
        outsideShare: Math.round((income.data.externalSourcesActual / income.data.totalCurrentOperatingIncomeActual) * 100),
        works: {
          total: finished.length,
          roads: finished.filter((work) => work.kind === "road").length,
          points: finished.flatMap(({ point, kind }) => (point ? [{ at: point, road: kind === "road" }] : [])),
        },
        photos: PHOTOS.map(photo),
        mayor: holder("Municipal Mayor"),
        viceMayor: holder("Municipal Vice Mayor"),
        barangayOfficialCount: new Set(barangayOfficials.data.officials.map(({ barangay, name }) => `${barangay} ${name}`)).size,
        news: [...news.data.items]
          .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
          .slice(0, 3)
          .map(({ id, title, publisher, publishedAt, canonicalUrl }) => ({ id, title, publisher, publishedAt, canonicalUrl })),
        weather: getRecord<WeatherConfigData>("maddela-weather-config").data,
        records: [
          { id: "maddela-fdp-sre-cy2025", label: { en: "2025 income", fil: "kita noong 2025" } },
          { id: dpwhRecord.id, label: { en: "DPWH works", fil: "mga proyekto ng DPWH" } },
          ...municipalRecords.map(({ id }, index) => {
            const years = ["2026", "2025", "2022 to 2024"][index];
            return { id, label: { en: `local projects ${years}`, fil: `mga lokal na proyekto ${years.replace("to", "hanggang")}` } };
          }),
          { id: "quirino-retail-food-prices-2018-2026", label: { en: "food prices", fil: "presyo ng pagkain" } },
          { id: "maddela-storm-tracks-within-50km", label: { en: "storm tracks", fil: "daan ng mga bagyo" } },
          { id: "maddela-climate-context-1991-2020", label: { en: "rain", fil: "ulan" } },
          { id: "maddela-age-sex-2020", label: { en: "ages", fil: "edad" } },
          { id: "maddela-satellite-image-2026-11-17", label: { en: "satellite image", fil: "larawan mula sa satellite" } },
        ].map((entry) => ({ ...entry, ...reviewDates(getRecord(entry.id)) })),
      }}
    />
  );
}
