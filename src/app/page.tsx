import { HomeView, type HomeData } from "@/components/home/HomeView";
import type { HomeMapCore } from "@/components/home/HomeMap";
import mapCore from "@/data/atlas/home-map.json";
import mapOutlines from "@/data/atlas/home-map-outlines.json";
import { getRecord } from "@/data/civic";
import { atlas } from "@/lib/atlas";
import { plainName } from "@/lib/names";
import { buildSearchIndex } from "@/lib/search-index";
import { allWorks } from "@/lib/works";

// COD-AB spells a few barangays differently ("Divisoria Sur (Bisangal)", "Santo Niño"); match on letters only.
const key = (name: string) => name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\(.*?\)/g, "").replace(/[^a-z0-9]/g, "");
const byKey = new Map(atlas.barangays.map((entry) => [key(entry.name), entry]));
const mapBarangays = (mapOutlines as unknown as { barangays: [string, string][] }).barangays.map(([name]) => {
  const entry = byKey.get(key(name));
  if (!entry) throw new Error(`Map outline ${name} has no reviewed barangay row`);
  return { name: entry.name, slug: entry.slug, population: entry.population };
});

/** Each record with the dates that decide whether its facts are due for a check. */
const withDates = (rows: { id: string; label: { en: string; fil: string } }[]) => rows.map((row) => {
  const { lastVerified, nextReviewOn } = getRecord(row.id);
  return { ...row, checked: lastVerified, reviewBy: nextReviewOn };
});
const percent = (part: number, whole: number) => Math.round((part / whole) * 100);

// Reads every reviewed record on the server and hands the client view only the fields it shows.
export default function HomePage() {
  const population = getRecord<{ population: number; referenceDate: string }>("population-2024-popcen");
  const barangayList = getRecord<{ barangayCount: number; populationReferenceDate: string }>("barangay-dataset-2026q2");
  const households = getRecord<{ householdsTotal: number; referenceDate: string }>("barangay-households-2024");
  const term = getRecord<{ leaders: { name: string; title: string }[] }>("maddela-officials-2025-term");
  const election = getRecord<{ electionDate: string }>("maddela-election-results-2025");
  const news = getRecord<{ items: { id: string; title: string; publisher: string; publishedAt: string; canonicalUrl: string }[] }>("maddela-news-feed");
  const money = getRecord<{
    nationalTaxAllotmentActual: number; localSourcesActual: number; extraordinaryReceiptsGrantsDonationsAidsTrustFundActual: number;
    totalCurrentOperatingIncomeActual: number; acquisitionOfLoansActualGeneralFund: number; cashBalanceBeginning: number;
    totalCurrentOperatingExpendituresActual: number; capitalInvestmentExpendituresActual: number; loanAmortizationPaymentActual: number;
    continuingAppropriationDeducted: number; cashBalanceEnd: number; reportingPeriod: string;
  }>("maddela-fdp-sre-cy2025");
  const points = getRecord<{ places: { id: string; lat: number; lng: number }[] }>("maddela-place-points");
  const hall = points.data.places.find((place) => place.id === "town-hall")!;
  const hotlines = getRecord<{ entries: { service: string; details: string }[] }>("national-emergency-hotlines-2026");
  const holders = (title: string) => term.data.leaders.filter((leader) => leader.title === title).map((leader) => plainName(leader.name));

  // Money available in 2025: cash at the start of the year, income, and loans received.
  const m = money.data;
  const available = m.cashBalanceBeginning + m.totalCurrentOperatingIncomeActual + m.acquisitionOfLoansActualGeneralFund;
  const share = (rows: [string, number][]) => rows.map(([id, amount]) => ({ id, amount, percent: percent(amount, available) }));
  const finished = allWorks.filter((work) => work.status === "Completed").length;
  const year = (date: string) => Number(date.slice(0, 4));

  const data: HomeData = {
    searchIndex: buildSearchIndex(),
    facts: {
      population: population.data.population,
      populationYear: year(population.data.referenceDate),
      barangays: barangayList.data.barangayCount,
      households: households.data.householdsTotal,
      householdsYear: year(households.data.referenceDate),
    },
    map: {
      core: mapCore as unknown as HomeMapCore,
      barangays: mapBarangays,
      hall: [hall.lat, hall.lng],
      populationYear: year(barangayList.data.populationReferenceDate),
    },
    mayor: holders("Municipal Mayor")[0] ?? null,
    viceMayor: holders("Municipal Vice Mayor")[0] ?? null,
    council: holders("Sangguniang Bayan Member"),
    electionDate: election.data.electionDate,
    news: [...news.data.items]
      .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt))
      .slice(0, 3)
      .map(({ id, title, publisher, publishedAt, canonicalUrl }) => ({ id, title, publisher, publishedAt, canonicalUrl })),
    budget: {
      year: Number(m.reportingPeriod.match(/\d{4}/)![0]),
      available,
      sources: share([
        ["allotment", m.nationalTaxAllotmentActual],
        ["loans", m.acquisitionOfLoansActualGeneralFund],
        ["carried", m.cashBalanceBeginning],
        ["local", m.localSourcesActual],
        ["grants", m.extraordinaryReceiptsGrantsDonationsAidsTrustFundActual],
      ]),
      uses: share([
        ["operations", m.totalCurrentOperatingExpendituresActual],
        ["capital", m.capitalInvestmentExpendituresActual],
        ["repayments", m.loanAmortizationPaymentActual],
        ["commitments", m.continuingAppropriationDeducted],
        ["unspent", m.cashBalanceEnd],
      ]),
    },
    finishedWorks: finished,
    hotlines: hotlines.data.entries.map(({ service, details }) => ({ red: /red cross/i.test(service), number: details })),
    records: {
      facts: withDates([
        { id: population.id, label: { en: "population", fil: "populasyon" } },
        { id: barangayList.id, label: { en: "barangays", fil: "mga barangay" } },
        { id: households.id, label: { en: "households", fil: "mga sambahayan" } },
        { id: "maddela-barangay-boundaries-codab-2026-08", label: { en: "map borders", fil: "mga hangganan sa mapa" } },
        { id: points.id, label: { en: "municipal hall point", fil: "punto ng munisipyo" } },
        { id: "maddela-satellite-image-2026-11-17", label: { en: "satellite pictures", fil: "mga larawan mula sa satellite" } },
      ]),
      officials: withDates([
        { id: term.id, label: { en: "elected officials", fil: "mga nahalal na opisyal" } },
        { id: election.id, label: { en: "2025 election", fil: "halalan 2025" } },
        { id: news.id, label: { en: "news", fil: "balita" } },
      ]),
      budget: withDates([{ id: money.id, label: { en: "2025 receipts and spending", fil: "kita at gastos 2025" } }]),
      hotlines: withDates([{ id: "national-emergency-hotlines-2026", label: { en: "hotlines", fil: "mga hotline" } }]),
    },
  };
  return <HomeView data={data} />;
}
