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
  const youthLead = of("SK Chairperson").map((person) => ({ person, role: words("Youth chairperson", term(person)), youthLead: true }));
  const phones = [...new Set(officials.map((entry) => entry.telephone).filter(Boolean))] as string[];
  const reachable = contacts === "all"
    ? officials.filter((entry) => entry.email || (entry.telephone && phones.length > 1))
    : officials.filter((entry) => entry.position === "Punong Barangay" && entry.email);
  const lead = captain && (
    <div>
      <p className="leader-name">{plainName(captain.name)}</p>
      <p>{words("Punong barangay (captain)", term(captain))}</p>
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
      <div className="leader-lists">
        <Names
          title="Barangay council"
          listed={[...of("Sangguniang Barangay Member").map((person) => ({ person, role: words("Kagawad", term(person)) })), ...youthLead, ...staff("Barangay Secretary", "Secretary"), ...staff("Barangay Treasurer", "Treasurer")]}
        />
        <Names
          title="Youth council (SK)"
          listed={[...youthLead, ...of("SK Member").map((person) => ({ person, role: words("Member", term(person)) })), ...staff("SK Secretary", "Secretary"), ...staff("SK Treasurer", "Treasurer")]}
        />
      </div>
      {(phones.length === 1 || reachable.length > 0) && (
        <ul className="leader-contacts">
          {phones.length === 1 && <li>Barangay office <a href={`tel:${phones[0]}`}>{phones[0]}</a></li>}
          {reachable.map((entry) => (
            <li key={`${entry.position}-${entry.name}`}>
              {plainName(entry.name)}{" "}
              {entry.email && <a href={`mailto:${entry.email}`}>{entry.email}</a>}{" "}
              {contacts === "all" && phones.length > 1 && entry.telephone && <a href={`tel:${entry.telephone}`}>{entry.telephone}</a>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
