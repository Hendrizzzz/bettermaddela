import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { Bars } from "@/components/viz/charts";
import { getRecord } from "@/data/civic";
import { plainName } from "@/lib/names";

interface Vote { ballotName: string; votes: number; won: boolean }
const termRecord = getRecord<{ leaders: { name: string; title: string; evidenceContext: string }[]; limitations: string }>("maddela-officials-2025-term");
const electionRecord = getRecord<{ councilors: Vote[] }>("maddela-election-results-2025");

export const metadata: Metadata = {
  title: "Sangguniang Bayan votes, May 2025",
  description: "How many votes each elected member of the Maddela Sangguniang Bayan received in May 2025, and how the names were checked.",
};

export default function OfficialsPage() {
  const members = termRecord.data.leaders.filter((leader) => leader.title === "Sangguniang Bayan Member");
  const winners = electionRecord.data.councilors.filter((entry) => entry.won);
  const format = (value: number) => value.toLocaleString("en-PH");
  const top = winners[0];

  return (
    <>
      <PageHeader
        title="How the Sangguniang Bayan was elected"
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Government", href: "/government" }, { label: "Sangguniang Bayan votes" }]}
      />
      <section className="section section--lead">
        <div className="container figs">
          <section className="fig">
            <h2>{plainName(members[0].name)} got the most votes for the Sangguniang Bayan</h2>
            <div className="fig-body">
              <Bars
                label="Votes for the eight elected Sangguniang Bayan members"
                rows={winners.map((entry, index) => ({
                  key: entry.ballotName,
                  label: plainName(members[index].name),
                  value: entry.votes,
                  text: format(entry.votes),
                  tone: entry === top ? "coral" as const : "river" as const,
                }))}
              />
            </div>
            <p className="fig-note">Unofficial count: Comelec server figures published by Rappler, with all precincts reporting.</p>
          </section>
          <section className="fig">
            <h2>How we checked the names</h2>
            <div className="fig-body">
              <p>
                We matched the May 2025 results with Comelec’s 2022 candidate list. A full name appears only where both agree. We have not seen
                Comelec’s signed certificate for Maddela.
              </p>
              <details className="disclose disclose--inline fig-more">
                <summary>See the check for each name</summary>
                <ul className="rows disclose-body">
                  {termRecord.data.leaders.map((leader) => (
                    <li className="row who" key={leader.name}><h3>{plainName(leader.name)}</h3><p>{leader.evidenceContext}</p></li>
                  ))}
                </ul>
                <p className="fine">{termRecord.data.limitations}</p>
              </details>
            </div>
          </section>
          <RecordMetaGroup records={[{ label: "elected officials", record: termRecord }, { label: "2025 election", record: electionRecord }]} />
          <p><Link className="text-link" href="/legislative">See town ordinances <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
        </div>
      </section>
    </>
  );
}
