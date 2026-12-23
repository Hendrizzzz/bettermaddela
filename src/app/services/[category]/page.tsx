import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WhereMap } from "@/components/maps/WhereMap";
import { ServiceView } from "@/components/services/ServiceView";
import { places } from "@/lib/barangays";
import { serviceCategories } from "@/lib/service-categories";
import { serviceData } from "@/lib/service-data";

type Slug = keyof typeof serviceCategories;

const isSlug = (value: string): value is Slug => value in serviceCategories;

/** Clinics are lit where they stand. Pages that send people to the municipal hall light its barangay. */
function mapFor(slug: Slug) {
  if (slug === "health") {
    const spots = places
      .map(({ slug: id, name }) => ({ slug: id, name, count: serviceData.health().places.filter(({ address }) => address.includes(`${name},`)).length }))
      .filter(({ count }) => count > 0)
      .map(({ slug: id, name, count }) => ({ slug: id, text: `${name}, ${count}` }));
    return <WhereMap near label={spots.map(({ text }) => text).join("; ")} spots={spots} />;
  }
  if (["public-safety", "education", "environment"].includes(slug)) return null;
  return <WhereMap near label="Poblacion Norte, Maddela" spots={[{ slug: "poblacion-norte", text: "Poblacion Norte" }]} />;
}

export function generateStaticParams() {
  return Object.keys(serviceCategories).map((category) => ({ category }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> {
  const { category } = await params;
  return isSlug(category) ? { title: serviceCategories[category].title.en, description: serviceCategories[category].description } : { title: "Services" };
}

export default async function ServiceCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const { category } = await params;
  if (!isSlug(category)) notFound();
  return <ServiceView slug={category} data={serviceData[category]()} map={mapFor(category)} mayorEmail={serviceData.mayorEmail} />;
}
