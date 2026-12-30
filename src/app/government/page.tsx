import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { PeopleGrid, SplitBar } from "@/components/viz/charts";
import { Figure } from "@/components/viz/Figure";
import { getRecord } from "@/data/civic";
import { plainName } from "@/lib/names";
import { photo } from "@/lib/photos";

const termRecord = getRecord<{ leaders: { name: string; title: string }[] }>("maddela-officials-2025-term");
const exOfficioRecord = getRecord<{ seats: { role: string; name: string }[]; limitations: string }>("maddela-officials-exofficio-2026-report");
const electionRecord = getRecord<{
  registeredVoters: number; votersWhoVoted: number; turnoutPercent: number;
  mayor: { ballotName: string; votes: number; won: boolean }[];
}>("maddela-election-results-2025");
const oathRecord = getRecord("maddela-mayor-oath-photo-2020");
const oath = photo(oathRecord.id);
const barangayOfficialsRecord = getRecord<{ officials: { barangay: string; name: string }[] }>("maddela-barangay-officials-2026-dilg-bops");

export const metadata: Metadata = {
  title: "Government",
  description: "Who runs Maddela: the mayor, the vice mayor and the eight elected Sangguniang Bayan members, and how voters chose them in May 2025.",
};

const format = (value: number) => value.toLocaleString("en-PH");

export default function GovernmentPage() {
  const holder = (title: string) => termRecord.data.leaders.filter((leader) => leader.title === title).map((leader) => plainName(leader.name));
  const [mayor] = holder("Municipal Mayor");
  const [viceMayor] = holder("Municipal Vice Mayor");
  const council = holder("Sangguniang Bayan Member");
  const { registeredVoters, votersWhoVoted, turnoutPercent, mayor: race } = electionRecord.data;
  const [winner, second] = race;
  const runnerUp = plainName(second.ballotName).split(" ").reverse().join(" ");

  return (
    <>
      <PageHeader title="Who runs Maddela" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Government" }]} />

      <section className="section section--lead">
        <div className="container">
          <div className="town">
            <div className="town-lead">
              <img src={oath.file} alt={oath.alt} width={754} height={565} />
              <div>
                <p>Mayor</p>
                <h2>{mayor}</h2>
                <p>Runs the town: its offices, budget and projects</p>
                <p className="town-links">
                  <Link className="text-link" href="/budget">See the budget <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                  <Link className="text-link" href="/projects">See public works <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
                </p>
                <p className="fine">On the left, taking the oath on September 11, 2020. Photo by the Municipality of Maddela.</p>
              </div>
            </div>
            <div className="town-vice">
              <p>Vice mayor</p>
              <h2>{viceMayor}</h2>
              <p>Presiding officer, Sangguniang Bayan</p>
            </div>
            <div className="town-council">
              <h3>Sangguniang Bayan members elected May 12, 2025</h3>
              <ul>
                {council.map((name) => <li key={name}><strong>{name}</strong></li>)}
              </ul>
              <h3>Three more seats are added by law</h3>
              <p className="fine">Community-reported, awaiting official confirmation.</p>
              <ul>
                {exOfficioRecord.data.seats.map((seat) => (
                  <li key={seat.role} className="is-open"><strong>{seat.name}</strong><span>{seat.role}</span></li>
                ))}
              </ul>
            </div>
          </div>
          <p className="fine">
            The Sangguniang Bayan is the town council: it writes local laws and approves the budget. These are the winners of the May 12, 2025 election; we have not seen a newer
            official list. <Link href="/government/officials">See the votes</Link>
          </p>
          <Link className="text-link" href="/legislative">See town ordinances <i className="bi bi-arrow-right" aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container figs">
          <Figure title={<><span className="text-coral">{format(winner.votes - second.votes)}</span> votes decided who became mayor</>} note="Votes for mayor in May 2025, from Comelec results published by Rappler.">
            <SplitBar
              label={`Votes for mayor: ${mayor}, ${format(winner.votes)}; ${runnerUp}, ${format(second.votes)}.`}
              parts={[
                { label: mayor, value: winner.votes, tone: "river", text: format(winner.votes) },
                { label: runnerUp, value: second.votes, tone: "tint", text: format(second.votes) },
              ]}
            />
          </Figure>
          <Figure title={`${Math.round(turnoutPercent / 10)} in 10 registered voters voted`} note={`${format(votersWhoVoted)} of ${format(registeredVoters)} registered voters, May 2025.`}>
            <PeopleGrid filled={Math.round(turnoutPercent)} tone="forest" label={`${turnoutPercent} percent of registered voters voted in May 2025.`} />
          </Figure>
          <RecordMetaGroup records={[{ label: "elected officials", record: termRecord }, { label: "added Sangguniang Bayan seats", record: exOfficioRecord }, { label: "2025 election", record: electionRecord }, { label: "mayor’s photo", record: oathRecord }]} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head"><h2>Closer to home</h2></div>
          <div className="doors">
            {[
              ["/government/barangay-officials", "Barangay officials", `Search ${format(new Set(barangayOfficialsRecord.data.officials.map(({ barangay, name }) => `${barangay} ${name}`)).size)} names`],
              ["/barangays", "Barangay map", "Open any of the 32 barangays"],
              ["/contact#municipal", "Contact", "Email and hotlines"],
            ].map(([href, title, note]) => (
              <Link className="door" href={href} key={href}>
                <h3>{title} <i className="bi bi-arrow-right" aria-hidden="true" /></h3>
                <p>{note}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
