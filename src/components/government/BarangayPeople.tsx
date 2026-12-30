import Link from "next/link";
import { plainName } from "@/lib/names";

export interface ListedOfficial {
  position: string;
  termOrdinal: string | null;
  name: string;
  email: string | null;
  telephone: string | null;
}

interface Listed { person: ListedOfficial; role: string; youthLead?: boolean }

/** First names first, in order, so the list never looks like a ranking. */
const byName = (a: ListedOfficial, b: ListedOfficial) => plainName(a.name).localeCompare(plainName(b.name), "en-PH");
const term = (person: ListedOfficial) => person.termOrdinal && `${person.termOrdinal} term`;
const words = (...parts: (string | null)[]) => parts.filter(Boolean).join(", ");

/**
 * The number of the barangay office: the only one DILG lists there, and the
 * same for most of the officials. Any other number may be somebody's own.
 */
export function officeNumber(officials: ListedOfficial[]) {
  const listed = officials.flatMap((entry) => entry.telephone ?? []);
  return new Set(listed).size === 1 && listed.length > officials.length / 2 ? listed[0] : null;
}
const callable = (number: string) => `tel:${number.replace(/^0/, "+63")}`;

function Names({ title, listed }: { title: string; listed: Listed[] }) {
  if (listed.length === 0) return null;
  return (
    <section>
      <h3>{title}</h3>
      <ul>
        {listed.map(({ person, role, youthLead }) => (
          <li key={`${role}-${person.name}`} className={youthLead ? "is-both" : undefined}><strong>{plainName(person.name)}</strong> <span>{role}</span></li>
        ))}
      </ul>
    </section>
  );
}

/**
 * Who runs a barangay: the captain's name large, then everyone else by council.
 * Where the page does not show the place yet, the captain's name sits on the
 * barangay seen from space.
 */
export function BarangayPeople({ officials, place, contacts = "office" }: { officials: ListedOfficial[]; place?: { slug: string; name: string }; contacts?: "office" | "all" }) {
  const of = (position: string) => officials.filter((entry) => entry.position === position).sort(byName);
  const staff = (position: string, role: string) => of(position).map((person) => ({ person, role }));
  const [captain] = of("Punong Barangay");
  const youthLead = of("SK Chairperson").map((person) => ({ person, role: words("SK Chairperson", term(person)), youthLead: true }));
  const council = of("Sangguniang Barangay Member");
  // DILG lists one youth chairperson as a kagawad too. He is one person, so he is shown once.
  const twice = (person: ListedOfficial) => council.some((entry) => entry.name === person.name);
  const office = officeNumber(officials);
  const reachable = contacts === "all"
    ? officials.filter((entry) => entry.email || (entry.telephone && !office))
    : officials.filter((entry) => entry.position === "Punong Barangay" && entry.email);
  const lead = captain && (
    <div>
      <p className="leader-name">{plainName(captain.name)}</p>
      <p>{words("Punong Barangay (barangay captain)", term(captain))}</p>
    </div>
  );
  const reach = (
    <div className="leader-reach">
      {(office || reachable.length > 0) && (
        <ul className="leader-contacts">
          {office && <li>Barangay office <a href={callable(office)}>{office}</a></li>}
          {reachable.map((entry) => (
            <li key={`${entry.position}-${entry.name}`}>
              {plainName(entry.name)}{" "}
              {entry.email && <a href={`mailto:${entry.email}`}>{entry.email}</a>}{" "}
              {contacts === "all" && !office && entry.telephone && <a href={callable(entry.telephone)}>{entry.telephone}</a>}
            </li>
          ))}
        </ul>
      )}
      {contacts === "office" && !office && <p>No office number is published for this barangay. Ask at the barangay hall, or <Link href="/contact">see who else to call</Link>.</p>}
    </div>
  );
  return (
    <div className="leaders">
      {place ? (
        <figure className="leader-place">
          <img src={`/assets/images/satellite/barangay-${place.slug}.webp`} alt={`Barangay ${place.name} seen from space`} width={1080} height={720} loading="lazy" />
          {lead}
        </figure>
      ) : lead}
      {contacts === "office" && reach}
      <div className="leader-lists">
        <Names
          title="Sangguniang Barangay"
          listed={[
            ...council.filter((person) => !youthLead.some((entry) => entry.person.name === person.name)).map((person) => ({ person, role: words("Member", term(person)) })),
            ...youthLead.map((entry) => (twice(entry.person) ? { ...entry, role: "SK Chairperson, also listed as a member" } : entry)),
            ...staff("Barangay Secretary", "Secretary"), ...staff("Barangay Treasurer", "Treasurer")]}
        />
        <Names
          title="Sangguniang Kabataan (SK)"
          listed={[...youthLead, ...of("SK Member").map((person) => ({ person, role: words("Member", term(person)) })), ...staff("SK Secretary", "Secretary"), ...staff("SK Treasurer", "Treasurer")]}
        />
      </div>
      {council.length === 6 && <p className="fine">DILG lists six of the seven Sangguniang Barangay members.</p>}
      {contacts === "all" && reach}
    </div>
  );
}

function Person({ role, person, missing }: { role: string; person?: ListedOfficial; missing: string }) {
  return (
    <div className="brgy-person">
      <span>{role}</span>
      {person ? <b>{plainName(person.name)}</b> : <em>{missing}</em>}
      {person && term(person) && <span className="brgy-term">{term(person)}</span>}
    </div>
  );
}

/**
 * One barangay's elected officials and staff as the Local Government Code arranges them: the
 * Punong Barangay above the Sangguniang Barangay, the Sangguniang Kabataan and the staff. Only
 * names DILG lists are shown; a missing office says so and who to ask.
 */
export function BarangayCouncil({ officials, name, mayor }: { officials: ListedOfficial[]; name: string; mayor: { office: string; email: string | null } }) {
  const of = (position: string) => officials.filter((entry) => entry.position === position).sort(byName);
  const [captain] = of("Punong Barangay");
  const [youthLead] = of("SK Chairperson");
  // DILG lists one youth chairperson as a kagawad too. He is one person, so he is shown once, under the SK.
  const council = of("Sangguniang Barangay Member").filter((person) => person.name !== youthLead?.name);
  const alsoMember = youthLead && officials.some((entry) => entry.position === "Sangguniang Barangay Member" && entry.name === youthLead.name);
  const youth = [...of("SK Member").map((person) => ({ person, role: "Member" })), ...of("SK Secretary").map((person) => ({ person, role: "SK Secretary" })), ...of("SK Treasurer").map((person) => ({ person, role: "SK Treasurer" }))];
  const [treasurer] = of("Barangay Treasurer");
  const [secretary] = of("Barangay Secretary");
  const office = officeNumber(officials);
  const captainEmail = captain?.email;
  const ask = "Not in DILG’s list. Ask at the barangay hall.";

  if (officials.length === 0) {
    return (
      <p className="brgy-alert"><Alert /><span>DILG’s list names no officials for {name} yet. Ask at the barangay hall{mayor.email ? <>, or <a href={`mailto:${mayor.email}`}>email the {mayor.office}</a></> : null}.</span></p>
    );
  }
  return (
    <div className="council">
      <div className="council-top rise"><Person role="Punong Barangay (barangay captain)" person={captain} missing={ask} /></div>
      <svg className="council-lines" viewBox="0 0 800 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {/* A drawn line cannot be used here: Chrome measures a dash on a stretched, non-scaling stroke in screen units, so it stops short. */}
        <path className="fade" d="M400 0V20M133 20H667M133 20V40M400 20V40M667 20V40" />
      </svg>
      <div className="council-row">
        <section className="rise" style={{ "--i": 1 } as React.CSSProperties}>
          <h3>Sangguniang Barangay members (kagawad), {council.length} listed</h3>
          {council.length > 0 ? (
            <ul className="council-names">{council.map((person) => <li key={person.name}>{plainName(person.name)}{term(person) && <span className="sr-only">, {term(person)}</span>}</li>)}</ul>
          ) : <p className="council-missing">{ask}</p>}
          {council.length + (alsoMember ? 1 : 0) < 7 && <p className="fine">The Sangguniang Barangay has seven elected members. DILG lists {council.length + (alsoMember ? 1 : 0)}.</p>}
        </section>
        <section className="rise" style={{ "--i": 2 } as React.CSSProperties}>
          <h3>Sangguniang Kabataan (SK)</h3>
          <Person role="SK Chairperson" person={youthLead} missing={ask} />
          {alsoMember && <p className="fine">Also listed as a Sangguniang Barangay member.</p>}
          {youth.length > 0 ? (
            <details className="disclose disclose--inline council-more">
              <summary>{youth.filter((entry) => entry.role === "Member").length} SK members{youth.length > youth.filter((entry) => entry.role === "Member").length ? " and staff" : ""}</summary>
              <ul className="council-names">{youth.map(({ person, role }) => <li key={`${role}-${person.name}`}>{plainName(person.name)}{role !== "Member" && <span>, {role}</span>}</li>)}</ul>
            </details>
          ) : <p className="council-missing">No SK members are listed by DILG.</p>}
        </section>
        <section className="rise" style={{ "--i": 3 } as React.CSSProperties}>
          <h3>Barangay staff</h3>
          <Person role="Barangay Treasurer" person={treasurer} missing={ask} />
          <Person role="Barangay Secretary" person={secretary} missing={ask} />
        </section>
      </div>
      {office || captainEmail ? (
        <ul className="brgy-alert brgy-alert--reach">
          {office && <li>Barangay office <a href={callable(office)}>{office}</a></li>}
          {captain && captainEmail && <li>Punong Barangay {plainName(captain.name)} <a href={`mailto:${captainEmail}`}>{captainEmail}</a></li>}
        </ul>
      ) : (
        <p className="brgy-alert"><Alert /><span>No phone number for this barangay is published yet. {mayor.email ? <><a href={`mailto:${mayor.email}`}>Email the {mayor.office}</a> or visit</> : "Visit"} the barangay hall.</span></p>
      )}
    </div>
  );
}

function Alert() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </svg>
  );
}
