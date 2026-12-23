import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMeta } from "@/components/RecordMeta";
import { Until } from "@/components/Until";
import { WhichHall } from "@/components/WhichHall";
import { getRecord } from "@/data/civic";
import { serviceCategories } from "@/lib/service-categories";

const voting = getRecord<{ registrationStart: string; registrationEnd: string; hours: string; localOffice: { email: string }; hearings: { applicationsFrom: string; applicationsTo: string }[] }>("national-voter-registration-2026-2027");
const longDate = (value: string) => new Intl.DateTimeFormat("en-PH", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Manila" }).format(new Date(`${value}T00:00:00+08:00`));

export const metadata: Metadata = {
  title: "Services",
  description: "Pick what you need to do in Maddela and see where to ask.",
};

export default function ServicesDirectoryPage() {
  return (
    <>
      <PageHeader title="What do you need to do?" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Services" }]} />
      <section className="section section--lead">
        <div className="container">
          <h2 className="sr-only">Services</h2>
          <div className="tiles tiles--big">
            {Object.entries(serviceCategories).map(([slug, category]) => (
              <Link href={`/services/${slug}`} className="tile" key={slug}>
                <i className={category.icon} aria-hidden="true" />
                <h3>{category.title}</h3>
              </Link>
            ))}
          </div>
          <p className="note">Fees, requirements and waiting times are not verified here yet. Ask the office before you go.</p>
        </div>
      </section>
      <section className="section section--wash">
        <div className="container">
          <div className="section-head"><h2>Which hall do you go to?</h2></div>
          <WhichHall />
        </div>
      </section>
      <section className="section" id="vote">
        <div className="container deadline">
          <i className="bi bi-calendar-check" aria-hidden="true" />
          <div>
            <Until date={voting.data.registrationEnd} after={<h2>Voter registration ended {longDate(voting.data.registrationEnd)}</h2>}>
            <h2>Register to vote until <span className="text-coral">{longDate(voting.data.registrationEnd)}</span></h2>
            <p>Go to the Comelec office in Maddela, {voting.data.hours.replace(" at local COMELEC offices and selected malls", "").replace(/\.$/, "")}.<Until from="2026-12-30" date="2027-01-04" before=" Sign-ups pause from December 30, 2026 to January 4, 2027."> Sign-ups are paused until January 4, 2027.</Until></p>
            </Until>
            <p>Questions: <a href={`mailto:${voting.data.localOffice.email}`}>{voting.data.localOffice.email}</a></p>
            <RecordMeta record={voting} />
          </div>
        </div>
      </section>
    </>
  );
}
