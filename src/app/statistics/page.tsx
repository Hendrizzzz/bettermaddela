import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { RecordMeta, RecordMetaGroup } from "@/components/RecordMeta";
import { Basket } from "@/components/viz/Basket";
import { Bars } from "@/components/viz/charts";
import { AgeSex, HBars, LineChart, RangeBars, SectionHead } from "@/components/viz/money";
import { PowerBill } from "@/components/viz/PowerBill";
import { LandMap, landParts } from "@/components/maps/LandMap";
import { StormPlayer } from "@/components/maps/StormPlayer";
import { YearSky } from "@/components/viz/YearSky";
import { getRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT } from "@/lib/atlas";
import { foodMonths, goods, lateStorms, lifeRecords, monthYear, rainMonths, rateBefore, rateGap, rateNow, unitsOf } from "@/lib/life";
import { outOf } from "@/lib/share";
import { passingStorms, stormMap } from "@/lib/storms";

const satellite = getRecord("maddela-satellite-image-2026-11-17");
const history = getRecord<{ series: { referenceDate: string; population: number }[] }>("population-history-2000-2024");
const households = getRecord<{ householdPopulation: number; numberOfHouseholds: number; referenceDate: string }>("maddela-households-2024");
const ageSex = getRecord<{ referenceDate: string; ageGroups: { ageGroup: string; male: number; female: number }[] }>("maddela-age-sex-2020");
const landMap = getRecord("maddela-land-cover-maps-2021");
const food = getRecord<{ files: { name: string; shows: string; creator: string; license: string; licenseUrl: string; sourcePage: string }[] }>("food-photos-commons-2026-12");

export const metadata: Metadata = {
  title: "Statistics",
  description: "Maddela in numbers: population, age, poverty, homes, prices, storms, births and the land, from national statistics.",
};

const format = (value: number) => value.toLocaleString("en-PH");

const WATER: { label: string; test: RegExp }[] = [
  { label: "Deep well", test: /deep well/ },
  { label: "Bought, refilled or bottled", test: /refilling|Bottled/ },
  { label: "Faucet, own or shared", test: /faucet/ },
  { label: "Spring", test: /spring/ },
  { label: "Shallow or dug well, rain or river", test: /shallow|rotected well|Rain|Surface/ },
];
const WALLS: { label: string; test: RegExp | null }[] = [
  { label: "Concrete", test: /^Concrete/ },
  { label: "Half concrete, half wood", test: /^Half/ },
  { label: "Wood", test: /^Wood/ },
  { label: "Other materials", test: null },
];

const STORM_NAMES: Record<string, string> = {
  "2020-11": "Ulysses", "2024-10": "Kristine and Leon", "2024-11": "Nika, Ofel and Pepito", "2025-09": "Mirasol, Nando and Opong", "2025-10": "Paolo", "2025-11": "Uwan",
};

export default function StatisticsPage() {
  const { months } = lifeRecords.climate.data;
  const { storms, tracks, vital, land, poverty } = lifeRecords;
  const cover = land.data.sharePct;
  const parts = landParts(cover);
  const births = vital.data.birthsByMothersResidence.at(-1)!, deaths = vital.data.deathsByResidence.at(-1)!, weddings = vital.data.marriagesByPlaceOfOccurrence.at(-1)!;
  const perWeek = (total: number, year: number) => Math.round(total / ((year % 4 ? 365 : 366) / 7));

  const series = history.data.series;
  const latest = series[series.length - 1];
  const census = (date: string) => date.slice(0, 4);
  const perHome = households.data.householdPopulation / households.data.numberOfHouseholds;
  const pov = poverty.data;

  const water = lifeRecords.water.data.census2020;
  const waterShares = outOf(WATER.map((entry) => unitsOf(water.sources, entry.test)));
  const { occupiedHousingUnits, materials } = lifeRecords.homes.data.walls2020;
  const wallCounts = WALLS.slice(0, 3).map((entry) => unitsOf(materials, entry.test!));
  const wallShares = outOf([...wallCounts, occupiedHousingUnits - wallCounts.reduce((sum, value) => sum + value, 0)]);
  const before = lifeRecords.homes.data.walls2015;
  const concrete2015 = outOf([unitsOf(before.materials, /^Concrete/), before.occupiedHousingUnits - unitsOf(before.materials, /^Concrete/)])[0];

  return (
    <>
      <PageHeader
        title="Statistics"
        description="Population, homes, prices, storms and land in Maddela, from national statistics."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Statistics" }]}
        kpis={[
          { value: <span data-count={latest.population}>{latest.population.toLocaleString("en-PH")}</span>, label: `People, ${census(latest.referenceDate)} census` },
          { value: <span data-count={households.data.numberOfHouseholds}>{households.data.numberOfHouseholds.toLocaleString("en-PH")}</span>, label: `Households, ${census(households.data.referenceDate)} census` },
          { value: perHome.toFixed(1), label: `People per household, ${census(households.data.referenceDate)}` },
          { value: `${pov.latest.estimatePercent.toFixed(1)}%`, label: `Poverty incidence, ${pov.latest.year} estimate` },
        ]}
      />

      <section className="mn-band" data-r="" id="people">
        <div className="container">
          <SectionHead
            title="Population by census"
            sub="Philippine Statistics Authority. Each number is the count on one census day."
            more={<Link className="text-link" href="/population">Population details <i className="bi bi-arrow-right" aria-hidden="true" /></Link>}
          />
          <div className="mn-panel">
            <LineChart
              yMax={Math.ceil((latest.population * 1.15) / 1000) * 1000}
              label={`Population by census: ${series.map((entry) => `${census(entry.referenceDate)}, ${entry.population.toLocaleString("en-PH")}`).join("; ")}`}
              points={series.map((entry) => ({ x: Number(entry.referenceDate.slice(0, 4)) + (Number(entry.referenceDate.slice(5, 7)) - 1) / 12, y: entry.population, tick: census(entry.referenceDate), text: entry.population.toLocaleString("en-PH") }))}
            />
          </div>
          <RecordMetaGroup records={[{ label: "population", record: history }, { label: "households", record: households }]} />
        </div>
      </section>

      <section className="mn-band section--wash">
        <div className="container mn-grid2">
          <div className="mn-panel" data-r="">
            <h2>Age and sex, {census(ageSex.data.referenceDate)}</h2>
            <AgeSex
              rows={ageSex.data.ageGroups.map((entry) => ({ age: entry.ageGroup.replace("-", " to ").replace("+", " and over"), male: entry.male, female: entry.female }))}
              label={`People by age and sex in the ${census(ageSex.data.referenceDate)} census: ${ageSex.data.ageGroups.map((entry) => `${entry.ageGroup}, ${entry.male} male and ${entry.female} female`).join("; ")}`}
            />
            <RecordMeta record={ageSex} />
          </div>
          <div className="mn-panel" data-r="">
            <h2>Poverty incidence</h2>
            <p className="mn-sub">Share of people below the poverty line. Small-area estimates, with the {(pov.latest as { confidenceLevelPercent?: number }).confidenceLevelPercent} percent range for {pov.latest.year}.</p>
            <RangeBars
              max={12}
              bars={pov.series.map((entry) => ({ tick: String(entry.year), value: entry.estimatePercent, text: `${entry.estimatePercent.toFixed(1)}%`, range: entry.year === pov.latest.year ? [pov.latest.lowerBoundPercent, pov.latest.upperBoundPercent] as [number, number] : undefined }))}
              label={`Poverty incidence: ${pov.series.map((entry) => `${entry.year}, ${entry.estimatePercent.toFixed(1)}%`).join("; ")}; for ${pov.latest.year} likely between ${pov.latest.lowerBoundPercent.toFixed(1)}% and ${pov.latest.upperBoundPercent.toFixed(1)}%`}
            />
            <p className="fine">Estimates from a model, not a count. The change between years may be too small to be sure of.</p>
            <RecordMeta record={poverty} />
          </div>
        </div>
      </section>

      <section className="mn-band" data-r="" id="homes">
        <div className="container">
          <SectionHead title="Homes, 2020 census" sub="Out of every 100 homes. Main source of drinking water, and what the outer walls of occupied homes are made of." />
          <div className="mn-grid2">
            <div className="mn-panel">
              <h3>Drinking water</h3>
              <HBars label="Main source of drinking water, out of 100 homes, 2020" rows={WATER.map((entry, index) => ({ key: entry.label, label: entry.label, value: waterShares[index], text: String(waterShares[index]) }))} />
              <RecordMeta record={lifeRecords.water} />
            </div>
            <div className="mn-panel">
              <h3>Outer walls</h3>
              <HBars label="Outer walls of occupied homes, out of 100, 2020" rows={WALLS.map((entry, index) => ({ key: entry.label, label: entry.label, value: wallShares[index], text: String(wallShares[index]) }))} />
              <p className="fine">Concrete walls: {wallShares[0]} in 100 homes in 2020, {concrete2015} in 2015.</p>
              <RecordMeta record={lifeRecords.homes} />
            </div>
          </div>
        </div>
      </section>

      <section className="mn-band section--wash" id="storms">
        <div className="container">
          <SectionHead title="Storms and rain" sub={`Most storms come from August to November: ${lateStorms} of the ${tracks.data.countWithin50Km} storms that passed within 50 km since 1951 came in those four months.`} />
          <div className="scene">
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
              copy={{ rain: "Longer bars mean more rain. December is wet too, with few storms.", now: "Now" }}
            />
          </div>
          <details className="disclose disclose--inline mn-more">
            <summary>See monthly rainfall</summary>
            <ul className="rain-list disclose-body">
              {months.map((_, index) => <li key={index}><span>{new Intl.DateTimeFormat("en-PH", { month: "long" }).format(new Date(2026, index, 15))}</span><strong>{Math.round(rainMonths[index])} mm</strong></li>)}
            </ul>
          </details>
          <details className="disclose disclose--inline mn-more">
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
              <p className="fine">From DSWD reports. Ulysses counts families affected, because its report gives no total for those who left. Other storms may be missing.</p>
            </div>
          </details>
          <p className="fine mn-after">We counted the storms ourselves from tracks published by NOAA. Here they all move at the same speed, and dates follow world time (UTC). Most storms since 2006 carry their PAGASA name, and older ones their international name. Rain is a computer model of the area from 1991 to 2020, not a rain gauge in town.</p>
          <RecordMetaGroup records={[{ label: "storm tracks", record: tracks }, { label: "rain", record: lifeRecords.climate }, { label: "storm reports", record: storms }]} />
        </div>
      </section>

      <section className="mn-band" data-r="" id="prices">
        <div className="container">
          <SectionHead title="What ₱500 buys" sub="Average prices in Quirino province. Regular milled rice, medium eggs, dressed chicken and pork kasim. Prices in Maddela’s market can differ." />
          <div className="mn-panel">
            <Basket goods={goods} money={500} when={{ now: monthYear(foodMonths.now), before: monthYear(foodMonths.before) }} />
          </div>
          <p className="fine mn-after">
            Each picture is one kilo, or one egg. Photos from Wikimedia Commons, cropped:{" "}
            {food.data.files.map((file, index) => (
              <span key={file.name}>{index > 0 && ", "}<a href={file.sourcePage} target="_blank" rel="noopener noreferrer">{file.shows.split(/ on | at /)[0]}</a> by {file.creator} (<a href={file.licenseUrl} target="_blank" rel="noopener noreferrer">{file.license}</a>)</span>
            ))}.
          </p>
          <RecordMetaGroup records={[{ label: "food prices", record: lifeRecords.food }, { label: "food photos", record: food }]} />
        </div>
      </section>

      <section className="mn-band section--wash" data-r="" id="power">
        <div className="container mn-grid2">
          <div>
            <SectionHead title="Electricity rate for homes" />
            <p>Quirelco’s rate for homes was ₱{rateBefore.residentialTotal.toFixed(2)} a kilowatt-hour in {monthYear(rateBefore.month)} and ₱{rateNow.residentialTotal.toFixed(2)} in {monthYear(rateNow.month)}. {rateGap && `We found no rate for ${monthYear(rateGap)}. `}It moves every month, and a real bill can carry other charges.</p>
            <RecordMetaGroup records={[{ label: "electricity rate", record: lifeRecords.power }]} />
          </div>
          <PowerBill now={rateNow.residentialTotal} before={rateBefore.residentialTotal} nowLabel={monthYear(rateNow.month)} beforeLabel={monthYear(rateBefore.month)} />
        </div>
      </section>

      <section className="mn-band" data-r="" id="week">
        <div className="container">
          <SectionHead title={`Births, deaths and marriages, ${births.year}`} sub="Civil registry counts, and what they come to in an average week." />
          <div className="mn-figs">
            {[
              { total: births.total, year: births.year, what: "babies born to mothers living in Maddela" },
              { total: weddings.total, year: weddings.year, what: "marriages held in Maddela" },
              { total: deaths.total, year: deaths.year, what: "deaths of Maddela residents" },
            ].map((row, index) => (
              <div key={row.what} className="rise" style={{ "--i": index } as React.CSSProperties}>
                <b data-count={row.total}>{row.total.toLocaleString("en-PH")}</b>
                <span>{row.what} in {row.year}, about {perWeek(row.total, row.year)} a week</span>
              </div>
            ))}
          </div>
          <RecordMetaGroup records={[{ label: "births, deaths and marriages", record: vital }]} />
        </div>
      </section>

      <section className="mn-band section--wash" id="land">
        <div className="container">
          <SectionHead title={`Trees cover ${Math.round(cover["Tree cover"])}% of Maddela`} sub="Land cover in 2021, read from satellite images. Farms and homes follow the Cagayan River; the rest of the town is mostly forest and orchards." />
          <LandMap
            src="/assets/images/satellite/land.webp"
            frame={[0, 0, atlas.width, atlas.height]}
            view={[20, 20, atlas.width - 20, atlas.height - 20]}
            outline={atlas.outline}
            parts={parts}
            label={`Land cover in 2021: ${Object.entries(cover).map(([name, value]) => `${name}, ${value} percent`).join("; ")}`}
          />
          <p className="fine mn-after">© ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium. CC BY 4.0, recoloured.</p>
          <figure className="photo above mn-after">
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

      <NextSteps items={[
        { href: "/barangays", title: "People in each barangay", text: `Each of the ${atlas.barangays.length} barangays has its own page` },
        { href: "/budget", title: "Budget and finances", text: "Where the money came from and where it went" },
        { href: "/sources#download", title: "Download the numbers", text: "Every data table we publish, as CSV or JSON" },
      ]} />
    </>
  );
}
