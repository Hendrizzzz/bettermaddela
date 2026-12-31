import type { CSSProperties } from "react";
import type { Metadata } from "next";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { Checked, PageSources } from "@/components/PageSources";
import { VoteBars, namedRows } from "@/components/government/VoteBars";
import { getRecord } from "@/data/civic";
import { plainName } from "@/lib/names";

interface Vote { ballotName: string; votes: number; won: boolean }
const termRecord = getRecord<{ leaders: { name: string; title: string; evidenceContext: string }[]; limitations: string }>("maddela-officials-2025-term");
const electionRecord = getRecord<{ electionDate: string; councilors: Vote[] }>("maddela-election-results-2025");

export const metadata: Metadata = {
  title: "Sangguniang Bayan votes, May 2025",
  description: "How many votes each candidate for the Maddela Sangguniang Bayan received in May 2025, and how the names of the winners were checked.",
};

const format = (value: number) => value.toLocaleString("en-PH");

export default function OfficialsPage() {
  const members = termRecord.data.leaders.filter((leader) => leader.title === "Sangguniang Bayan Member").map((leader) => plainName(leader.name));
  const { councilors, electionDate } = electionRecord.data;
  const rows = namedRows(councilors, members);
  const seats = councilors.filter((entry) => entry.won).length;
  const [top] = rows;
  const lastIn = rows[seats - 1];
  const firstOut = rows[seats];
  const month = new Date(`${electionDate}T00:00:00+08:00`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "Asia/Manila" });

  return (
    <>
      <PageHeader
        title="How the Sangguniang Bayan was elected"
        description={`Votes for the Sangguniang Bayan members of Maddela, ${month}, and how we checked who won.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Government", href: "/government" }, { label: "Sangguniang Bayan votes" }]}
        kpis={[
          { value: seats, label: `Seats filled by the ${month} vote` },
          { value: councilors.length, label: "Candidates on the ballot" },
          { value: format(top.votes), label: `Most votes, ${top.name}` },
          ...(firstOut ? [{ value: format(lastIn.votes - firstOut.votes), label: `Votes between the last seat and the next candidate` }] : []),
        ]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="rise">Votes for each candidate</h2>
              <p>Unofficial count: Comelec server figures published by Rappler, with all precincts reporting.</p>
            </div>
          </div>
          <div className="gov-panel">
            <VoteBars rows={rows} seats={seats} />
          </div>
        </div>
      </section>

      <section className="section section--wash" data-r="">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="rise">How we checked the names</h2>
              <p>
                We matched the {month} results with Comelec&apos;s 2022 candidate list. A full name appears only where both agree. We have not seen
                Comelec&apos;s signed certificate for Maddela.
              </p>
            </div>
          </div>
          <ul className="gov-checks">
            {termRecord.data.leaders.map((leader, index) => (
              <li key={leader.name} className="rise" style={{ "--i": index } as CSSProperties}>
                <h3>{plainName(leader.name)}</h3>
                <p className="gov-role">{leader.title.replace(/ Member$/, " member")}</p>
                <p>{leader.evidenceContext}</p>
              </li>
            ))}
          </ul>
          <Checked records={[termRecord, electionRecord]} />
        </div>
      </section>

      <NextSteps
        items={[
          { href: "/government", title: "Municipal government", text: "Municipal Mayor, Municipal Vice Mayor and the Sangguniang Bayan" },
          { href: "/legislative", title: "Ordinances", text: "What the Sangguniang Bayan has passed" },
          { href: "/faq#wrong", title: "Is a name wrong?", text: "Send the correct name and a source" },
        ]}
      />

      <PageSources records={[{ label: "Elected officials", record: termRecord }, { label: "May 2025 election", record: electionRecord }]}>
        <p>{termRecord.data.limitations}</p>
      </PageSources>
    </>
  );
}
