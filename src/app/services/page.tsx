import type { Metadata } from "next";
import { ServicesView } from "@/components/services/ServicesView";
import { servicesHome } from "@/lib/service-data";

export const metadata: Metadata = {
  title: "Services",
  description: "Pick what you need to do in Maddela and see where to ask.",
};

export default function ServicesDirectoryPage() {
  return <ServicesView {...servicesHome()} />;
}
