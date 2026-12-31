import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceView } from "@/components/services/ServiceView";
import { serviceCategories } from "@/lib/service-categories";
import { longDate, serviceCopy, type Language } from "@/lib/service-copy";
import { serviceData } from "@/lib/service-data";

type Slug = keyof typeof serviceCategories;

const isSlug = (value: string): value is Slug => value in serviceCategories;

export function generateStaticParams() {
  return Object.keys(serviceCategories).map((category) => ({ category }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  return isSlug(category) ? { title: serviceCopy.en.pages[category][0], description: serviceCategories[category].description } : { title: "Services" };
}

const count = (value: number) => value.toLocaleString("en-PH");

/** One plain sentence under the title, where the records give a count with its date. */
function summaryFor(slug: Slug): Record<Language, string> | undefined {
  if (slug === "health") {
    const { nhfr, places, list } = serviceData.health(), barangays = count(serviceData.barangays.length);
    return {
      en: `DOH lists ${count(nhfr.total)} health facilities here (${longDate(nhfr.asOf, "en")}), and ${count(nhfr.bhsCount)} of ${barangays} barangays have a health station. ${count(places.length)} places are on PhilHealth’s ${list.year} lists.`,
      fil: `May ${count(nhfr.total)} health facility dito sa listahan ng DOH (${longDate(nhfr.asOf, "fil")}), at ${count(nhfr.bhsCount)} sa ${barangays} barangay ang may health station. ${count(places.length)} lugar ang nasa listahan ng PhilHealth para sa ${list.year}.`,
    };
  }
  if (slug === "education") {
    const { schoolsSummary: s } = serviceData.education(), sy = s.schoolYear.replace("-", "–");
    return {
      en: `Maddela had ${count(s.totalSchools)} schools, ${count(s.publicSchools)} of them public, with ${count(s.totalLearners)} learners in school year ${sy}.`,
      fil: `May ${count(s.totalSchools)} paaralan sa Maddela, ${count(s.publicSchools)} ang pampubliko, na may ${count(s.totalLearners)} mag-aaral noong school year ${sy}.`,
    };
  }
  return undefined;
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!isSlug(category)) notFound();
  return <ServiceView slug={category} data={serviceData[category]()} barangays={serviceData.barangays} mayorEmail={serviceData.mayorEmail} summary={summaryFor(category)} />;
}
