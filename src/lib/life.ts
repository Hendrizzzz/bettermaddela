import type { Good } from "@/components/viz/Basket";
import type { CrowdGroup } from "@/components/viz/Crowd";
import { getRecord } from "@/data/civic";
import { outOf } from "@/lib/share";

/** Figures about daily life, worked out once from the reviewed records and used by Home and Statistics. */
interface Category { category: string; households?: number; units?: number }
export const lifeRecords = {
  ages: getRecord<{ total: number; broadAges: { under15: number; age15to64: number; age65plus: number } }>("maddela-age-sex-2020"),
  population: getRecord<{ population: number }>("population-2024-popcen"),
  poverty: getRecord<{ latest: { year: number; estimatePercent: number; lowerBoundPercent: number; upperBoundPercent: number }; series: { year: number; estimatePercent: number }[] }>("maddela-poverty-estimates"),
  homes: getRecord<Record<"walls2015" | "walls2020", { occupiedHousingUnits: number; materials: Category[] }>>("maddela-housing-materials-2015-2020"),
  water: getRecord<{ census2020: { households: number; sources: Category[] } }>("maddela-drinking-water-2015-2020"),
  power: getRecord<{ series: { month: string; residentialTotal: number | null }[] }>("quirelco-residential-rate-2022-2026"),
  food: getRecord<{ monthly: ({ month: string } & Record<string, number>)[] }>("quirino-retail-food-prices-2018-2026"),
  land: getRecord<{ sharePct: Record<string, number> }>("maddela-land-cover-2021"),
  climate: getRecord<{ months: string[]; modelEstimate: { rainfallMm: number[] } }>("maddela-climate-context-1991-2020"),
  storms: getRecord<{ events: { event: string; month: string; displacedFamilies?: number; affectedFamilies?: number; displacedPersons?: number }[] }>("maddela-storm-impacts-2020-2025"),
  tracks: getRecord<{ countWithin50Km: number; storms: { date: string }[] }>("maddela-storm-tracks-within-50km"),
  vital: getRecord<{ birthsByMothersResidence: { year: number; total: number }[]; deathsByResidence: { year: number; total: number }[]; marriagesByPlaceOfOccurrence: { year: number; total: number }[] }>("maddela-vital-statistics-2023-2024"),
};

export const unitsOf = (rows: Category[], test: RegExp) =>
  rows.filter((row) => test.test(row.category)).reduce((sum, row) => sum + (row.units ?? row.households ?? 0), 0);

export const monthYear = (month: string) =>
  new Intl.DateTimeFormat("en-PH", { month: "short", year: "numeric" }).format(new Date(`${month}-15T00:00:00`));
const lastYear = (month: string) => `${Number(month.slice(0, 4)) - 1}${month.slice(4)}`;

const { under15, age15to64, age65plus } = lifeRecords.ages.data.broadAges;
export const ageShares = outOf([under15, age15to64, age65plus]);
export const ageGroups = (labels: [string, string, string]): CrowdGroup[] => [
  { key: "young", label: labels[0], count: ageShares[0], tone: "sky", shape: "child" },
  { key: "grown", label: labels[1], count: ageShares[1], tone: "white" },
  { key: "older", label: labels[2], count: ageShares[2], tone: "coral", shape: "elder" },
];

const foodNow = lifeRecords.food.data.monthly[lifeRecords.food.data.monthly.length - 1];
const foodBefore = lifeRecords.food.data.monthly.find((entry) => entry.month === lastYear(foodNow.month))!;
export const foodMonths = { now: foodNow.month, before: foodBefore.month };
export const goods: Good[] = ([
  ["regularMilledRiceKg", "Rice", "kilos", "rice"],
  ["mediumEggPiece", "Eggs", "eggs", "egg"],
  ["dressedChickenKg", "Chicken", "kilos", "chicken"],
  ["porkKasimKg", "Pork", "kilos", "pork"],
  ["tilapiaKg", "Tilapia", "kilos", "tilapia"],
] as const).map(([key, label, unit, photo]) => ({ key, label, unit, photo: `/assets/images/food/${photo}.webp`, now: foodNow[key], before: foodBefore[key] }));

export const rates = lifeRecords.power.data.series.flatMap(({ month, residentialTotal }) => (residentialTotal === null ? [] : [{ month, residentialTotal }]));
export const rateNow = rates[rates.length - 1];
/** The newest rate that is at least a year old. A month without a published sheet is skipped. */
export const rateBefore = rates.findLast((entry) => entry.month <= lastYear(rateNow.month))!;
export const rateGap = rateBefore.month === lastYear(rateNow.month) ? null : lastYear(rateNow.month);

export const stormMonths = lifeRecords.climate.data.months.map((_, index) =>
  lifeRecords.tracks.data.storms.filter((storm) => Number(storm.date.slice(5, 7)) === index + 1).length);
export const rainMonths = lifeRecords.climate.data.modelEstimate.rainfallMm;
export const lateStorms = stormMonths.slice(7, 11).reduce((sum, value) => sum + value, 0);
