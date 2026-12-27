import type { Metadata } from "next";
import { NotFoundView } from "@/components/NotFoundView";
import { buildSearchIndex } from "@/lib/search-index";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested page is not available in BetterMaddela.",
};

export default function NotFound() {
  return <NotFoundView index={buildSearchIndex()} />;
}
