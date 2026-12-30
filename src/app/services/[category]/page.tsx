import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Kpi } from "@/components/layout/PageHeader";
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

const both = (make: (language: Language) => Kpi[]) => ({ en: make("en"), fil: make("fil") });
const count = (value: number) => value.toLocaleString("en-PH");

/** Key figures under the title, where the records give a count with its date. */
function kpisFor(slug: Slug) {
  if (slug === "health") {
    const { nhfr, places, list } = serviceData.health();
    return both((language) => {
      const t = serviceCopy[language].health2;
      return [
        { value: count(nhfr.total), label: t.kpiFacilities(longDate(nhfr.asOf, language)) },
        { value: `${count(nhfr.bhsCount)} ${language === "fil" ? "sa" : "of"} ${count(serviceData.barangays.length)}`, label: t.kpiStations },
        { value: count(places.length), label: t.kpiPhilHealth(list.year) },
      ];
    });
  }
  if (slug === "education") {
    const { schoolsSummary: s } = serviceData.education();
    const sy = s.schoolYear.replace("-", "–");
    return both((language) => {
      const t = serviceCopy[language].education2;
      return [
        { value: count(s.totalSchools), label: t.kpiSchools(sy) },
        { value: count(s.totalLearners), label: t.kpiLearners(sy) },
        { value: count(s.publicSchools), label: t.kpiPublic },
      ];
    });
  }
  return undefined;
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!isSlug(category)) notFound();
  return <ServiceView slug={category} data={serviceData[category]()} barangays={serviceData.barangays} mayorEmail={serviceData.mayorEmail} kpis={kpisFor(category)} />;
}
