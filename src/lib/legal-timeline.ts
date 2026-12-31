// Plain-language lines for the reviewed national laws, shared by the history
// timeline and the ordinances page.
export interface TimelineCopy {
  label: string;
  sentence: string;
}

export const TIMELINE_COPY: Record<string, TimelineCopy> = {
  "legal-eo-368-1950": {
    label: "Nueva Vizcaya municipalities reorganized",
    sentence:
      "Names Maddela among ten reorganized municipalities and defines its historical boundary.",
  },
  "legal-ra-4734-1966": {
    label: "Subprovince of Quirino created",
    sentence:
      "Includes Maddela in the newly created Subprovince of Quirino within Nueva Vizcaya.",
  },
  "legal-ra-5554-1969": {
    label: "Subprovince municipality list amended",
    sentence:
      "Amends the subprovince law; Maddela stays listed alongside Diffun, Saguday, Aglipay, and Cabarroguis.",
  },
  "legal-ra-6394-1971": {
    label: "Quirino becomes a regular province",
    sentence:
      "Separates Quirino from Nueva Vizcaya as a regular province, subject to a favorable plebiscite.",
  },
  "legal-bp-345-1983": {
    label: "Nagtipunan separated from Maddela",
    sentence:
      "Barangays then within Maddela are separated and constituted into the Municipality of Nagtipunan.",
  },
  "legal-bp-509-1983": {
    label: "Maddela High School gets a new name",
    sentence: "Makes it an agro-industrial school: the Maddela Agro-Industrial National High School.",
  },
  "legal-bp-533-1983": {
    label: "Maddela Municipal Hospital established",
    sentence: "Provides for a ten-bed hospital known as the Maddela Municipal Hospital.",
  },
  "legal-ra-7239-1992": {
    label: "Hospital bed capacity raised to 25",
    sentence:
      "Increases the stated bed capacity of Maddela Medicare Community Hospital from 10 to 25 beds.",
  },
  "legal-ra-8943-2000": {
    label: "The high school's annex becomes its own school",
    sentence: "Separates the Nagtipunan annex from the Maddela Agro-Industrial National High School, renamed in 1983.",
  },
  "legal-proc-779-2005": {
    label: "Protected landscape redrawn",
    sentence: "Takes areas with existing mining claims out of the Quirino Protected Landscape and changes its borders.",
  },
  "legal-ra-10230-2012": {
    label: "The Maddela institute joins Quirino State University",
    sentence: "Creates Quirino State University and makes the Maddela Institute of Technology part of it.",
  },
};

/**
 * The history page's five steps. Each names the reviewed laws behind it; the years and
 * any number in the sentence are read from those records on the page.
 */
export interface HistoryStep {
  title: string;
  /** Legal-instrument record ids, oldest first. */
  laws: string[];
  /** A milestone with no law record of its own, matched by the end of its period in the history profile. */
  profileYear?: string;
}

export const HISTORY_STEPS: HistoryStep[] = [
  { title: "One of ten Nueva Vizcaya towns", laws: ["legal-eo-368-1950"] },
  { title: "Part of Quirino", laws: ["legal-ra-4734-1966", "legal-ra-5554-1969", "legal-ra-6394-1971"] },
  { title: "Nagtipunan is formed", laws: ["legal-bp-345-1983"] },
  { title: "A protected landscape", laws: ["legal-proc-779-2005"], profileYear: "2004" },
  { title: "A state university", laws: ["legal-ra-10230-2012"] },
];
