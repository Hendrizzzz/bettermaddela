import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ServiceView } from "@/components/services/ServiceView";
import { serviceCategories } from "@/lib/service-categories";
import { serviceData } from "@/lib/service-data";

type Slug = keyof typeof serviceCategories;

const isSlug = (value: string): value is Slug => value in serviceCategories;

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
  return <ServiceView slug={category} data={serviceData[category]()} barangays={serviceData.barangays} mayorEmail={serviceData.mayorEmail} />;
}
