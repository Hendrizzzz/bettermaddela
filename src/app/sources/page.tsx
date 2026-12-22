import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { SourcesList, type SourceListRecord } from "@/components/SourcesList";
import { records, sources, sourcesFor } from "@/data/civic";
import withheld from "../../../research/2026-12-withheld-records.json";
import { plainDashes } from "@/lib/plain-text";

export const metadata: Metadata = {
  title: "Sources and Verification",
  description: "Every record on BetterMaddela with its source and the date we checked it.",
};

const list: SourceListRecord[] = records.map((record) => ({
  id: record.id,
  label: plainDashes(record.label),
  reported: record.status === "reported",
  checked: record.lastVerified,
  reviewBy: record.nextReviewOn,
  notes: record.notes && plainDashes(record.notes),
  sources: sourcesFor(record).map(({ id, title, publisher, verifiedAt, url }) => ({ id, title, publisher, verifiedAt, url })),
}));

export default function SourcesPage() {
  return (
    <>
      <PageHeader
        title="Check our work"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Sources" }]}
      />

      <section className="section section--lead">
        <div className="container">
          <div className="proof">
            <p><strong>{records.length}</strong> records on this site</p>
            <p><strong>{sources.length}</strong> documents and datasets behind them</p>
            <p><strong>{withheld.records.length}</strong> records taken down in December 2026 because they were outdated, unconfirmed or not needed</p>
          </div>
          <h2 className="sr-only">Published records</h2>
          <SourcesList records={list} />
          <div className="note">
            <h3>Not published yet</h3>
            <p>
              We are still looking for proof of these: official papers naming the full council, a current municipal phone
              list, local emergency numbers, service fees and steps, local ordinances and the approved municipal budget.
            </p>
          </div>
          <div className="credits">
            <h2>Maps and pictures</h2>
            <ul className="source-links">
              <li>Boundaries: UN OCHA Philippines COD-AB, <a href="https://creativecommons.org/licenses/by/3.0/igo/legalcode" target="_blank" rel="noopener noreferrer">CC BY-IGO 3.0</a>, simplified</li>
              <li>Satellite pictures: contains modified Copernicus Sentinel data 2026, and 2021 to 2026 for the wide picture on the history page</li>
              <li>1950 border on the history page: drawn by BetterMaddela from the directions in Executive Order No. 368, approximate</li>
              <li>Storm paths: NOAA IBTrACS</li>
              <li>Logo: drawn by BetterMaddela. The letters are Bricolage Grotesque, © 2022 The Bricolage Grotesque Project Authors, <a href="https://openfontlicense.org/" target="_blank" rel="noopener noreferrer">SIL Open Font License</a></li>
              <li>Land cover: © ESA WorldCover project 2021, contains modified Copernicus Sentinel data (2021) processed by the ESA WorldCover consortium, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></li>
              <li>Project photos: Department of Public Works and Highways, and the Municipality of Maddela through DILG SubayBAYAN</li>
              <li>Food photos: Wikimedia Commons contributors, credited under the <a href="/statistics">food price picture</a></li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
}
