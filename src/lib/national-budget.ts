import { getRecord } from "@/data/civic";
import { slugify } from "@/lib/slugify";

export type BudgetKind = "road" | "flood" | "water" | "building";

export interface BudgetLine {
  year: number;
  /** Short, in our words. The printed name stays in the record. */
  title: string;
  kind: BudgetKind;
  /** Slugs of the barangays the budget names. Empty when it names none. */
  places: string[];
  amount: number;
}

interface RawLine { year: number; title: string; printed: string; kind: BudgetKind; barangays: string[]; amount: number; document: string; page: number }
interface BudgetData { items: RawLine[]; limitations: string }

export const enactedBudget = getRecord<BudgetData>("national-budget-maddela-2020-2026");
export const nextBudget = getRecord<BudgetData & { asOf: string }>("national-budget-maddela-2027-draft");

const toLine = ({ year, title, kind, barangays, amount }: RawLine): BudgetLine => ({ year, title, kind, places: barangays.map(slugify), amount });
export const enactedLines = enactedBudget.data.items.map(toLine);
export const nextLines = nextBudget.data.items.map(toLine);
