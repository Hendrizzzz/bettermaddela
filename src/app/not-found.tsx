import type { Metadata } from "next";
import { NotFoundView } from "@/components/NotFoundView";

export const metadata: Metadata = {
  title: "Page not found",
  description: "The requested page is not available in BetterMaddela.",
};

export default function NotFound() {
  return <NotFoundView />;
}
