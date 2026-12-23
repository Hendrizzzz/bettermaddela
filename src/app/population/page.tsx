import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMeta } from "@/components/RecordMeta";
import { PeopleFigures } from "@/components/viz/PeopleFigures";
import { getRecord } from "@/data/civic";

const agta = getRecord<{ statement: string }>("maddela-agta-community");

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
          <div className="fig--wide">
            <p>{agta.data.statement}</p>
            <RecordMeta record={agta} />
          </div>
          <p className="fig--wide"><Link className="text-link" href="/barangays">See each barangay <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
