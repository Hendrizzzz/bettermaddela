import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { getDownloadCatalog } from "@/lib/data-exports";

export const metadata: Metadata = {
  title: "Open data",
  description: "Every data table on BetterMaddela as CSV and JSON: what each file holds, where it comes from and when it was last checked.",
};

const shortDate = (value: string) =>
  new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));
const kilobytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`;
/** The first publisher named in a file's credit line, without its notes. */
const firstSource = (credit: string) => credit.split(/ \(|;/)[0].trim();

export default function OpenDataPage() {
  const catalog = getDownloadCatalog();
  return (
    <>
      <PageHeader
        title="Open data"
        description="Every data table on this site, free to download, with its source named."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Open data" }]}
      />
      <section className="section" data-r="">
        <div className="container">
          <ul className="data-list">
            {catalog.map((item, index) => (
              <li key={item.id} className="drow rise" style={{ "--i": index % 6 } as CSSProperties}>
                <div className="drow-what">
                  <h2>{item.title}</h2>
                  <p>{item.description}</p>
                  <p className="drow-src">Source: {firstSource(item.credit)}. Checked <time dateTime={item.lastChecked}>{shortDate(item.lastChecked)}</time>.</p>
                </div>
                <span className="dn">{item.rowCount.toLocaleString("en-PH")} rows</span>
                <p className="dl-btns">
                  {/* Plain links, so no slash is added after the file name. */}
                  <a className="btn btn-secondary btn-sm" href={item.csvUrl} download>CSV<span className="sr-only">, {item.title}, {kilobytes(item.csvBytes)}</span></a>
                  <a className="btn btn-secondary btn-sm" href={item.jsonUrl} download>JSON<span className="sr-only">, {item.title}, {kilobytes(item.jsonBytes)}</span></a>
                </p>
              </li>
            ))}
            <li className="drow rise" style={{ "--i": catalog.length % 6 } as CSSProperties}>
              <div className="drow-what">
                <h2>Manifest of every file</h2>
                <p>Each table&apos;s source, licence, columns, limits, last check date and SHA-256 checksum, so you can confirm your copy.</p>
              </div>
              <span className="dn">{catalog.length} tables</span>
              <p className="dl-btns"><a className="btn btn-secondary btn-sm" href="/data/index.json">JSON<span className="sr-only">, manifest</span></a></p>
            </li>
          </ul>
          <p className="fine od-note">
            Licence: each source&apos;s own terms apply, and they are named for every table in the manifest. Personal contacts, internal notes and unverified drafts are left out.
            Cite BetterMaddela and the original source when you reuse a file.
          </p>
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/sources/", title: "Sources and map credits", text: "Where every figure comes from" },
          { href: "/faq/#wrong", title: "Found an error in a file?", text: "Report a correction" },
          { href: "https://github.com/Hendrizzzz/bettermaddela", title: "Contribute on GitHub", text: "Help keep the data current" },
        ]}
      />
    </>
  );
}
