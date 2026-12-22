import { plainName } from "@/lib/names";

export interface ListedOfficial {
  position: string;
  termOrdinal: string | null;
  name: string;
  email: string | null;
  telephone: string | null;
}

const ORDER = ["Barangay Secretary", "Barangay Treasurer", "SK Secretary", "SK Treasurer"];

function People({ people, role }: { people: ListedOfficial[]; role?: boolean }) {
  return (
    <ul className="names">
      {people.map((entry) => (
        <li key={`${entry.position}-${entry.name}`}>
          <strong>{plainName(entry.name)}</strong>
          {role && <span>{entry.position.replace("SK Member", "Member").replace("SK Chairperson", "Chairperson")}</span>}
        </li>
      ))}
    </ul>
  );
}

/** Captain first, then the council. Youth council and appointed staff open on request. */
export function BarangayPeople({ officials }: { officials: ListedOfficial[] }) {
  const captain = officials.find((entry) => entry.position === "Punong Barangay");
  const council = officials.filter((entry) => entry.position === "Sangguniang Barangay Member");
  const youth = officials.filter((entry) => entry.position === "SK Chairperson" || entry.position === "SK Member")
    .sort((a, b) => a.position.localeCompare(b.position));
  const staff = officials.filter((entry) => ORDER.includes(entry.position))
    .sort((a, b) => ORDER.indexOf(a.position) - ORDER.indexOf(b.position));
  const phones = [...new Set(officials.map((entry) => entry.telephone).filter(Boolean))] as string[];
  return (
    <div className="chain">
      {captain && (
        <div className="chain-lead">
          <h3>{plainName(captain.name)}</h3>
          <p>Punong barangay, or barangay captain{captain.termOrdinal && `, ${captain.termOrdinal} term`}</p>
          {captain.email && <p><a href={`mailto:${captain.email}`}>{captain.email}</a></p>}
          {phones.length === 1 && <p>Barangay office <a href={`tel:${phones[0]}`}>{phones[0]}</a></p>}
        </div>
      )}
      <div>
        {council.length > 0 && <><h3>Barangay council</h3><People people={council} /></>}
        {youth.length > 0 && (
          <details className="disclose row ledger-fold">
            <summary><h3>Youth council (SK)</h3><span className="fine">{youth.length} listed</span></summary>
            <People people={youth} role />
          </details>
        )}
        {staff.length > 0 && (
          <details className="disclose row ledger-fold">
            <summary><h3>Appointed staff</h3><span className="fine">{staff.length} listed</span></summary>
            <People people={staff} role />
          </details>
        )}
      </div>
    </div>
  );
}
