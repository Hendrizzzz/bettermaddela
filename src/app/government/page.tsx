import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { NextSteps } from "@/components/layout/NextSteps";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { VoteBars, namedRows } from "@/components/government/VoteBars";
import { getRecord } from "@/data/civic";
import { plainName } from "@/lib/names";
import { photo } from "@/lib/photos";

interface Ballot { ballotName: string; votes: number; won: boolean }
const termRecord = getRecord<{ leaders: { name: string; title: string }[] }>("maddela-officials-2025-term");
const exOfficioRecord = getRecord<{ seats: { role: string; formalTitle: string; name: string }[]; limitations: string }>("maddela-officials-exofficio-2026-report");
const electionRecord = getRecord<{ electionDate: string; registeredVoters: number; votersWhoVoted: number; mayor: Ballot[]; councilors: Ballot[] }>("maddela-election-results-2025");
const turnoutRecord = getRecord<{ series: { electionDate: string; turnoutPercent: number }[] }>("maddela-voter-turnout-2013-2025");
const oathRecord = getRecord("maddela-mayor-oath-photo-2020");
const oath = photo(oathRecord.id);
const barangayOfficialsRecord = getRecord<{ officials: { barangay: string; name: string; position: string }[] }>("maddela-barangay-officials-2026-dilg-bops");
const ordinanceRecord = getRecord<{ listed: number; entries: { year: number }[] }>("maddela-ordinance-list-1980-2020");

export const metadata: Metadata = {
  title: "Government",
  description: "Who runs Maddela: the Municipal Mayor, the Municipal Vice Mayor and the eight elected Sangguniang Bayan members, and how voters chose them in May 2025.",
};

const format = (value: number) => value.toLocaleString("en-PH");
const style = (i: number) => ({ "--i": i }) as CSSProperties;
const longDate = (iso: string) => new Date(`${iso}T00:00:00+08:00`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "Asia/Manila" });
/** "ABC President (ex-officio council member)" is shown as "ABC President": the group heading already says these seats are added by law. */
const seatTitle = (formal: string) => formal.replace(/\s*\(.*\)\s*$/, "");

export default function GovernmentPage() {
  const holder = (title: string) => termRecord.data.leaders.filter((leader) => leader.title === title).map((leader) => plainName(leader.name));
  const [mayor] = holder("Municipal Mayor");
  const [viceMayor] = holder("Municipal Vice Mayor");
  const members = holder("Sangguniang Bayan Member");
  const { registeredVoters, votersWhoVoted, electionDate, mayor: race, councilors } = electionRecord.data;
  const mayorRows = namedRows(race, [mayor]);
  const councilRows = namedRows(councilors, members);
  const seats = councilors.filter((entry) => entry.won).length;
  const gap = race[0].votes - race[1].votes;
  const elected = longDate(electionDate);
  const turnout = turnoutRecord.data.series.map((point) => ({ year: point.electionDate.slice(0, 4), percent: point.turnoutPercent }));
  const officials = barangayOfficialsRecord.data.officials;
  const people = new Set(officials.map(({ barangay, name }) => `${barangay} ${name}`)).size;
  const years = ordinanceRecord.data.entries.map((entry) => entry.year);

  return (
    <>
      <PageHeader
        title="Municipal government"
        description={`Officials elected on ${elected}, by votes counted on Comelec servers.`}
        breadcrumbs={[{ label: "Home", href: "/" }, { label: "Government" }]}
      />

      <section className="section" data-r="">
        <div className="container">
          <div className="gov-org">
            <div>
              <p className="gov-tag rise">Executive</p>
              <figure className="gov-mayor rise" style={style(1)}>
                <img src={oath.file} alt={oath.alt} width={754} height={565} />
                <figcaption>
                  <span className="gov-role">Municipal Mayor</span>
                  <b>{mayor}</b>
                  <span className="gov-cap">{oath.caption}. Photo: Municipality of Maddela.</span>
                </figcaption>
              </figure>
            </div>
            <div className="town-council">
              <p className="gov-tag rise">Legislative, Sangguniang Bayan</p>
              <div className="gov-vm rise" style={style(2)}>
                <span className="gov-role">Municipal Vice Mayor</span>
                <b>{viceMayor}</b>
                <span className="gov-cap">Presiding officer, Sangguniang Bayan</span>
              </div>
              <svg className="gov-lines" viewBox="0 0 800 48" preserveAspectRatio="none" aria-hidden="true">
                <path className="draw" pathLength={1} d="M400 0V24M100 24H700M100 24V48M300 24V48M500 24V48M700 24V48" />
              </svg>
              <h2 className="sr-only">Sangguniang Bayan members elected {elected}</h2>
              <ul className="gov-sb">
                {members.map((name, index) => (
                  <li key={name}><span className="gov-role">Member</span><b>{name}</b></li>
                ))}
              </ul>
              <h3 className="gov-exo-head">Three more seats are added by law</h3>
              <p className="gov-cap gov-exo-note">Community-reported, awaiting official confirmation.</p>
              <ul className="gov-sb gov-exo">
                {exOfficioRecord.data.seats.map((seat, index) => (
                  <li key={seat.role}>
                    <span className="gov-role">{seatTitle(seat.formalTitle)}</span>
                    <b>{seat.name}</b>
                    <span className="gov-cap">{seat.role}. Named by residents, not yet in an official record. <Link href="/faq#wrong">Have the record?</Link></span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <p className="fine gov-org-note">
            The Sangguniang Bayan is the municipality&apos;s legislative body: it passes ordinances and approves the budget. These are the winners of the {elected} election;
            we have not seen a newer official list.
          </p>
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>May 2025 election</h2>
              <p>Unofficial counts from Comelec servers, published by Rappler with all precincts in. Turnout is Comelec&apos;s own figure.</p>
            </div>
          </div>
          <div className="gov-grid2">
            <div className="gov-panel" data-r="">
              <h3 className="rise">Mayor</h3>
              <p className="gov-big rise" style={style(1)}><b data-count={gap}>{format(gap)}</b> votes apart</p>
              <VoteBars rows={mayorRows} tall />
              <h3 className="rise gov-panel-next">Voter turnout</h3>
              <p className="gov-sub">{format(votersWhoVoted)} of {format(registeredVoters)} registered voters voted in {electionDate.slice(0, 4)}.</p>
              <svg className="gov-viz" viewBox="0 0 560 230" role="img" aria-label={`Share of registered voters who voted: ${turnout.map((point) => `${point.year}, ${point.percent.toFixed(1)}%`).join("; ")}.`}>
                <line className="gov-axis" x1="0" x2="560" y1="196" y2="196" />
                {turnout.map((point, index) => {
                  const height = (point.percent / 100) * 160;
                  const x = 30 + index * 135;
                  return (
                    <g key={point.year}>
                      <rect className={`grow-y${index === turnout.length - 1 ? " is-now" : ""}`} style={style(index)} x={x} y={196 - height} width="90" height={height} rx="2" />
                      <text className="gov-val fade" style={style(index + 3)} x={x + 45} y={196 - height - 10} textAnchor="middle">{point.percent.toFixed(1)}%</text>
                      <text x={x + 45} y="220" textAnchor="middle">{point.year}</text>
                    </g>
                  );
                })}
              </svg>
            </div>
            <div className="gov-panel" data-r="">
              <h3 className="rise">Sangguniang Bayan</h3>
              <p className="gov-sub">{councilors.length} candidates for {seats} seats.</p>
              <VoteBars rows={councilRows} seats={seats} />
              <p className="gov-panel-more"><Link className="text-link" href="/government/officials">How we checked each name <i className="bi bi-arrow-right" aria-hidden="true" /></Link></p>
            </div>
          </div>
          <RecordMetaGroup records={[{ label: "elected officials", record: termRecord }, { label: "added Sangguniang Bayan seats", record: exOfficioRecord }, { label: "2025 election", record: electionRecord }, { label: "turnout since 2013", record: turnoutRecord }, { label: "Municipal Mayor’s photo", record: oathRecord }]} />
        </div>
      </section>

      <NextSteps
        items={[
          { href: "/government/barangay-officials", title: "Barangay officials", text: `Search ${format(people)} names, from Punong Barangay to SK` },
          { href: "/legislative", title: "Ordinances", text: `${format(ordinanceRecord.data.listed)} measures of the Sangguniang Bayan, ${Math.min(...years)} to ${Math.max(...years)}` },
          { href: "/contact#municipal", title: "Contact the municipality", text: "Office of the Municipal Mayor" },
        ]}
      />
    </>
  );
}
