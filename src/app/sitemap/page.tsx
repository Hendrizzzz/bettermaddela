import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";

export const metadata: Metadata = {
  title: "Sitemap",
  description: "Navigate BetterMaddela's public civic-information and project pages.",
};

const sections = [
  { title: "Find help", links: [["Home", "/"], ["Services", "/services"], ["Contact", "/contact"], ["Questions and answers", "/faq"]] },
  { title: "Government", links: [["Who runs Maddela", "/government"], ["Council votes, May 2025", "/government/officials"], ["Barangay officials", "/government/barangay-officials"], ["Budget and spending", "/budget"], ["Public works map", "/projects"], ["Ordinances", "/legislative"]] },
  { title: "Maddela", links: [["Barangays", "/barangays"], ["Statistics", "/statistics"], ["Population", "/population"], ["Places to see", "/visit"], ["History", "/legal-history"], ["News and updates", "/news"]] },
  { title: "This project", links: [["Sources", "/sources"], ["Accessibility", "/accessibility"], ["Privacy", "/privacy"], ["Security", "/security"], ["Terms of use", "/terms"]] },
] as const;

export default function SitemapPage() {
  return (
    <>
      <PageHeader title="Sitemap" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Sitemap" }]} />
      <section className="section">
        <div className="container sitemap">
          {sections.map((section) => (
            <nav className="side-nav" key={section.title} aria-label={section.title}>
              <h2>{section.title}</h2>
              {section.links.map(([label, href]) => <Link href={href} key={href}>{label}</Link>)}
            </nav>
          ))}
        </div>
      </section>
    </>
  );
}
