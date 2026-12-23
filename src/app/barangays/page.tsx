import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { SatelliteMap } from "@/components/SatelliteMap";
import { BarangayQuestions, type PlaceQuestion } from "@/components/maps/BarangayQuestions";
import { Bars } from "@/components/viz/charts";
import { getRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT } from "@/lib/atlas";
import { ageRecord, historyRecord, householdRecord, mapBarangays, places, type Place } from "@/lib/barangays";
import { dpwhRecord, municipalRecords } from "@/lib/works";

const barangayRecord = getRecord<{ barangayCount: number }>("barangay-dataset-2026q2");
const boundariesRecord = getRecord<{ attribution: string }>("maddela-barangay-boundaries-codab-2026-08");
const satelliteRecord = getRecord("maddela-satellite-image-2026-11-17");

const format = (value: number) => value.toLocaleString("en-PH");
const ranked = [...atlas.barangays].sort((a, b) => b.population - a.population);
const total = ranked.reduce((sum, entry) => sum + entry.population, 0);
const row = (entry: (typeof ranked)[number], index: number) => ({
  key: entry.slug,
  label: entry.name,
  value: entry.population,
  text: format(entry.population),
  href: `/government/barangays/${entry.slug}`,
  tone: index < 10 ? "river" as const : "tint" as const,
});

function ask(key: string, question: string, of: (place: Place) => number, show: (value: number) => string, top: number, words: (values: PlaceQuestion["values"], names: string[]) => { answer: string; note: string }): PlaceQuestion {
  const values = places.map((place) => ({ slug: place.slug, value: of(place), text: show(of(place)) })).sort((a, b) => b.value - a.value);
  const names = values.map(({ slug }) => places.find((place) => place.slug === slug)!.name);
  return { key, ask: question, values, top, ...words(values, names) };
}
const sum = (values: { value: number }[]) => values.reduce((all, { value }) => all + value, 0);

const questions: PlaceQuestion[] = [
  ask("people", "Where do most people live?", (place) => place.population, format, 10, (values) => {
    const share = Math.round((sum(values.slice(0, 10)) / total) * 100);
    return { answer: share === 50 ? "Half of Maddela lives in these ten" : `${share} of every 100 people live in these ten`, note: `${format(sum(values.slice(0, 10)))} of ${format(total)} people in the 2024 census. A bigger circle means more people.` };
  }),
  ask("growth", "Where did it grow fastest?", (place) => place.growth, (value) => `${value > 0 ? "+" : ""}${Math.round(value)}%`, 2, (values, names) => ({
    answer: `${names[0]} and ${names[1]} grew fastest from 2015 to 2024`, note: `Change in people between the two censuses. A bigger circle means faster growth. ${values.filter(({ value }) => value < 0).length} barangays lost people and show as a dot.`,
  })),
  ask("children", "Where are the children?", (place) => place.under15, format, 3, (values, names) => ({
    answer: `${names[0]} had the most children in 2020`, note: `${values[0].text} people under 15 in the census, of ${format(sum(values))} in the whole town.`,
  })),
  ask("works", "Where are the public works?", (place) => place.works, String, 3, (values, names) => ({
    answer: `${names[0]} has the most public works on record`, note: `${values[0].text} works by the town and DPWH. Works with no barangay in the records are not counted.`,
  })),
];

export const metadata: Metadata = {
  title: "Barangays",
  description: `The ${barangayRecord.data.barangayCount} barangays of Maddela on a satellite map, with how many people live in each.`,
};

export default function BarangaysPage() {
  return (
    <>
      <PageHeader title="Find your barangay" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Barangays" }]} />

      <section className="section section--lead">
        <div className="container container--map">
          <SatelliteMap
            barangays={mapBarangays}
            outline={atlas.outline}
            width={atlas.width}
            height={atlas.height}
            copy={{
              pick: "Pick your barangay", open: "See {name}", above: "{name} seen from above", people: "people", homes: "homes", children: "of every 10 are children", works: ["public work on record", "public works on record"], barangays: "barangays", town: "Tap the map or pick your barangay.", kept: "This device will remember your barangay.", forget: "Forget it",
              credit: `${boundariesRecord.data.attribution}, simplified. ${SATELLITE_CREDIT}, taken November 17, 2026.`,
            }}
          />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <h2 className="sr-only">Compare the barangays</h2>
          <div className="scene">
            <BarangayQuestions
              questions={questions}
              places={places.map(({ slug, name, d, center }) => ({ slug, name, d, center }))}
              outline={atlas.outline}
              width={atlas.width}
              height={atlas.height}
            />
          </div>
          <RecordMetaGroup records={[
            { label: "ages in 2020", record: ageRecord },
            ...municipalRecords.map((record, index) => ({ label: `local projects ${["2026", "2025", "2022 to 2024"][index]}`, record })),
            { label: "DPWH contracts", record: dpwhRecord },
          ]} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>All {ranked.length}, largest first</h2></div>
          <div className="cols-two">
            <Bars label="Barangays by population, 1 to 16" max={ranked[0].population} rows={ranked.slice(0, 16).map(row)} />
            <Bars label="Barangays by population, 17 to 32" max={ranked[0].population} rows={ranked.slice(16).map((entry, index) => row(entry, index + 16))} />
          </div>
          <RecordMetaGroup records={[
            { label: "population", record: barangayRecord },
            { label: "past population", record: historyRecord },
            { label: "homes", record: householdRecord },
            { label: "boundaries", record: boundariesRecord },
            { label: "satellite image", record: satelliteRecord },
          ]} />
        </div>
      </section>
    </>
  );
}
