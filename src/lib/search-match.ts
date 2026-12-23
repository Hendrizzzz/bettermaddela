const SMALL = new Set("a an the to of in for at on is are how what where who do i can my me we get ng sa ang mga ko ako po ba na ay si paano saan ano sino may ti iti".split(" "));
/** Short forms people type for the way names are written here. */
const LONG: Record<string, string> = { sto: "santo", sta: "santa", brgy: "barangay" };

/** Lower case, no accents, no apostrophes: "Governor’s", "Santo Niño" and "Cabua-an" become plain words. */
export const wordsOf = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").split(/[^a-z0-9]+/).filter(Boolean);

/** Spelling slips between two words: a letter missed, added, changed or swapped. Stops counting past `limit`. */
function slips(a: string, b: string, limit: number) {
  if (Math.abs(a.length - b.length) > limit) return limit + 1;
  let older: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], older[j - 2] + 1);
    }
    [older, last] = [last, row];
  }
  return last[b.length];
}

const near = (word: string, target: string) => {
  const limit = word.length >= 7 ? 2 : word.length >= 4 ? 1 : 0;
  return limit > 0 && slips(word, target, limit) <= limit;
};
const begins = (word: string, target: string) =>
  target.startsWith(word) || (LONG[word] !== undefined && target === LONG[word]) || (word.length > 4 && word.endsWith("s") && target === word.slice(0, -1));

export interface Searchable<T> { item: T; words: string[] }

/**
 * Every typed word must begin a word of the item, in any order. Close
 * spellings are tried only when nothing matches exactly. `exact` says which
 * of the two happened.
 */
export function search<T>(items: Searchable<T>[], query: string) {
  const all = wordsOf(query);
  const useful = all.filter((word) => !SMALL.has(word));
  const words = useful.length > 0 ? useful : all;
  if (words.length === 0) return { found: items, words, exact: true };
  const run = all.join("");
  const every = (hit: (word: string, target: string) => boolean) =>
    items.filter((entry) => words.every((word) => entry.words.some((target) => hit(word, target))));
  // "cabuaan" and "dela cruz" also find names written with a hyphen or a space.
  // The run must start where a word starts: "asawa" (spouse) is not in "pagasa warning".
  const joined = (entry: Searchable<T>) => run.length >= 5 && entry.words.some((_, start) => entry.words.slice(start).join("").startsWith(run));
  const exact = every(begins);
  const found = exact.length > 0 ? exact : items.filter(joined);
  if (found.length > 0) return { found, words, exact: true };
  return { found: every((word, target) => begins(word, target) || near(word, target)), words, exact: false };
}

/** Whole words beat words that only begin the same way. */
export const wholeWords = <T,>(entry: Searchable<T>, words: string[]) => words.filter((word) => entry.words.includes(word) || entry.words.includes(LONG[word])).length;
