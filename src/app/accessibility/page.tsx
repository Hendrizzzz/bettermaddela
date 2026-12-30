import type { Metadata } from "next";
import type { CSSProperties } from "react";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";

export const metadata: Metadata = {
  title: "Accessibility",
  description:
    "BetterMaddela's accessibility commitment, current verification approach, and issue-reporting path.",
};

const features = [
  ["Keyboard use", "A skip link, labelled navigation and visible focus support keyboard use."],
  ["Clear structure", "Headings, landmarks, lists, links and tables communicate page structure."],
  ["Readable text", "Body text is 16 pixels or more, and pages reflow when you zoom."],
  ["Larger text", "Choose \u201cLarger text\u201d at the top of the page or in the menu. Your browser remembers it."],
  ["Visible focus", "Interactive controls keep a visible focus indicator."],
  ["Small screens", "Shared layouts and data tables adapt for smaller screens."],
  ["Reduced motion", "Motion preferences are respected wherever animation is present."],
] as const;

export default function AccessibilityPage() {
  return (
    <>
      <PageHeader
        title="Accessibility"
        description="The project target is WCAG 2.2 Level AA. Accessibility is part of the release gate, not an optional extra."
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Accessibility" }]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="section-head"><h2>What the site supports</h2></div>
          <ul className="a11y-list">
            {features.map(([title, text], index) => (
              <li key={title} className="rise" style={{ "--i": index } as CSSProperties}><h3>{title}</h3><p>{text}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--wash" data-r="">
        <div className="container faq rise">
          <h2>How it is checked</h2>
          <p className="lead-text">
            Automated checks are part of the release gate, but automation cannot prove complete accessibility.
            Representative pages also need keyboard, zoom, reflow, screen-reader structure, contrast and
            reduced-motion review before release.
          </p>
        </div>
      </section>

      <section className="section" data-r="">
        <div className="container rise">
          <div className="section-head">
            <div>
              <h2>Something not working for you?</h2>
              <p>Report it on GitHub. You need a free GitHub account. Everyone can read what you write, so do not include private details.</p>
            </div>
            <a className="btn btn-primary" href="https://github.com/Hendrizzzz/bettermaddela/issues/new/choose" target="_blank" rel="noopener noreferrer">
              Report a problem on GitHub <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
      <NextSteps
        items={[
          { href: "/faq/", title: "Questions and answers", text: "What this site is, and where its facts come from" },
          { href: "/privacy/", title: "Privacy", text: "Larger text and language stay on your device" },
          { href: "/sitemap/", title: "All pages", text: "Every page of this site in one list" },
        ]}
      />
    </>
  );
}
