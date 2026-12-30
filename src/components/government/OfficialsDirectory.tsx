"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { plainName } from "@/lib/names";
import { search, wordsOf } from "@/lib/search-match";

export interface DirectoryEntry {
  name: string;
  position: string;
  bucket: "pb" | "sb" | "sk" | "officer";
  termOrdinal: string | null;
  email: string | null;
  telephone: string | null;
}

export interface DirectoryGroup {
  barangay: string;
  slug: string;
  entries: DirectoryEntry[];
  /** The only number listed there, and the same for most of the officials, so not one person's own. */
  officeLine: string | null;
}

type RoleFilter = "all" | "pb" | "sb" | "sk" | "officer";

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All positions" },
  { value: "pb", label: "Punong Barangay" },
  { value: "sb", label: "Sangguniang Barangay members" },
  { value: "sk", label: "Sangguniang Kabataan (SK)" },
  { value: "officer", label: "Secretaries and treasurers" },
];

/** What people call each seat, besides the name the DILG list prints. "skkagawad" is found by "sk kagawad" but not by "kagawad". */
const SEAT_WORDS: Record<string, string> = {
  "Punong Barangay": "captain kapitan chairman",
  "Sangguniang Barangay Member": "kagawad council member councilor konsehal",
  "SK Chairperson": "chairman youth council kabataan",
  "SK Member": "youth kabataan skkagawad youthcouncil",
  "Barangay Secretary": "kalihim",
  "Barangay Treasurer": "ingat-yaman",
  "SK Secretary": "youth kabataan kalihim",
  "SK Treasurer": "youth kabataan ingat-yaman",
};

/** The link needs the country code to work from abroad; the page shows the number as listed. */
const dial = (number: string) => `tel:${number.replace(/[^\d+]/g, "").replace(/^0/, "+63")}`;

interface Row { entry: DirectoryEntry; group: DirectoryGroup }

/** One person's line: the name as listed, and any contact the list gives them. A shared barangay office number is shown once, under the table. */
function NameCell({ entry, group }: Row) {
  const telephone = group.officeLine ? null : entry.telephone;
  return (
    <td>
      {plainName(entry.name)}
      {(entry.email || telephone) && (
        <span className="gov-dir-contact">
          {entry.email && <a href={`mailto:${entry.email}`}>{entry.email}</a>}
          {telephone && <a href={dial(telephone)}>{telephone}</a>}
        </span>
      )}
    </td>
  );
}

export function OfficialsDirectory({ groups, totalCount, initial }: { groups: DirectoryGroup[]; totalCount: number; initial: string }) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [selected, setSelected] = useState(initial);
  const [contactOnly, setContactOnly] = useState(false);
  const field = useRef<HTMLInputElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  // The site search hands over the name it could not find; a barangay page can hand over its barangay.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("name");
    const barangay = params.get("barangay");
    if (name) setQuery(name);
    if (barangay && groups.some((group) => group.slug === barangay)) setSelected(barangay);
  }, [groups]);

  const everyone = useMemo(() => groups.flatMap((group) => group.entries.map((entry) => ({
    item: { entry, group },
    words: wordsOf(`${plainName(entry.name)} barangay ${group.barangay} ${entry.position} ${SEAT_WORDS[entry.position] ?? ""}`),
  }))), [groups]);

  const searching = query.trim() !== "" || role !== "all" || contactOnly;
  const { rows, exact } = useMemo(() => {
    const { found, exact } = search(everyone, query);
    return {
      exact,
      rows: found.map(({ item }) => item).filter(({ entry }) =>
        (role === "all" || entry.bucket === role) && (!contactOnly || Boolean(entry.email || entry.telephone))),
    };
  }, [everyone, query, role, contactOnly]);
  const people = new Set(rows.map(({ entry, group }) => `${group.slug} ${entry.name}`)).size;
  const group = groups.find((item) => item.slug === selected) ?? groups[0];

  function clearFilters() {
    setQuery("");
    setRole("all");
    setContactOnly(false);
    field.current?.focus({ preventScroll: true });
  }

  function choose(slug: string) {
    setSelected(slug);
    setQuery("");
    setRole("all");
    setContactOnly(false);
    // On a phone the table sits below the list, so take the reader to it.
    requestAnimationFrame(() => {
      if (matchMedia("(max-width: 900px)").matches) heading.current?.scrollIntoView({ block: "start" });
    });
  }

  return (
    <div className="gov-dir">
      <aside className="gov-dir-side" aria-label="Find an official">
        <label className="gov-field-label" htmlFor="dir-q">Find a name or barangay</label>
        <input
          id="dir-q"
          ref={field}
          className="gov-input"
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Type a name"
          aria-describedby="dir-status"
        />
        <label className="gov-field-label" htmlFor="dir-role">Position</label>
        <select id="dir-role" className="gov-input" value={role} onChange={(event) => setRole(event.target.value as RoleFilter)}>
          {ROLE_FILTERS.map((filter) => <option key={filter.value} value={filter.value}>{filter.label}</option>)}
        </select>
        <label className="check gov-dir-check">
          <input type="checkbox" checked={contactOnly} onChange={(event) => setContactOnly(event.target.checked)} />
          Only with a published contact
        </label>
        <label className="gov-field-label gov-dir-pick-label" htmlFor="dir-barangay">Barangay</label>
        <select id="dir-barangay" className="gov-input gov-dir-pick" value={group.slug} onChange={(event) => choose(event.target.value)}>
          {groups.map((item) => <option key={item.slug} value={item.slug}>{item.barangay}</option>)}
        </select>
        <ul className="gov-dir-list" aria-label={`All ${groups.length} barangays`}>
          {groups.map((item) => (
            <li key={item.slug}>
              <button type="button" aria-pressed={!searching && item.slug === group.slug} onClick={() => choose(item.slug)}>{item.barangay}</button>
            </li>
          ))}
        </ul>
      </aside>

      <div className="gov-dir-main">
        <p id="dir-status" className="sr-only" aria-live="polite">
          {searching
            ? `${people.toLocaleString("en-PH")} of ${totalCount.toLocaleString("en-PH")} officials found${!exact && people > 0 ? ", close spellings" : ""}.`
            : `${group.barangay}: ${new Set(group.entries.map((entry) => entry.name)).size} officials.`}
        </p>
        {searching ? (
          <>
            <div className="gov-dir-head">
              <h2 ref={heading} tabIndex={-1}>{people === 0 ? "No match" : `${people.toLocaleString("en-PH")} ${people === 1 ? "official" : "officials"} found`}</h2>
              <button type="button" className="gov-more" onClick={clearFilters}>Clear search</button>
            </div>
            {!exact && people > 0 && <p className="fine">No exact match, so these are close spellings.</p>}
            {rows.length === 0 ? (
              <div className="gov-dir-empty">
                <p>No listed official matches. Check the spelling, try the surname only, or pick a barangay from the list.</p>
                <p className="fine">Seats missing from the DILG list are left out, not shown as vacant. <Link href="/faq#wrong">Tell us about a missing name</Link>.</p>
              </div>
            ) : (
              <table className="gov-tbl">
                <thead><tr><th scope="col">Name</th><th scope="col">Position</th><th scope="col">Barangay</th><th scope="col">Term</th></tr></thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={`${row.group.slug}-${row.entry.name}-${row.entry.position}`} className={row.entry.bucket === "pb" ? "is-lead" : undefined}>
                      <NameCell {...row} />
                      <td>{row.entry.position}</td>
                      <td><Link href={`/government/barangays/${row.group.slug}`}>{row.group.barangay}</Link></td>
                      <td>{row.entry.termOrdinal ?? ""}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        ) : (
          <>
            <div className="gov-dir-head">
              <h2 ref={heading} tabIndex={-1}>{group.barangay}</h2>
              <Link className="gov-more" href={`/government/barangays/${group.slug}`}>Open barangay page <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
            </div>
            <table className="gov-tbl">
              <caption className="sr-only">Officials of {group.barangay}, as listed by DILG</caption>
              <thead><tr><th scope="col">Name</th><th scope="col">Position</th><th scope="col">Term</th></tr></thead>
              <tbody>
                {group.entries.map((entry) => (
                  <tr key={`${entry.name}-${entry.position}`} className={entry.bucket === "pb" ? "is-lead" : undefined}>
                    <NameCell entry={entry} group={group} />
                    <td>{entry.position}</td>
                    <td>{entry.termOrdinal ?? ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {group.officeLine && (
              <p className="gov-dir-office">Barangay office line, listed for most officials: <a href={dial(group.officeLine)}>{group.officeLine}</a></p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
