import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { getRecord } from "@/data/civic";

const newsRecord = getRecord<{
  items: { id: string; title: string; summary: string; publisher: string; publishedAt: string; category: string; canonicalUrl: string }[];
}>("maddela-news-feed");

export const metadata: Metadata = {
  title: "News",
  description: "Recent news about Maddela from government agencies, universities and the press, each linked to the original.",
};

const longDate = (value: string) =>
  new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));
const host = (url: string) => new URL(url).hostname.replace(/^www\./, "");
const away = <span className="sr-only"> (opens in a new tab)</span>;

export default function NewsPage() {
  const [top, ...rest] = [...newsRecord.data.items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return (
    <>
      <PageHeader
        title="News about Maddela"
        description="Reports by government agencies, schools and news outlets, linked to the original."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "News" }]}
      />
      <section className="section" data-r="">
        <div className="container">
          {top && (
            <a className="lead-news rise" href={top.canonicalUrl} target="_blank" rel="noopener noreferrer">
              <span className="news-cap"><time dateTime={top.publishedAt}>{longDate(top.publishedAt)}</time>, {top.publisher}</span>
              <h2>{top.title}</h2>
              <p>{top.summary}</p>
              <span className="news-more">Read at {host(top.canonicalUrl)} <i className="bi bi-arrow-up-right" aria-hidden="true" />{away}</span>
            </a>
          )}
          <ul className="news-list">
            {rest.map((item, index) => (
              <li key={item.id} className="rise" style={{ "--i": index + 1 } as CSSProperties}>
                <a className="news-item" href={item.canonicalUrl} target="_blank" rel="noopener noreferrer">
                  <time className="news-cap" dateTime={item.publishedAt}>{longDate(item.publishedAt)}</time>
                  <h3>{item.title}</h3>
                  <span className="news-src">{item.publisher} <i className="bi bi-arrow-up-right" aria-hidden="true" />{away}</span>
                </a>
              </li>
            ))}
          </ul>
          <Checked records={[newsRecord]} />
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/projects/", title: "Public works", text: "Roads, buildings and bridges on record" },
          { href: "/faq/#wrong", title: "Send us a news link", text: "From a public source about Maddela" },
          { href: "/", title: "Back to home", text: "Services, map and figures" },
        ]}
      />

      <PageSources records={[{ label: "News list", record: newsRecord }]}>
        <p>We pick these stories and write the headlines. This is not every announcement about Maddela.</p>
      </PageSources>
    </>
  );
}
