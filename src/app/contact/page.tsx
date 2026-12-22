import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { WhereMap } from "@/components/maps/WhereMap";
import { RecordMeta } from "@/components/RecordMeta";
import { getRecord, getSource, type CivicRecord } from "@/data/civic";

const psaSource = getSource("psa-psgc-maddela");
const postalSource = getSource("phlpost-zip-code-locator");

interface OfficeContactsData {
  scope: string;
  publishedBy: string;
  archivedOn: string;
  offices: { office: string; details: string }[];
  limitations: string;
}

interface EmergencyHotlinesData {
  scope: string;
  retrievedOn: string;
  entries: { service: string; details: string; basis: string }[];
  limitations: string;
}

interface ProvincialContactsData {
  scope: string;
  retrievedOn: string;
  entries: { office: string; details: string }[];
  limitations: string;
}

interface NationalContactsData {
  scope: string;
  retrievedOn: string;
  entries: { office: string; details: string; address?: string }[];
  limitations: string;
}

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Published contact directory for Maddela offices, emergency and safety lines, provincial and national agencies, with the date each was retrieved.",
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" })
    .format(new Date(`${value}T00:00:00+08:00`));
}

const LINKABLE =
  /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|facebook\.com\/[\w.]+|\+63[\s-]?\d{3}[\s-]\d{3}[\s-]\d{4}|\(\+63 \d\) \d{4}-\d{4}|\(\+63 \d{3}\) \d{3}-\d{4}|\(0\d{2}\)\s?\d{3}-\d{4}|\b0\d{3}\s\d{3}\s\d{4}\b)/g;

/** Turns the emails, full phone numbers and page link in a printed line into links. */
function ContactText({ text }: { text: string }) {
  return (
    <>
      {text.split(LINKABLE).map((part, index) => {
        if (index % 2 === 0) return part;
        if (part.includes("@")) return <a key={index} href={`mailto:${part}`}>{part}</a>;
        if (part.startsWith("facebook.com")) {
          return <a key={index} href={`https://www.${part}`} target="_blank" rel="noopener noreferrer">{part}</a>;
        }
        return <a key={index} href={`tel:${part.replace(/[^\d+]/g, "")}`}>{part}</a>;
      })}
    </>
  );
}

function Directory({
  title,
  note,
  entries,
  record,
  children,
}: {
  title: string;
  note: string;
  entries: { office: string; details: string; address?: string }[];
  record: CivicRecord;
  children?: ReactNode;
}) {
  return (
    <section className="directory" aria-label={title}>
      <div className="directory-intro">
        <h2>{title}</h2>
        <p className="fine">{note}</p>
        {children}
        <RecordMeta record={record} />
      </div>
      <dl>
        {entries.map((entry) => (
          <div className="entry" key={entry.office}>
            <dt>{entry.office}</dt>
            <dd>
              {entry.details.split("; ").map((line) => (
                <span className="entry-line" key={line}><ContactText text={line.replace(/^[a-z]+(?=[ /])/, (word) => word.charAt(0).toUpperCase() + word.slice(1))} /></span>
              ))}
              {entry.address && <span className="entry-line">{entry.address}</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export default function ContactPage() {
  const municipal = getRecord<OfficeContactsData>("maddela-lgu-office-contacts-2023");
  const hotlines = getRecord<EmergencyHotlinesData>("national-emergency-hotlines-2026");
  const provincial = getRecord<ProvincialContactsData>("quirino-provincial-contacts-2026");
  const national = getRecord<NationalContactsData>("national-agency-contacts-2026");

  return (
    <>
      <PageHeader
        title="Who to call"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Contact" }]}
      />

      <section className="section section--lead" aria-labelledby="emergency-heading">
        <div className="container">
          <h2 className="sr-only" id="emergency-heading">Emergency hotlines</h2>
          <div className="sos">
            {hotlines.data.entries.map((entry) => (
              <a key={entry.service} href={`tel:${entry.details}`}>
                <span>{entry.service}</span>
                <strong>{entry.details}</strong>
              </a>
            ))}
          </div>
          <div className="note">
            <h3>Call 911 for police, fire and rescue</h3>
            <p>
              Direct numbers for Maddela&apos;s police, fire and rescue teams are not confirmed, so they are left out. This
              website cannot take emergency calls.
            </p>
          </div>
          <RecordMeta record={hotlines} />
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <Directory
            title="Municipal offices"
            note="Only the mayor&apos;s office email appears in a recent government paper. Older phone numbers were removed because we could not confirm them."
            entries={municipal.data.offices}
            record={municipal}
          >
            <WhereMap near label="Map with Barangay Poblacion Norte lit. The municipal hall is there." spots={[{ slug: "poblacion-norte", text: "Poblacion Norte" }]} />
          </Directory>
          <Directory
            title="Province of Quirino"
            note={`From the province’s own pages, ${formatDate(provincial.data.retrievedOn)}.`}
            entries={provincial.data.entries}
            record={provincial}
          />
          <Directory
            title="National agencies"
            note={`From agency pages, ${formatDate(national.data.retrievedOn)}. These are regional or national offices.`}
            entries={national.data.entries}
            record={national}
          />
        </div>
      </section>

      <section className="section section--wash" id="corrections">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Found a mistake?</h2>
              <p>
                Tell the volunteers through the public issue tracker. Do not post private records or emergency
                requests there.
              </p>
            </div>
            <a className="btn btn-primary" href="https://github.com/Hendrizzzz/bettermaddela/issues" target="_blank" rel="noopener noreferrer">
              Report a correction <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </a>
          </div>
          <p className="fine">
            Checking a figure yourself? See the{" "}
            <a href={psaSource.url} target="_blank" rel="noopener noreferrer">PSA record for Maddela</a>, the{" "}
            <a href={postalSource.url} target="_blank" rel="noopener noreferrer">PHLPost ZIP code locator</a> or{" "}
            <Link href="/sources">all our sources</Link>.
          </p>
        </div>
      </section>
    </>
  );
}
