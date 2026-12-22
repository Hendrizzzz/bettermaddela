import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { PeopleFigures } from "@/components/viz/PeopleFigures";

export const metadata: Metadata = {
  title: "Population",
  description: "How many people live in Maddela, how the number has grown since 2000, and how old they are.",
};

export default function PopulationPage() {
  return (
    <>
      <PageHeader title="The people of Maddela" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Statistics", href: "/statistics" }, { label: "Population" }]} />
      <section className="section section--lead">
        <div className="container figs">
          <PeopleFigures />
          <p className="fig--wide"><Link className="text-link" href="/barangays">See each barangay <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
