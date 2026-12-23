"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { BarangayPeople } from "@/components/government/BarangayPeople";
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
  { value: "pb", label: "Captains" },
  { value: "sb", label: "Barangay councils" },
  { value: "sk", label: "Youth councils" },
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
/** The words people use, the same on every page. */
const SEATS: Record<string, string> = {
  "Punong Barangay": "Captain",
  "Sangguniang Barangay Member": "Kagawad",
  "SK Chairperson": "Youth chairperson",
  "SK Member": "Youth council member",
  "SK Secretary": "Youth council secretary",
  "SK Treasurer": "Youth council treasurer",
};
const seat = (entry: DirectoryEntry) =>
  `${SEATS[entry.position] ?? entry.position}${entry.termOrdinal ? `, ${entry.termOrdinal} term` : ""}`;
const peopleIn = (entries: DirectoryEntry[]) => [...new Set(entries.map((entry) => entry.name))];

/** One person, with every seat the list gives them. */
function DirectoryPerson({ entries, office }: { entries: DirectoryEntry[]; office: boolean }) {
  const [entry] = entries;
  const email = entries.find((item) => item.email)?.email;
  const telephone = office ? null : entries.find((item) => item.telephone)?.telephone;
  return (
    <li className="found">
        <strong>{plainName(entry.name)}</strong>
        <span className="fine">{entries.map(seat).join("; ")}</span>
        {(email || telephone) && (
          <span className="contact-line">
            {email && <a href={`mailto:${email}`}>{email}</a>}
            {telephone && <a href={dial(telephone)}>{telephone}</a>}
          </span>
        )}
    </li>
  );
}

export function OfficialsDirectory({
  groups,
  totalCount,
  barangayCount,
  maps,
}: {
  groups: DirectoryGroup[];
  totalCount: number;
  barangayCount: number;
  maps?: Record<string, ReactNode>;
}) {
  const [query, setQuery] = useState("");
  const [role, setRole] = useState<RoleFilter>("all");
  const [barangay, setBarangay] = useState("all");
  const [contactOnly, setContactOnly] = useState(false);
  const field = useRef<HTMLInputElement>(null);

  // The site search hands over the name it could not find.
  useEffect(() => {
    const name = new URLSearchParams(window.location.search).get("name");
    if (name) setQuery(name);
  }, []);

  const everyone = useMemo(() => groups.flatMap((group) => group.entries.map((entry) => ({
    item: entry,
    words: wordsOf(`${plainName(entry.name)} barangay ${group.barangay} ${entry.position} ${SEAT_WORDS[entry.position] ?? ""}`),
  }))), [groups]);

  const { filtered, exact } = useMemo(() => {
    const { found, exact } = search(everyone, query);
    const hits = new Set(found.map(({ item }) => item));
    return {
      exact,
      filtered: groups
        .filter((group) => barangay === "all" || group.barangay === barangay)
        .map((group) => ({
          ...group,
          entries: group.entries.filter((entry) =>
            hits.has(entry) &&
            (role === "all" || entry.bucket === role) &&
            (!contactOnly || Boolean(entry.email || entry.telephone))),
        }))
        .filter((group) => group.entries.length > 0),
    };
  }, [everyone, groups, query, role, barangay, contactOnly]);

  const shownCount = filtered.reduce((sum, group) => sum + peopleIn(group.entries).length, 0);
  // A search shows the people it found. Without one, a barangay shows its whole council.
  const searching = query.trim() !== "" || role !== "all" || contactOnly;
  const hasFilters = query.trim() !== "" || role !== "all" || barangay !== "all" || contactOnly;

  function clearFilters() {
    field.current?.focus({ preventScroll: true });
    setQuery("");
    setRole("all");
    setBarangay("all");
    setContactOnly(false);
  }

  const leadBySlug = new Map(
    groups.map((group) => [group.slug, group.entries.find((entry) => entry.bucket === "pb")?.name]),
  );

  return (
    <div>
      <div className="dir-tools" role="group" aria-label="Directory filters">
        <div className="field">
          <i className="bi bi-search" aria-hidden="true" />
          <input
            ref={field}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search a name or barangay"
            aria-label="Search officials by name, barangay, or position"
          />
        </div>
        <div className="field">
          <select value={barangay} onChange={(event) => setBarangay(event.target.value)} aria-label="Filter by barangay">
            <option value="all">All {barangayCount} barangays</option>
            {groups.map((group) => (
              <option key={group.slug} value={group.barangay}>{group.barangay}</option>
            ))}
          </select>
        </div>
        <div className="field">
          <select value={role} onChange={(event) => setRole(event.target.value as RoleFilter)} aria-label="Filter by position">
            {ROLE_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>{filter.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="dir-status">
        <p aria-live="polite">
          {shownCount.toLocaleString("en-PH")} of {totalCount.toLocaleString("en-PH")} officials in {filtered.length}{" "}
          {filtered.length === 1 ? "barangay" : "barangays"}
          {!exact && shownCount > 0 && ". No exact match, so these are close spellings."}
        </p>
        {hasFilters && <button type="button" onClick={clearFilters}>Clear filters</button>}
        <label className="check">
          <input type="checkbox" checked={contactOnly} onChange={(event) => setContactOnly(event.target.checked)} />
          Only with a published contact
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="empty">
          <p>No listed official matches these filters.</p>
          <button type="button" className="btn btn-secondary" onClick={clearFilters}>Clear filters</button>
        </div>
      ) : (
        <div className="rows">
          {filtered.map((group) => (
            <details key={group.slug} className="row dir-group disclose" open={hasFilters}>
              <summary>
                <span className="dir-group-head">
                  {maps?.[group.slug]}
                  <h2>{group.barangay}</h2>
                  <span className="dir-lead">
                    {leadBySlug.get(group.slug) && (
                      <>{plainName(leadBySlug.get(group.slug)!)}<span>Captain</span></>
                    )}
                  </span>
                  <span className="fine">{peopleIn(group.entries).length} {searching ? "found" : "listed"}</span>
                </span>
              </summary>
              <div className="dir-body">
                {searching ? <ul className="dir-people">
                  {peopleIn(group.entries).map((name) => (
                    <DirectoryPerson key={name} entries={group.entries.filter((entry) => entry.name === name)} office={Boolean(group.officeLine)} />
                  ))}
                </ul> : <BarangayPeople officials={group.entries} place={{ slug: group.slug, name: group.barangay }} contacts="all" />}
                <p className="fine dir-end">
                  {searching && group.officeLine && (
                    <>Barangay office line <a href={dial(group.officeLine)}>{group.officeLine}</a>. </>
                  )}
                  <Link href={`/government/barangays/${group.slug}`}>Open the {group.barangay} profile</Link>
                </p>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}
