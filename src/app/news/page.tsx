import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMeta } from "@/components/RecordMeta";
import { getRecord } from "@/data/civic";

const newsRecord = getRecord<{
  items: { id: string; title: string; summary: string; publisher: string; publishedAt: string; category: string; canonicalUrl: string }[];
}>("maddela-news-feed");

const ICONS: Record<string, string> = {
  "Education and livelihood": "bi-mortarboard", Awards: "bi-trophy", Agriculture: "bi-flower1",
  "Agriculture and weather": "bi-cloud-rain", "Public safety": "bi-fire", Water: "bi-droplet",
};

export const metadata: Metadata = {
  title: "News",
  description: "Recent news about Maddela from government agencies, universities and the press, each linked to the original.",
};

const part = (value: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-PH", { ...options, timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

export default function NewsPage() {
  const items = [...newsRecord.data.items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return (
    <>
      <PageHeader title="What is new in Maddela" breadcrumbs={[{ label: "Home", href: "/" }, { label: "News" }]} />
      <section className="section section--lead">
        <div className="container">
          <ul className="news">
            {items.map((item) => (
              <li key={item.id}>
                <a href={item.canonicalUrl} target="_blank" rel="noopener noreferrer">
                  <time dateTime={item.publishedAt}>
                    <strong>{part(item.publishedAt, { day: "numeric" })}</strong>
                    {part(item.publishedAt, { month: "short", year: "numeric" })}
                  </time>
                  <i className={`bi ${ICONS[item.category] ?? "bi-newspaper"}`} aria-hidden="true" />
                  <h2>{item.title}</h2>
                  <p>{item.summary}</p>
                  <span className="fine">{item.publisher} <i className="bi bi-arrow-up-right" aria-hidden="true" /></span>
                </a>
              </li>
            ))}
          </ul>
          <p className="fine">We pick these stories and write the headlines. This is not every announcement about Maddela.</p>
          <RecordMeta record={newsRecord} />
        </div>
      </section>
    </>
  );
}
