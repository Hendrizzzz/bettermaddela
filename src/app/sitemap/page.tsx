import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { serviceCategories } from "@/lib/service-categories";

export const metadata: Metadata = {
  title: "All pages",
  description: "Every public page of BetterMaddela, the independent civic-information site for Maddela, Quirino, in one list.",
};

const sections = [
  { title: "Find help", links: [["Home", "/"], ["Search", "/search"], ["Services", "/services"], ["Contact", "/contact"], ["Questions and answers", "/faq"]] },
  { title: "Services", links: Object.entries(serviceCategories).map(([slug, { title }]) => [title.en, `/services/${slug}`] as const) },
  { title: "Government", links: [["Who runs Maddela", "/government"], ["Sangguniang Bayan votes, May 2025", "/government/officials"], ["Barangay officials", "/government/barangay-officials"], ["Budget and spending", "/budget"], ["Public works map", "/projects"], ["Ordinances", "/legislative"]] },
  { title: "Maddela", links: [["Barangays", "/barangays"], ["Statistics", "/statistics"], ["Population", "/population"], ["Places to see", "/visit"], ["History", "/legal-history"], ["News and updates", "/news"]] },
  { title: "This project", links: [["Check our sources", "/sources"], ["Open data", "/open-data"], ["Accessibility", "/accessibility"], ["Privacy", "/privacy"], ["Report a security problem", "/security"], ["Terms of use", "/terms"]] },
] as const;

export default function SitemapPage() {
  return (
    <>
      <PageHeader
        title="All pages"
        description="Every page of this site in one list. Barangay pages open from the barangays map."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "All pages" }]}
      />
      <section className="section" data-r="">
        <div className="container map-cols">
          {sections.map((section, index) => (
            <nav className="map-col rise" style={{ "--i": index } as CSSProperties} key={section.title} aria-label={section.title}>
              <h2>{section.title}</h2>
              <ul>
                {section.links.map(([label, href]) => <li key={href}><Link href={href}>{label}</Link></li>)}
              </ul>
            </nav>
          ))}
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/search/", title: "Search", text: "Find a service, office or barangay" },
          { href: "/barangays/", title: "Barangays", text: "Every barangay on the map, with its page" },
          { href: "/contact/", title: "Who to call", text: "911, the Red Cross and offices" },
        ]}
      />
    </>
  );
}
