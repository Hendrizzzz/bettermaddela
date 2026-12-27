import type { Metadata } from "next";
import { FaqView } from "@/components/FaqView";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "What kind of site this is, where its facts come from, and how to ask for a correction.",
};

export default function FAQPage() {
  return <FaqView />;
}
