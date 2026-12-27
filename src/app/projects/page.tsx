import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { DataLinks } from "@/components/DataLinks";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { Bars } from "@/components/viz/charts";
import { Figure } from "@/components/viz/Figure";
import { Checklist, ManyOf } from "@/components/viz/scenes";
import { WorksMap } from "@/components/works/WorksMap";
import { records, type CivicRecord } from "@/data/civic";
import { atlas } from "@/lib/atlas";
import { places } from "@/lib/barangays";
import { photoByCode } from "@/lib/photos";
import { allWorks, dpwhRecord, KIND_LABEL, localWorks, municipalRecords, shortPeso, statusLine, type WorkKind } from "@/lib/works";

interface MediaData { file: string; alt: string; caption: string; projectCode?: string; sourcePage: string }

const photos = records.filter((record): record is CivicRecord<MediaData> =>
  record.type === "media-item" && Boolean((record.data as MediaData).projectCode));
const GALLERY = ["dpwh-photo-villa-hermosa-norte-dike-2026-04", "dpwh-photo-kimmalugong-road-1-2026-07", "subaybayan-photo-16704", "subaybayan-photo-3204", "subaybayan-photo-3236", "subaybayan-photo-3225"];

export const metadata: Metadata = {
  title: "Projects",
  description: "Roads, buildings, flood control and bridges in Maddela, on one map with their cost and status.",
};

// Contract titles are long program names. These are the same six works in a few words.
const SHORT: Record<string, string> = {
  "19B00043": "San Pedro Bridge",
  "24BK0101": "Dumabato Bridge, phase 2",
  "23BK0064": "Dumabato Bridge",
  "20BK0130": "Water system",
  "18BK0024": "Echague-Jones-Maddela road, wider",
  "23BK0065": "Maldanum Bridge, wider",
};
const shortTitle = (work: { code: string; title: string }) => SHORT[work.code] ?? work.title;

const KIND_ICON: Record<WorkKind, string> = { road: "bi-signpost-2-fill", building: "bi-building-fill", water: "bi-droplet-fill", bridge: "bi-bricks" };
// Some titles name no place. Add the barangay when the same record gives one.
const placed = (title: string, place: string | null) => (place && !title.toLowerCase().includes(place.toLowerCase()) ? `${title}, ${place}` : title);
const checkTitle = (title: string) => title.replace(/\bSto\./gi, "Santo").replace(/\bSta\./gi, "Santa").replace(/Hermoza/gi, "Hermosa").replace(/^Concreting of farm-to-market road,?/i, "Paved farm road,").replace(/^Opening of farm-to-market road/i, "New farm road").replace(/,\s*(\(|at\b)/, " $1").replace(/,$/, "").trim();
const CLASSROOMS = "LIME-25-02-57-04-000-2";

export default function ProjectsPage() {
  const kinds = (Object.keys(KIND_LABEL) as WorkKind[])
    .map((kind) => ({ kind, count: allWorks.filter((work) => work.kind === kind).length }))
    .sort((a, b) => b.count - a.count);
  const classrooms = allWorks.find((work) => work.code === CLASSROOMS)!;
  const roads = kinds.find((entry) => entry.kind === "road")!.count;
  const dearest = allWorks.filter((work) => work.amount).sort((a, b) => b.amount! - a.amount!).slice(0, 6);

  const latest = Math.max(...localWorks.map((work) => work.year));
  const thisYear = localWorks.filter((work) => work.year === latest);
  const fits = Math.floor(dearest[0].amount! / classrooms.amount!);
  const provincial = thisYear.filter((work) => work.office === "province").length;
  const checked = new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${municipalRecords[0].data.stageAsOf}T00:00:00+08:00`));
  const done = thisYear.filter((work) => work.status === "Completed").length;

  return (
    <>
      <PageHeader title="Watch Maddela get built" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]} />

      <section className="section section--lead">
        <div className="container">
          <h2 className="sr-only">Map of public works</h2>
          <WorksMap
            works={allWorks.map((work) => ({ ...work, statusLine: statusLine(work) }))}
            barangays={places.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))}
            outlines={atlas.barangays.map(({ slug, d }) => ({ slug, d }))}
            width={atlas.width}
            height={atlas.height}
            photos={photoByCode}
            start={photos.find((record) => record.id === GALLERY[0])!.data.projectCode!}
          />
          <RecordMetaGroup records={[
            ...municipalRecords.map((record, index) => ({ label: `local projects ${["2026", "2025", "2022 to 2024"][index]}`, record })),
            { label: "DPWH contracts", record: dpwhRecord },
          ]} />
          <DataLinks files={[{ id: "local-projects", label: "local projects" }, { id: "dpwh-contracts", label: "DPWH contracts" }]} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container figs">
          <Figure
            wide
            title={<>{shortTitle(dearest[0])} had the budget of <span className="text-coral">{fits} two-classroom buildings</span></>}
            note={`${shortPeso(dearest[0].amount!)} was the DPWH budget for the bridge in ${dearest[0].year}. ${shortPeso(classrooms.amount!)} was committed for the building in the photo in ${classrooms.year}. Prices were not the same in those years.`}
            moreLabel="See the six largest DPWH budgets"
            more={
              <Bars
                label="Largest DPWH budgets"
                rows={dearest.map((work, index) => ({ key: work.code, label: `${shortTitle(work)}, ${work.year}`, value: work.amount!, text: shortPeso(work.amount!), tone: index ? "tint" : "coral" }))}
              />
            }
          >
            <ManyOf count={fits} photo="/assets/images/works-two-classroom-building-small.jpg" label={`The same photo of the two-classroom building, repeated ${fits} times.`} />
          </Figure>
          <Figure
            wide
            title={`${done} of ${thisYear.length} local projects for ${latest} are finished`}
            note={`As local governments reported to DILG by ${checked}. ${provincial === 1 ? "One is" : `${provincial} are`} the province’s. Some projects may be missing.`}
          >
            <Checklist
              label={`Local projects for ${latest}`}
              items={[...thisYear].sort((a, b) => Number(b.status === "Completed") - Number(a.status === "Completed")).map((work) => ({ key: work.code, label: placed(checkTitle(work.title), work.barangayName), icon: KIND_ICON[work.kind], status: work.status, photo: photoByCode[work.code], url: work.url }))}
            />
          </Figure>
          <Figure
            wide
            title={<>{Math.round((roads / allWorks.length) * 10)} in 10 works are roads</>}
            note={`A full bar would be all ${allWorks.length} works we have records for.`}
          >
            <Bars
              label={`Public works by kind, out of ${allWorks.length}`}
              max={allWorks.length}
              rows={kinds.map(({ kind, count }) => ({ key: kind, label: KIND_LABEL[kind], icon: KIND_ICON[kind], value: count, text: String(count), tone: kind === "road" ? "river" : "tint" }))}
            />
          </Figure>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>What the money built</h2></div>
          <div className="gallery">
            {GALLERY.map((id) => {
              const { data } = photos.find((record) => record.id === id)!;
              const work = allWorks.find((entry) => entry.code === data.projectCode);
              if (work?.status !== "Completed") throw new Error(`${id} does not show a finished work`);
              return (
                <figure className="photo" key={id}>
                  <img src={data.file} alt={data.alt} loading="lazy" />
                  <figcaption>
                    <strong>{work.url ? <a href={work.url} target="_blank" rel="noopener noreferrer">{data.caption} <i className="bi bi-arrow-up-right" aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a> : data.caption}</strong>
                    <span>{[work.amount ? shortPeso(work.amount) : null, work.year].filter(Boolean).join(", ")}</span>
                  </figcaption>
                </figure>
              );
            })}
          </div>
          <p className="fine">Photos from DPWH and DILG project records, cropped to remove camera stamps.</p>
        </div>
      </section>
    </>
  );
}
