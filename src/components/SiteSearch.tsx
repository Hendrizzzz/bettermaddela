"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";
import { search, wholeWords, wordsOf } from "@/lib/search-match";

const MAX_RESULTS = 7;

const searchCopy = {
  en: {
    label: "Search BetterMaddela",
    placeholder: "Search a service, office or barangay",
    empty: "Nothing matches that yet.",
    browse: "Browse all services",
    person: "Looking for a barangay official?",
    lookup: "Search their names",
    choose: "Choose a result",
    results: (count: number) => `${count} ${count === 1 ? "result" : "results"}`,
    kinds: { service: "Service", page: "Page", barangay: "Barangay" },
  },
  fil: {
    label: "Maghanap sa BetterMaddela",
    placeholder: "Maghanap ng serbisyo o barangay",
    empty: "Wala pang tumutugma.",
    browse: "Tingnan ang lahat ng serbisyo",
    person: "May hinahanap na opisyal ng barangay?",
    lookup: "Hanapin ang pangalan",
    choose: "Pumili ng resulta",
    results: (count: number) => `${count} resulta`,
    kinds: { service: "Serbisyo", page: "Pahina", barangay: "Barangay" },
  },
} as const;

/** Words that show the reader is asking something, not typing a person's name. */
const NOT_A_NAME = new Set("ang ng sa mga may walang wala paano saan ano sino kailan magkano how where what who when the is for my cedula sedula".split(" "));
const couldBeName = (query: string) => {
  const words = query.trim().split(/\s+/);
  return words.length <= 4 && words.every((word) => /^\p{L}[\p{L}.'’-]+$/u.test(word) && !NOT_A_NAME.has(word.toLowerCase()));
};

/** `guess`: nothing has every word. `sure`: Enter may open the first answer without asking. */
function findMatches(index: SearchEntry[], query: string) {
  const pages = index.map((entry) => ({ item: entry, words: wordsOf(`${entry.label.en} ${entry.label.fil} ${entry.keywords}`) }));
  const { found, words, exact } = search(pages, query);
  // "may sunog dito": when no page has every word, offer the pages that have one of them.
  const long = words.filter((word) => word.length > 3);
  const close = found.length > 0 ? found : pages.filter((page) => page.item.kind !== "barangay" && long.some((word) => page.words.includes(word)));
  const entries = close.sort((a, b) => wholeWords(b, words) - wholeWords(a, words)).slice(0, MAX_RESULTS).map(({ item }) => item);
  const guess = !exact || found.length === 0;
  return { entries, guess, sure: !guess && words.every((word) => word.length > 3 || (word.length > 1 && wholeWords(close[0], [word]) > 0)) };
}

export function SiteSearch({
  index,
  id,
  autoFocus = false,
  onDone,
}: {
  index: SearchEntry[];
  id: string;
  autoFocus?: boolean;
  /** Called when a result is chosen, also when it is the page already open. */
  onDone?: () => void;
}) {
  const { language } = useLanguage();
  const copy = searchCopy[language];
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const { entries: matches, guess, sure } = useMemo(() => (query.trim() ? findMatches(index, query) : { entries: [], guess: false, sure: true }), [index, query]);
  const active = picked ?? (sure ? 0 : -1);
  const showPanel = open && query.trim() !== "";
  const listId = `${id}-results`;

  function go(entry: SearchEntry | undefined) {
    if (!entry) return;
    setOpen(false);
    onDone?.();
    const [path, hash] = entry.href.split("#");
    // On the page already open, only a real change of address tells the page which part was chosen.
    if (hash && window.location.pathname.replace(/\/$/, "") === path.replace(/\/$/, "")) window.location.hash = hash;
    else router.push(entry.href);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (query.trim() === "") return;
    // Nothing to suggest: the results page says so and offers the next places to look.
    if (matches.length === 0) {
      setOpen(false);
      onDone?.();
      router.push(`/search/?q=${encodeURIComponent(query.trim())}`);
      return;
    }
    setOpen(true);
    // A guess is shown first and opened only when it is chosen.
    if (active < 0) setPicked(0);
    else go(matches[active]);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && showPanel) {
      event.preventDefault();
      setOpen(false);
      return;
    }
    if ((event.key !== "ArrowDown" && event.key !== "ArrowUp") || matches.length === 0) return;
    event.preventDefault();
    setOpen(true);
    const step = event.key === "ArrowDown" ? 1 : -1;
    setPicked((Math.max(active, step > 0 ? -1 : 0) + step + matches.length) % matches.length);
  }

  return (
    <form
      className="search"
      role="search"
      onSubmit={handleSubmit}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <label className="sr-only" htmlFor={id}>{copy.label}</label>
      <div className="search-field">
        <i className="bi bi-search" aria-hidden="true" />
        <input
          id={id}
          type="search"
          role="combobox"
          autoComplete="off"
          autoFocus={autoFocus}
          aria-autocomplete="list"
          aria-expanded={showPanel && matches.length > 0}
          aria-controls={listId}
          aria-activedescendant={showPanel && matches[active] ? `${listId}-${active}` : undefined}
          placeholder={copy.placeholder}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPicked(null);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <p className="sr-only" role="status">{showPanel ? copy.results(matches.length) : ""}</p>
      <div className="search-results" hidden={!showPanel}>
        {!sure && matches.length > 0 && <p className="search-empty">{copy.choose}</p>}
        <ul id={listId} role="listbox" aria-label={copy.label}>
          {matches.map((entry, position) => (
            <li
              key={entry.href}
              id={`${listId}-${position}`}
              role="option"
              aria-selected={position === active}
              className="search-result"
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setPicked(position)}
              onClick={() => go(entry)}
            >
              {entry.label[language]} <span>{copy.kinds[entry.kind]}</span>
            </li>
          ))}
        </ul>
        {matches.length === 0 && (
          <p className="search-empty">
            {copy.empty} <Link className="text-link" href="/services" onClick={onDone}>{copy.browse}</Link>
          </p>
        )}
        {guess && couldBeName(query) && (
          <p className="search-empty">
            {copy.person} <a className="text-link" href={`/government/barangay-officials/?name=${encodeURIComponent(query.trim())}`}>{copy.lookup}</a>
          </p>
        )}
      </div>
    </form>
  );
}
