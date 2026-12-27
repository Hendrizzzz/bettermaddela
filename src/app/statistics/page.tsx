import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { Basket } from "@/components/viz/Basket";
import { Bars } from "@/components/viz/charts";
import { Hundred, type HundredQuestion } from "@/components/viz/Hundred";
import { PowerBill } from "@/components/viz/PowerBill";
import { LandMap, landParts } from "@/components/maps/LandMap";
import { StormPlayer } from "@/components/maps/StormPlayer";
import { Tally } from "@/components/viz/scenes";
import { YearSky } from "@/components/viz/YearSky";
import { getRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT } from "@/lib/atlas";
import { ageGroups, ageShares, foodMonths, goods, lateStorms, lifeRecords, monthYear, rainMonths, rateBefore, rateGap, rateNow, unitsOf } from "@/lib/life";
import { outOf } from "@/lib/share";
import { passingStorms, stormMap } from "@/lib/storms";

const satellite = getRecord("maddela-satellite-image-2026-11-17");
const landMap = getRecord("maddela-land-cover-maps-2021");
const food = getRecord<{ files: { name: string; shows: string; creator: string; license: string; licenseUrl: string; sourcePage: string }[] }>("food-photos-commons-2026-12");

export const metadata: Metadata = {
  title: "Statistics",
  description: "Maddela in pictures: 100 neighbors, what ₱500 buys, the light bill, storms, births and the land.",
};

const format = (value: number) => value.toLocaleString("en-PH");

const WATER: { label: string; test: RegExp; tone: "sky" | "coral" | "mint" | "white" | "tint" }[] = [
  { label: "use a deep well", test: /deep well/, tone: "sky" },
  { label: "buy it, refilled or bottled", test: /refilling|Bottled/, tone: "coral" },
  { label: "have a faucet, own or shared", test: /faucet/, tone: "white" },
  { label: "use a spring", test: /spring/, tone: "mint" },
  { label: "use a shallow or dug well, rain or river", test: /shallow|rotected well|Rain|Surface/, tone: "tint" },
];

const STORM_NAMES: Record<string, string> = {
  "2020-11": "Ulysses", "2024-10": "Kristine and Leon", "2024-11": "Nika, Ofel and Pepito", "2025-09": "Mirasol, Nando and Opong", "2025-10": "Paolo", "2025-11": "Uwan",
};

function hundredQuestions(): HundredQuestion[] {
  const poverty = lifeRecords.poverty.data;
  const poor = Math.round(poverty.latest.estimatePercent);
  const uwan = lifeRecords.storms.data.events.find((entry) => entry.month === "2025-11")!;
  const fled = Math.round((uwan.displacedPersons! / lifeRecords.population.data.population) * 100);
  const water = lifeRecords.water.data.census2020;
  const waterShares = outOf(WATER.map((entry) => unitsOf(water.sources, entry.test)));
  const walls = (year: "walls2015" | "walls2020") => {
    const { occupiedHousingUnits, materials } = lifeRecords.homes.data[year];
    const parts = [/^Concrete/, /^Half/, /^Wood/].map((test) => unitsOf(materials, test));
    return outOf([...parts, occupiedHousingUnits - parts.reduce((sum, value) => sum + value, 0)]);
  };
  const now = walls("walls2020");
  return [
    {
      key: "age", ask: "How old are we?", shape: "person",
      when: "2020",
      answer: `In 2020, ${ageShares[0]} were children`,
      note: "Everyone counted in the 2020 census.",
      groups: ageGroups(["under 15", "aged 15 to 64", "65 and older"]),
    },
    {
      key: "poor", ask: "How many are poor?", shape: "person",
      when: String(poverty.latest.year),
      answer: `In ${poverty.latest.year}, about ${poor} lived in poverty`,
      note: `A PSA estimate. The true number is probably between ${poverty.latest.lowerBoundPercent.toFixed(1)} and ${poverty.latest.upperBoundPercent.toFixed(1)}. It was ${poverty.series[0].estimatePercent.toFixed(1)} in ${poverty.series[0].year}.`,
      groups: [{ key: "poor", label: "live in poverty", count: poor, tone: "coral" }, { key: "rest", label: "do not", count: 100 - poor, tone: "white" }],
    },
    {
      key: "uwan", ask: "Who fled Uwan?", shape: "person",
      when: "2025",
      answer: `In November 2025, ${fled} had to leave home`,
      note: `Because of Super Typhoon Uwan. DSWD counted ${format(uwan.displacedPersons!)} people, set here against the 2024 census.`,
      groups: [{ key: "fled", label: "had to leave home", count: fled, tone: "coral" }, { key: "rest", label: "did not", count: 100 - fled, tone: "white" }],
    },
    {
      key: "water", ask: "Where is water from?", shape: "home",
      when: "2020",
      answer: `In 2020, ${waterShares[1]} of 100 homes bought their drinking water`,
      note: "Main source of drinking water, from the census.",
      groups: WATER.map((entry, index) => ({ key: entry.label, label: entry.label, count: waterShares[index], tone: entry.tone })),
    },
    {
      key: "walls", ask: "What are homes made of?", shape: "home",
      when: "2020",
      answer: `In 2020, ${now[0]} of 100 homes had concrete walls`,
      note: `Occupied homes, from the census. It was ${walls("walls2015")[0]} in 2015.`,
      groups: [
        { key: "concrete", label: "concrete", count: now[0], tone: "white" }, { key: "half", label: "half concrete, half wood", count: now[1], tone: "sky" },
        { key: "wood", label: "wood", count: now[2], tone: "coral" }, { key: "other", label: "other", count: now[3], tone: "mint" },
      ],
    },
  ];
}

export default function StatisticsPage() {
  const questions = hundredQuestions();
  const { months } = lifeRecords.climate.data;
  const { storms, tracks, vital, land } = lifeRecords;
  const cover = land.data.sharePct;
  const parts = landParts(cover);
  const births = vital.data.birthsByMothersResidence.at(-1)!, deaths = vital.data.deathsByResidence.at(-1)!, weddings = vital.data.marriagesByPlaceOfOccurrence.at(-1)!;
  const perWeek = (total: number, year: number) => Math.round(total / ((year % 4 ? 365 : 366) / 7));

  return (
    <>
      <PageHeader title="If Maddela were 100 people" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Statistics" }]} />

      <section className="section section--lead" id="people">
        <div className="container">
          <h2 className="sr-only">One hundred neighbors</h2>
          <div className="scene"><Hundred questions={questions} /></div>
          <details className="disclose disclose--inline fig-more">
            <summary>See every answer as a list</summary>
            <ul className="answers disclose-body">
              {questions.map((question) => (
                <li key={question.key}><strong>{question.ask}</strong> In {question.when}, out of 100: {question.groups.map((group) => `${group.count} ${group.label}`).join(", ")}.</li>
              ))}
            </ul>
          </details>
          <RecordMetaGroup records={[
            { label: "ages", record: lifeRecords.ages }, { label: "population", record: lifeRecords.population }, { label: "poverty", record: lifeRecords.poverty },
            { label: "storm reports", record: storms }, { label: "drinking water", record: lifeRecords.water }, { label: "homes", record: lifeRecords.homes },
          ]} />
        </div>
      </section>

      <section className="section section--wash" id="prices">
        <div className="container">
          <div className="section-head"><h2>What does ₱500 buy?</h2></div>
          <Basket goods={goods} money={500} when={{ now: monthYear(foodMonths.now), before: monthYear(foodMonths.before) }} />
          <p className="fig-note">Average prices in Quirino province. Regular milled rice, medium eggs, dressed chicken and pork kasim. Prices in Maddela&rsquo;s market can differ.</p>
          <p className="fine">
            Each picture is one kilo, or one egg. Photos from Wikimedia Commons, cropped:{" "}
            {food.data.files.map((file, index) => (
              <span key={file.name}>{index > 0 && ", "}<a href={file.sourcePage} target="_blank" rel="noopener noreferrer">{file.shows.split(/ on | at /)[0]}</a> by {file.creator} (<a href={file.licenseUrl} target="_blank" rel="noopener noreferrer">{file.license}</a>)</span>
            ))}.
          </p>
          <RecordMetaGroup records={[{ label: "food prices", record: lifeRecords.food }, { label: "food photos", record: food }]} />
        </div>
      </section>

      <section className="section" id="power">
        <div className="container lights">
          <div>
            <h2>How much higher is your light bill?</h2>
            <p className="fig-note">Quirelco&rsquo;s rate for homes was ₱{rateBefore.residentialTotal.toFixed(2)} a kilowatt-hour in {monthYear(rateBefore.month)} and ₱{rateNow.residentialTotal.toFixed(2)} in {monthYear(rateNow.month)}. {rateGap && `We found no rate for ${monthYear(rateGap)}. `}It moves every month, and a real bill can carry other charges.</p>
            <RecordMetaGroup records={[{ label: "electricity rate", record: lifeRecords.power }]} />
          </div>
          <PowerBill now={rateNow.residentialTotal} before={rateBefore.residentialTotal} nowLabel={monthYear(rateNow.month)} beforeLabel={monthYear(rateBefore.month)} />
        </div>
      </section>

      <section className="section section--tight" id="storms">
        <div className="container">
          <div className="scene">
            <div className="scene-head">
              <h2>Most storms come from August to November</h2>
              <p>{lateStorms} of the {tracks.data.countWithin50Km} storms that passed within 50 km came in those four months.</p>
            </div>
            <StormPlayer
              storms={passingStorms}
              land={stormMap.land}
              town={stormMap.town}
              townName="Maddela"
              highlight="2025308N09145"
              months={months.map((month, index) => ({ short: month, long: new Intl.DateTimeFormat("en-PH", { month: "long" }).format(new Date(2026, index, 15)) }))}
              label={`Map of Luzon with the paths of ${tracks.data.countWithin50Km} storms that passed within 50 km of Maddela since 1951. Nearly all come from the sea in the east.`}
            />
            <h3 className="scene-sub">July to October bring the most rain</h3>
            <YearSky
              months={months}
              rain={rainMonths}
              label={`Rain by month. ${months.map((month, index) => `${month}: ${Math.round(rainMonths[index])} millimeters`).join("; ")}.`}
              copy={{ rain: "Longer blue bars mean more rain. December is wet too, with few storms.", now: "Now" }}
            />
          </div>
          <details className="disclose disclose--inline fig-more">
            <summary>See monthly rainfall</summary>
            <ul className="rain-list disclose-body">
              {months.map((_, index) => <li key={index}><span>{new Intl.DateTimeFormat("en-PH", { month: "long" }).format(new Date(2026, index, 15))}</span><strong>{Math.round(rainMonths[index])} mm</strong></li>)}
            </ul>
          </details>
          <details className="disclose disclose--inline fig-more">
            <summary>See the families each storm drove from home</summary>
            <div className="disclose-body">
              <Bars
                label="Families displaced by storm"
                rows={[...storms.data.events].reverse().map((entry) => ({
                  key: entry.month,
                  label: `${STORM_NAMES[entry.month] ?? entry.event}, ${monthYear(entry.month)}`,
                  value: entry.displacedFamilies ?? entry.affectedFamilies ?? 0,
                  text: format(entry.displacedFamilies ?? entry.affectedFamilies ?? 0),
                  tone: entry.month === "2025-11" ? "coral" as const : "tint" as const,
                }))}
              />
              <p className="fig-note">From DSWD reports. Ulysses counts families affected, because its report gives no total for those who left. Other storms may be missing.</p>
            </div>
          </details>
          <p className="fig-note">We counted the storms ourselves from tracks published by NOAA. Here they all move at the same speed, and dates follow world time (UTC). Most storms since 2006 carry their PAGASA name, and older ones their international name. Rain is a computer model of the area from 1991 to 2020, not a rain gauge in town.</p>
          <RecordMetaGroup records={[{ label: "storm tracks", record: tracks }, { label: "rain", record: lifeRecords.climate }, { label: "storm reports", record: storms }]} />
        </div>
      </section>

      <section className="section section--wash" id="week">
        <div className="container">
          <div className="section-head">
            <h2>One ordinary week in {births.year}</h2>
            <Link className="text-link" href="/population">See how the town grew <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
          </div>
          <Tally
            label="In an average week"
            rows={[
              { count: perWeek(births.total, births.year), text: "babies were born", icon: "bi-balloon-fill", tone: "river" },
              { count: perWeek(weddings.total, weddings.year), text: "couples married", icon: "bi-heart-fill", tone: "coral" },
              { count: perWeek(deaths.total, deaths.year), text: "people died", icon: "bi-flower1", tone: "forest" },
            ]}
          />
          <p className="fig-note">Averages from {births.total} births and {deaths.total} deaths of residents in {births.year}, and {weddings.total} weddings held here in {weddings.year}.</p>
          <RecordMetaGroup records={[{ label: "births, deaths and weddings", record: vital }]} />
        </div>
      </section>

      <section className="section" id="land">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Trees cover {Math.round(cover["Tree cover"])}% of Maddela</h2>
              <p>Farms and homes follow the Cagayan River. The rest of the town is mostly forest and orchards.</p>
            </div>
          </div>
          <LandMap
            src="/assets/images/satellite/land.webp"
            frame={[0, 0, atlas.width, atlas.height]}
            view={[20, 20, atlas.width - 20, atlas.height - 20]}
            outline={atlas.outline}
            parts={parts}
            label={`Land cover in 2021: ${Object.entries(cover).map(([name, value]) => `${name}, ${value} percent`).join("; ")}`}
          />
          <p className="fine">Land in 2021, read from satellite images. © ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium. CC BY 4.0, recoloured.</p>
          <figure className="photo above">
            <div>
              <img src="/assets/images/satellite/town.webp" alt="Maddela town and the Cagayan River seen from space" width={1920} height={1080} loading="lazy" />
              <span style={{ left: "52.6%", top: "30.4%" }}>San Pedro Bridge</span>
              <span style={{ left: "76%", top: "8%" }}>Cagayan River</span>
            </div>
            <figcaption>The town on November 17, 2026. {SATELLITE_CREDIT}. Labels placed by BetterMaddela.</figcaption>
          </figure>
          <RecordMetaGroup records={[{ label: "land cover", record: land }, { label: "land map", record: landMap }, { label: "satellite image", record: satellite }]} />
        </div>
      </section>
    </>
  );
}
