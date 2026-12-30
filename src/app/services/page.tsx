import type { Metadata } from "next";
import { ServicesView } from "@/components/services/ServicesView";
import { getRecord } from "@/data/civic";
import { buildSearchIndex } from "@/lib/search-index";
import { row, serviceData, servicesHome } from "@/lib/service-data";

export const metadata: Metadata = {
  title: "Services",
  description: "Pick what you need to do in Maddela and see where to ask.",
};

export default function ServicesDirectoryPage() {
  const { nhfr } = serviceData.health();
  const covered = getRecord<{ summary: { barangaysWithHealthStation: number } }>("maddela-doh-nhfr-health-facilities-2026").data.summary.barangaysWithHealthStation;
  const { schoolsSummary } = serviceData.education();
  const counts = {
    facilities: nhfr.total,
    facilitiesYear: nhfr.asOf.slice(0, 4),
    everyBarangay: covered === serviceData.barangays.length,
    schools: schoolsSummary.totalSchools,
    schoolYear: schoolsSummary.schoolYear.replace("-", "–"),
  };
  return <ServicesView {...servicesHome()} counts={counts} countSources={[row("maddela-doh-nhfr-health-facilities-2026", "DOH health facility registry", "listahan ng mga health facility ng DOH"), row("maddela-deped-schools-sy2025-2026", "Maddela schools", "mga paaralan sa Maddela")]} searchIndex={buildSearchIndex()} />;
}
