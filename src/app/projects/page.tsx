import type { Metadata } from "next";
import { headerPhoto } from "@/lib/photos";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { Columns, SectionHead, type Fill } from "@/components/viz/money";
import { KINDS } from "@/components/works/kinds";
import { WorksMap } from "@/components/works/WorksMap";
import { atlas, SATELLITE_CREDIT } from "@/lib/atlas";
import { places } from "@/lib/barangays";
import { completedWorks } from "@/lib/completed-works";
import { photoByCode } from "@/lib/photos";
import { allWorks, dpwhRecord, municipalRecords, shortPeso, statusLine, type WorkKind } from "@/lib/works";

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

  const gallery = completedWorks.map((entry) => ({ ...entry, taken: entry.capturedAt ? monthYear(entry.capturedAt) : null }));

  return (
    <>
      <PageHeader
        title="Infrastructure projects"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Projects" }]}
        description={`${allWorks.length} public works are on record from ${first} to ${last}: ${count("road")} roads, ${count("building")} buildings, and ${count("water") + count("bridge")} water works and bridges.`}
        photo={headerPhoto("dpwh-photo-san-pedro-dike-2-2026-10", "Flood dike, San Pedro, 2026")}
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
          />
          <Checked records={[...municipalRecords, dpwhRecord]} />
        </div>
      </section>

      <section className="mn-band section--wash" data-r="">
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
        </div>
      </section>

      <section className="mn-band" data-r="">
        <div className="container">
          <SectionHead title="Works per funding year" />
          <div className="mn-panel">
            <Columns
              height={300}
              label={`Public works per funding year by kind: ${years.map((year) => `${year}: ${KINDS.map(({ key, label }) => `${allWorks.filter((work) => work.year === year && work.kind === key).length} ${label.toLowerCase()}`).join(", ")}`).join("; ")}`}
              columns={years.map((year) => {
                const those = allWorks.filter((work) => work.year === year);
                return { key: String(year), tick: String(year), text: String(those.length), parts: KINDS.map(({ key }) => ({ value: those.filter((work) => work.kind === key).length, fill: key })) };
              })}
            />
            <p className="mn-legend mn-after" aria-hidden="true">{KINDS.map(({ key, label }) => <span key={key}><i className={`kind-${key}`} />{label}</span>)}</p>
          </div>
        </div>
      </section>

      <NextSteps items={[
        { href: "/barangays", title: "Works in your barangay", text: "Open a barangay to see its own list" },
        { href: "/budget", title: "How works are paid for", text: "The 2025 budget, from source to spending" },
        { href: "/contact", title: "Report a road or building problem", text: "Town office contacts, and who to tell" },
      ]} />

      <PageSources
        records={[
          ...municipalRecords.map((record, index) => ({ label: `Local projects, ${["2026", "2025", "2022 to 2024"][index]}`, record })),
          { label: "DPWH contracts", record: dpwhRecord },
        ]}
        files={[{ id: "local-projects", label: "Local projects" }, { id: "dpwh-contracts", label: "DPWH contracts" }]}
      >
        <p>DPWH contracts {Math.min(...allWorks.filter((work) => work.office === "dpwh").map((work) => work.year))} to {Math.max(...allWorks.filter((work) => work.office === "dpwh").map((work) => work.year))} and municipal works from the DPWH transparency portal and DILG SubayBAYAN. The funding year is the year the money was set aside.</p>
        <p>Photos are cropped to remove camera stamps. Each shows the place on the day it was taken, not today. {SATELLITE_CREDIT}.</p>
      </PageSources>
    </>
  );
}
