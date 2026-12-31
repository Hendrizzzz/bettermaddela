import type { Metadata } from "next";
import { getRecord } from "@/data/civic";
import { buildSearchIndex } from "@/lib/search-index";
import { SearchView } from "./SearchView";

export const metadata: Metadata = {
  title: "Search",
  description: "Search BetterMaddela for a service, an office, a page or a barangay of Maddela, Quirino.",
};

/** The page is built once; the words come from ?q= and the results are found in the browser. */
export default function SearchPage() {
  const contacts = getRecord<{ offices: { office: string; details: string }[] }>("maddela-lgu-office-contacts-2023");
  const email = contacts.data.offices.find(({ office }) => office === "Office of the Municipal Mayor")?.details.match(/[\w.+-]+@[\w.-]+\.[a-z]+/i)?.[0];
  return <SearchView index={buildSearchIndex()} mayor={email ? { email, reviewBy: contacts.nextReviewOn } : undefined} />;
}
