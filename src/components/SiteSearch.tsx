"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent, type KeyboardEvent } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import type { SearchEntry } from "@/lib/search-index";

const MAX_RESULTS = 7;

const searchCopy = {
  en: {
    label: "Search BetterMaddela",
    placeholder: "Search a service, office or barangay",
    empty: "Nothing matches that yet.",
    browse: "Browse all services",
    results: (count: number) => `${count} ${count === 1 ? "result" : "results"}`,
    kinds: { service: "Service", page: "Page", barangay: "Barangay" },
  },
  fil: {
    label: "Maghanap sa BetterMaddela",
    placeholder: "Maghanap ng serbisyo, tanggapan o barangay",
    empty: "Wala pang tumutugma.",
    browse: "Tingnan ang lahat ng serbisyo",
    results: (count: number) => `${count} resulta`,
    kinds: { service: "Serbisyo", page: "Pahina", barangay: "Barangay" },
  },
} as const;

function findMatches(index: SearchEntry[], query: string) {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return index
    .filter((entry) => {
      const haystack = `${entry.label.en} ${entry.label.fil} ${entry.keywords}`.toLowerCase();
      return words.every((word) => haystack.includes(word));
    })
    .slice(0, MAX_RESULTS);
}

export function SiteSearch({
  index,
  id,
  autoFocus = false,
}: {
  index: SearchEntry[];
  id: string;
  autoFocus?: boolean;
}) {
  const { language } = useLanguage();
  const copy = searchCopy[language];
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const matches = useMemo(() => findMatches(index, query), [index, query]);
  const showPanel = open && query.trim() !== "";
  const listId = `${id}-results`;

  function go(entry: SearchEntry | undefined) {
    if (!entry) return;
    setOpen(false);
    router.push(entry.href);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (query.trim() === "") return;
    setOpen(true);
    go(matches[active] ?? matches[0]);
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
    setActive((current) => (current + step + matches.length) % matches.length);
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
            setActive(0);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
        />
      </div>
      <p className="sr-only" role="status">{showPanel ? copy.results(matches.length) : ""}</p>
      <div className="search-results" hidden={!showPanel}>
        <ul id={listId} role="listbox" aria-label={copy.label}>
          {matches.map((entry, position) => (
            <li
              key={entry.href}
              id={`${listId}-${position}`}
              role="option"
              aria-selected={position === active}
              className="search-result"
              onMouseDown={(event) => event.preventDefault()}
              onMouseEnter={() => setActive(position)}
              onClick={() => go(entry)}
            >
              {entry.label[language]} <span>{copy.kinds[entry.kind]}</span>
            </li>
          ))}
        </ul>
        {matches.length === 0 && (
          <p className="search-empty">
            {copy.empty} <Link className="text-link" href="/services">{copy.browse}</Link>
          </p>
        )}
      </div>
    </form>
  );
}
