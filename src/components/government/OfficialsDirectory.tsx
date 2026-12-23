"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { BarangayPeople } from "@/components/government/BarangayPeople";
import { plainName } from "@/lib/names";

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
  officeLine: string | null;
}

type RoleFilter = "all" | "pb" | "sb" | "sk" | "officer";

const ROLE_FILTERS: { value: RoleFilter; label: string }[] = [
  { value: "all", label: "All positions" },
  { value: "pb", label: "Punong Barangay" },
  { value: "sb", label: "Sangguniang Barangay" },
  { value: "sk", label: "Sangguniang Kabataan" },
  { value: "officer", label: "Appointed officers" },
];

function DirectoryPerson({ entry, telephone }: { entry: DirectoryEntry; telephone: string | null }) {
  return (
    <li className="found">
        <strong>{plainName(entry.name)}</strong>
        <span className="fine">
          {entry.position === "Sangguniang Barangay Member" ? "Council member" : entry.position}
          {entry.termOrdinal && `, ${entry.termOrdinal} term`}
        </span>
        {(entry.email || telephone) && (
          <span className="contact-line">
            {entry.email && <a href={`mailto:${entry.email}`}>{entry.email}</a>}
            {telephone && <a href={`tel:${telephone}`}>{telephone}</a>}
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return groups
      .filter((group) => barangay === "all" || group.barangay === barangay)
      .map((group) => ({
        ...group,
        entries: group.entries.filter(
          (entry) =>
            (role === "all" || entry.bucket === role) &&
            (!contactOnly || Boolean(entry.email || entry.telephone)) &&
            (!q ||
              entry.name.toLowerCase().includes(q) ||
              group.barangay.toLowerCase().includes(q) ||
              entry.position.toLowerCase().includes(q)),
        ),
      }))
      .filter((group) => group.entries.length > 0);
  }, [groups, query, role, barangay, contactOnly]);

  const shownCount = filtered.reduce((sum, group) => sum + group.entries.length, 0);
  // A search shows the people it found. Without one, a barangay shows its whole council.
  const searching = query.trim() !== "" || role !== "all" || contactOnly;
  const hasFilters = query.trim() !== "" || role !== "all" || barangay !== "all" || contactOnly;

  function clearFilters() {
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
                      <>{plainName(leadBySlug.get(group.slug)!)}<span>Punong Barangay</span></>
                    )}
                  </span>
                  <span className="fine">{group.entries.length} {searching ? "found" : "listed"}</span>
                </span>
              </summary>
              <div className="dir-body">
                {searching ? <ul className="dir-people">
                  {group.entries.map((entry) => (
                    <DirectoryPerson
                      key={`${entry.position}-${entry.name}`}
                      entry={entry}
                      telephone={group.officeLine ? null : entry.telephone}
                    />
                  ))}
                </ul> : <BarangayPeople officials={group.entries} place={{ slug: group.slug, name: group.barangay }} contacts="all" />}
                <p className="fine">
                  {searching && group.officeLine && (
                    <>Barangay office line <a href={`tel:${group.officeLine}`}>{group.officeLine}</a>. </>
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
