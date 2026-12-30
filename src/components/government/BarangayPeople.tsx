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
