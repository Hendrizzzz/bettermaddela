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

export interface BudgetStageCitation {
  document: string;
  page: number;
}

export interface BudgetComparisonLine {
  year: number;
  /** Short, in our words. The printed name stays in `printed`. */
  title: string;
  printed: string;
  kind: BudgetKind;
  /** Slugs of the barangays named in the budget or verified via DPWH RBIA. Empty when none. */
  places: string[];
  /** Proposed peso amount in the FY 2027 NEP, or null if absent (never 0 for absent). */
  nepAmount: number | null;
  /** Peso amount in House Bill No. 10858 (third reading), or null if absent. */
  houseAmount: number | null;
  /** Peso amount in the Senate third-reading version, or null if absent. */
  senateAmount: number | null;
  /** Peso amount in the Dec 23, 2026 Bicameral Conference Committee Report, or null if dropped/absent. */
  bicamAmount: number | null;
  /** Latest-stage amount (`bicamAmount`); null when dropped from the latest version (never 0 for absent). */
  amount: number | null;
  stageNote: string;
  /** Primary document ID for the latest printed stage where this line appeared. */
  document: string;
  /** 1-indexed PDF page number in `document`. */
  page: number;
  stageCitations: {
    nep: BudgetStageCitation | null;
    house: BudgetStageCitation | null;
    senate: BudgetStageCitation | null;
    bicam: BudgetStageCitation | null;
  };
}

export interface BudgetExclusion {
  title: string;
  /** Printed peso amount in the cited stage, or null when the document prints no per-item peso figure. */
  amount: number | null;
  reason: string;
  stage: string;
  /** Source ID in `src/data/civic/sources.json`. */
  source: string;
  page?: number;
}

export interface BudgetDraftMeta {
  asOf: string;
  stageLabel: string;
  limitations: string;
}

interface RawLine {
  year: number;
  title: string;
  printed: string;
  kind: BudgetKind;
  barangays: string[];
  amount: number;
  document: string;
  page: number;
}

interface RawDraftLine {
  year: number;
  title: string;
  printed: string;
  kind: BudgetKind;
  barangays: string[];
  nepAmount: number | null;
  houseAmount: number | null;
  senateAmount: number | null;
  bicamAmount: number | null;
  amount: number | null;
  stageNote: string;
  document: string;
  page: number;
  stageCitations: {
    nep: BudgetStageCitation | null;
    house: BudgetStageCitation | null;
    senate: BudgetStageCitation | null;
    bicam: BudgetStageCitation | null;
  };
}

interface BudgetData {
  items: RawLine[];
  limitations: string;
}

interface DraftBudgetData {
  asOf: string;
  stageLabel: string;
  items: RawDraftLine[];
  exclusions: BudgetExclusion[];
  limitations: string;
}

export const enactedBudget = getRecord<BudgetData>("national-budget-maddela-2020-2026");
export const nextBudget = getRecord<DraftBudgetData>("national-budget-maddela-2027-draft");

const toLine = ({ year, title, kind, barangays, amount }: RawLine): BudgetLine => ({
  year,
  title,
  kind,
  places: barangays.map(slugify),
  amount,
});

export const enactedLines: BudgetLine[] = enactedBudget.data.items.map(toLine);

/** Active latest-stage (Bicameral Report) 2027 lines only; lines dropped in Bicam (`amount === null`) are omitted from coin piles and shown in `nextBudgetComparison`. */
export const nextLines: BudgetLine[] = nextBudget.data.items
  .filter((item): item is RawDraftLine & { amount: number } => item.amount !== null)
  .map(({ year, title, kind, barangays, amount }) => ({
    year,
    title,
    kind,
    places: barangays.map(slugify),
    amount,
  }));

export const nextBudgetComparison: BudgetComparisonLine[] = nextBudget.data.items.map(
  ({
    year,
    title,
    printed,
    kind,
    barangays,
    nepAmount,
    houseAmount,
    senateAmount,
    bicamAmount,
    amount,
    stageNote,
    document,
    page,
    stageCitations,
  }) => ({
    year,
    title,
    printed,
    kind,
    places: barangays.map(slugify),
    nepAmount,
    houseAmount,
    senateAmount,
    bicamAmount,
    amount,
    stageNote,
    document,
    page,
    stageCitations,
  }),
);

export const nextBudgetExclusions: BudgetExclusion[] = nextBudget.data.exclusions;

export const nextBudgetMeta: BudgetDraftMeta = {
  asOf: nextBudget.data.asOf,
  stageLabel: nextBudget.data.stageLabel,
  limitations: nextBudget.data.limitations,
};
