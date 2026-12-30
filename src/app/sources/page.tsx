import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { SourcesList, type SourceListRecord } from "@/components/SourcesList";
import { records, sources, sourcesFor, type CivicRecord } from "@/data/civic";
import withheld from "../../../research/2026-12-withheld-records.json";
import { buildSourcesJsonLd, getDownloadCatalog, serializeJsonLd } from "@/lib/data-exports";
import { plainDashes } from "@/lib/plain-text";

export const metadata: Metadata = {
  title: "Check our sources",
  description: "Where every fact on BetterMaddela comes from, when we checked it, and what it cannot tell you.",
};

const SERVICE = /postal-code|philhealth|doh-nhfr|aics|national-id|nbi-clearance|psa-certificates|social-pension|cash-gifts|crop-insurance|school-calendar|deped-schools|minimum-wage|tax-due-dates|office-duties/;

// Topics in the order people ask about them. A record goes to the first test it passes.
const TOPICS: { title: string; test: (record: CivicRecord) => boolean }[] = [
  { title: "Officials and elections", test: ({ id, type }) => type === "official-snapshot" || (type === "office-observation" && !SERVICE.test(id)) || /election|voter-turnout/.test(id) },
  { title: "Money", test: ({ id, type }) => type === "transparency-document" || /procurement-register|ira-share|zonal-values/.test(id) },
  { title: "Projects", test: ({ type }) => type === "procurement-register" },
  { title: "Prices, power and farming", test: ({ id }) => /food-prices|residential-rate|crop-production/.test(id) },
  { title: "Storms, weather and land", test: ({ id, type }) => type === "weather-config" || (/storm|climate|land-cover-2021|boundaries/.test(id) && type !== "contact") },
  { title: "People and homes", test: ({ id, type }) => (/^statistic|^barangay-dataset|^data-quality/.test(type) && !SERVICE.test(id)) || /agta-community/.test(id) },
  { title: "Services and offices", test: ({ id, type }) => type === "contact" || SERVICE.test(id) },
  { title: "History and laws", test: ({ id, type }) => /^legal-|^legislative-|^history-/.test(type) || /border-history|municipality-identity/.test(id) },
  { title: "Photos and maps", test: ({ type }) => type === "media-item" },
  { title: "News and places", test: () => true },
];

const publisherName = (value: string) => value.split(/;| \(| - /)[0];

function fromLine(publishers: string[]) {
  const names = [...new Set(publishers.map(publisherName))];
  return names.length > 2 ? `${names[0]} and ${names.length - 1} others` : names.join(" and ");
}

const list: SourceListRecord[] = records.map((record) => {
  const from = sourcesFor(record);
  const limit = (record.data as { limitations?: string }).limitations;
  return {
    id: record.id,
    label: plainDashes(record.label),
    topic: TOPICS.find(({ test }) => test(record))!.title,
    reported: record.status === "reported",
    checked: record.lastVerified,
    reviewBy: record.nextReviewOn,
    limit: limit && plainDashes(limit),
    from: plainDashes(fromLine(from.map(({ publisher }) => publisher))),
    sources: from.map(({ id, title, publisher, verifiedAt, url }) => ({ id, title: plainDashes(title), publisher: plainDashes(publisher), verifiedAt, url })),
  };
});
const topics = TOPICS.map(({ title }) => title).filter((title) => list.some(({ topic }) => topic === title));

const kilobytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;

export default function SourcesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(buildSourcesJsonLd()) }} />
      <PageHeader
        title="Check our sources"
        description="Where every fact on this site comes from, when we checked it, and what it cannot tell you."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Sources" }]}
        kpis={[
          { value: records.length.toLocaleString("en-PH"), label: "records on this site" },
          { value: sources.length.toLocaleString("en-PH"), label: "documents and datasets behind them" },
          { value: withheld.records.length.toLocaleString("en-PH"), label: "records taken down in December 2026 because they were outdated, unconfirmed or not needed" },
        ]}
      />

      <section className="section" data-r="">
        <div className="container src-page">
          <SourcesList records={list} topics={topics} />
          <div className="src-gap">
            <h2>Not published yet</h2>
            <p>
              We are still looking for official papers naming the full Sangguniang Bayan, a current municipal phone list, local
              emergency numbers, service fees and steps, ordinances after July 2020 and the approved municipal budget.
            </p>
          </div>
          <p className="sources-raw">
            Something wrong? <Link href="/faq#wrong">See how to tell us</Link>.
          </p>
          <div className="downloads" id="download">
            <div className="section-head">
              <div>
                <h2>Download the data</h2>
                <p>The same tables, with what each holds, are on the <Link href="/open-data/">open data page</Link>.</p>
              </div>
            </div>
            <ul className="rows">
              {getDownloadCatalog().map((item) => (
                <li className="row" key={item.id}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.rowCount.toLocaleString("en-PH")} rows</p>
                    <p className="fine">{item.license}</p>
                  </div>
                  <p className="files">
                    {/* Plain links, so no slash is added after the file name. */}
                    <a href={item.csvUrl} download>CSV, {kilobytes(item.csvBytes)}<span className="sr-only">, {item.title}</span></a>
                    <a href={item.jsonUrl} download>JSON, {kilobytes(item.jsonBytes)}<span className="sr-only">, {item.title}</span></a>
                  </p>
                </li>
              ))}
            </ul>
            <p className="fine">
              Check your copy against the <a href="/data/index.json">manifest with SHA-256 checksums</a>. Personal contacts, internal notes and unverified drafts are left out.
            </p>
          </div>
          <div className="credits">
            <h2>Maps and pictures</h2>
            <ul className="source-links">
              <li>Boundaries: UN OCHA Philippines COD-AB, <a href="https://creativecommons.org/licenses/by/3.0/igo/legalcode" target="_blank" rel="noopener noreferrer">CC BY-IGO 3.0</a>, simplified</li>
              <li>Satellite pictures: contains modified Copernicus Sentinel data 2026, and 2021 to 2026 for the wide picture on the history page</li>
              <li>1950 border on the history page: drawn by BetterMaddela from the directions in Executive Order No. 368, approximate</li>
              <li>Home page map: NASA Blue Marble Next Generation, then <a href="https://s2maps.eu" target="_blank" rel="noopener noreferrer">Sentinel-2 cloudless</a> 2016 by EOX IT Services GmbH (contains modified Copernicus Sentinel data 2016), <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>, then Copernicus Sentinel data 2026</li>
              <li>Storm paths: NOAA IBTrACS</li>
              <li>Logo: drawn by BetterMaddela. An independent project mark, not an official seal.</li>
              <li>Land cover: © ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></li>
              <li>Project photos: Department of Public Works and Highways, and local governments through DILG SubayBAYAN</li>
              <li>Icons: Bootstrap Icons, © The Bootstrap Authors, <a href="https://github.com/twbs/icons/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a></li>
              <li>Food photos: Wikimedia Commons contributors, credited under the <a href="/statistics">food price picture</a></li>
            </ul>
          </div>
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/open-data/", title: "Open data", text: "Every table as CSV and JSON" },
          { href: "/faq/#wrong", title: "Found a mistake?", text: "How to tell us, and what we change" },
          { href: "/legal-history/", title: "History", text: "The laws that made Maddela, on a map" },
        ]}
      />
    </>
  );
}
