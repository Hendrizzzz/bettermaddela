import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { DataLinks } from "@/components/DataLinks";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { Columns, SectionHead, type Fill } from "@/components/viz/money";
import { KINDS } from "@/components/works/kinds";
import { WorksMap } from "@/components/works/WorksMap";
import { records, type CivicRecord } from "@/data/civic";
import { atlas, SATELLITE_CREDIT } from "@/lib/atlas";
import { places } from "@/lib/barangays";
import { photoByCode } from "@/lib/photos";
import { allWorks, dpwhRecord, municipalRecords, shortPeso, statusLine, type WorkKind } from "@/lib/works";

interface MediaData { file: string; alt: string; caption: string; projectCode?: string; capturedAt?: string; sourcePage: string }

const photos = records.filter((record): record is CivicRecord<MediaData> => record.type === "media-item");

/**
 * Completion photos published by DPWH, each tied to a finished work. Most records carry the work's code;
 * the Governor's Rapids photo names its contract only in the caption, so the code and a short title are given here.
 */
const COMPLETED: { id: string; code?: string; title?: string }[] = [
  { id: "dpwh-photo-governors-rapids-2026-03", code: "25BK0001", title: "Access road to Governor’s Rapids" },
  { id: "dpwh-photo-villa-hermosa-norte-dike-2026-04" },
  { id: "dpwh-photo-kimmalugong-road-1-2026-07", title: "Road to Kimmalugong Falls" },
];

/** Same colours as the map: rust roads, green buildings, light green water, dark bridges. */
const FILL: Record<WorkKind, Fill> = { road: "coral", building: "river", water: "sky", bridge: "ink" };

const monthYear = (date: string) => new Intl.DateTimeFormat("en-PH", { month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${date}T00:00:00+08:00`));

export const metadata: Metadata = {
  title: "Projects",
  description: "Roads, buildings, water works and bridges in Maddela, on one map with their cost and status.",
};

export default function ProjectsPage() {
  const count = (kind: WorkKind) => allWorks.filter((work) => work.kind === kind).length;
  const years = [...new Set(allWorks.map((work) => work.year))].sort((a, b) => a - b);
  const first = years[0], last = years[years.length - 1];
  const located = allWorks.filter((work) => work.point).length;

  const gallery = COMPLETED.map(({ id, code, title }) => {
    const record = photos.find((entry) => entry.id === id);
    if (!record) throw new Error(`No reviewed photo ${id}`);
    const work = allWorks.find((entry) => entry.code === (code ?? record.data.projectCode));
    if (work?.status !== "Completed") throw new Error(`${id} does not show a finished work`);
    const name = title ?? record.data.caption;
    const where = work.barangayName && !name.includes(work.barangayName) ? `, ${work.barangayName}` : "";
    return { id, work, file: record.data.file, alt: record.data.alt, caption: `${name}${where}`, taken: record.data.capturedAt ? monthYear(record.data.capturedAt) : null };
  });

  return (
    <>
      <PageHeader
        title="Infrastructure projects"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        kpis={[
          { value: <span data-count={allWorks.length}>{allWorks.length}</span>, label: `Public works on record, ${first} to ${last}` },
          { value: <span data-count={count("road")}>{count("road")}</span>, label: "Roads" },
          { value: <span data-count={count("building")}>{count("building")}</span>, label: "Buildings" },
          { value: <span data-count={count("water") + count("bridge")}>{count("water") + count("bridge")}</span>, label: "Water works and bridges" },
        ]}
      />

      <section className="mn-band" data-r="">
        <div className="container">
          <SectionHead title="Every mapped project, year by year" sub={`${located} of ${allWorks.length} works have a published location.`} />
          <WorksMap
            works={allWorks.map((work) => ({ ...work, statusLine: statusLine(work) }))}
            barangays={places.map(({ slug, name }) => ({ slug, name })).sort((a, b) => a.name.localeCompare(b.name))}
            outlines={atlas.barangays.map(({ slug, d }) => ({ slug, d }))}
            outline={atlas.outline}
            width={atlas.width}
            height={atlas.height}
            photos={photoByCode}
            start={gallery[1].work.code}
            credit={SATELLITE_CREDIT}
          />
          <p className="fine">DPWH contracts {Math.min(...allWorks.filter((work) => work.office === "dpwh").map((work) => work.year))} to {Math.max(...allWorks.filter((work) => work.office === "dpwh").map((work) => work.year))} and municipal works from the DPWH transparency portal and DILG SubayBAYAN.</p>
          <DataLinks files={[{ id: "local-projects", label: "local projects" }, { id: "dpwh-contracts", label: "DPWH contracts" }]} />
          <RecordMetaGroup records={[
            ...municipalRecords.map((record, index) => ({ label: `local projects ${["2026", "2025", "2022 to 2024"][index]}`, record })),
            { label: "DPWH contracts", record: dpwhRecord },
          ]} />
        </div>
      </section>

      <section className="mn-band section--wash" data-r="">
        <div className="container">
          <SectionHead title="Works per funding year" sub="Every work on record, by the year its money was set aside." />
          <div className="mn-panel">
            <Columns
              height={300}
              label={`Public works per funding year by kind: ${years.map((year) => `${year}: ${KINDS.map(({ key, label }) => `${allWorks.filter((work) => work.year === year && work.kind === key).length} ${label.toLowerCase()}`).join(", ")}`).join("; ")}`}
              columns={years.map((year) => {
                const those = allWorks.filter((work) => work.year === year);
                return { key: String(year), tick: String(year), text: String(those.length), parts: KINDS.map(({ key }) => ({ value: those.filter((work) => work.kind === key).length, fill: FILL[key] })) };
              })}
            />
            <p className="mn-legend mn-after" aria-hidden="true">{KINDS.map(({ key, label }) => <span key={key}><i className={`tone-${FILL[key]}`} />{label}</span>)}</p>
          </div>
        </div>
      </section>

      <section className="mn-band" data-r="">
        <div className="container">
          <SectionHead title="Completed works" sub="Completion photos published by DPWH." />
          <div className="mn-grid3">
            {gallery.map(({ id, work, file, alt, caption, taken }, index) => (
              <figure className="mn-photo rise" style={{ "--i": index } as React.CSSProperties} key={id}>
                <img src={file} alt={alt} loading="lazy" />
                <figcaption>
                  {work.url ? <a href={work.url} target="_blank" rel="noopener noreferrer">{caption}<span className="sr-only"> (opens in a new tab)</span></a> : caption}{taken && `, ${taken}`}
                  <span>{[work.amount ? `${shortPeso(work.amount)} DPWH budget` : null, `funding year ${work.year}`].filter(Boolean).join(", ")}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="fine mn-after">Photos cropped to remove camera stamps. Each shows the place on the day it was taken, not today.</p>
        </div>
      </section>

      <NextSteps items={[
        { href: "/barangays", title: "Works in your barangay", text: "Open a barangay to see its own list" },
        { href: "/budget", title: "How works are paid for", text: "The 2025 budget, from source to spending" },
        { href: "/contact", title: "Report a road or building problem", text: "Town office contacts, and who to tell" },
      ]} />
    </>
  );
}
