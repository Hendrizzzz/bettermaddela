import type { Metadata } from "next";
import Link from "next/link";
import PageHeader from "@/components/layout/PageHeader";
import { OrdinanceSearch } from "@/components/government/OrdinanceSearch";
import { RuleSign } from "@/components/government/RuleSign";
import { RecordMetaGroup } from "@/components/RecordMeta";
import { getRecord, getSource, records } from "@/data/civic";
import { TIMELINE_COPY } from "@/lib/legal-timeline";

export const metadata: Metadata = {
  title: "Ordinances",
  description: "Curfew, market days, videoke hours, helmets and other town rules of Maddela, plus a searchable list of ordinances from 1980 to July 2020.",
};

interface Rule { key: string; number: string; approved: string; heading: string; rule: string; exceptions?: string; sourceId: string }
interface Entry { number: string; year: number; title: string; url: string; note?: string }

const rulesRecord = getRecord<{ rules: Rule[] }>("maddela-daily-ordinances-2011-2020");
const listRecord = getRecord<{ entries: Entry[] }>("maddela-ordinance-list-1980-2020");
const { entries } = listRecord.data;
const ruleOf = (key: string) => rulesRecord.data.rules.find((rule) => rule.key === key)!;
const curfew = ruleOf("curfew");
const videoke = ruleOf("videoke");
const market = ruleOf("market");
const signs = rulesRecord.data.rules.filter((rule) => ![curfew, videoke, market].includes(rule));

const HOURS = ["6 pm", "8", "10", "12", "2", "4 am"];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const decades = [
  { label: "2010 to 2020", from: 2010, to: 2020 },
  { label: "2000 to 2009", from: 2000, to: 2009 },
  { label: "1990 to 1999", from: 1990, to: 1999 },
  { label: "1980 to 1989", from: 1980, to: 1989 },
].map((decade) => ({ ...decade, items: entries.filter(({ year }) => year >= decade.from && year <= decade.to) }));

/** Nearly every title starts with the same two words. Start the line with what the rule is about. */
const topic = (title: string) => {
  const rest = title.replace(/^(?:an ordinance|ordinance) (?=[a-z])/i, "");
  return rest.charAt(0).toUpperCase() + rest.slice(1);
};

const laws = records
  .filter((record) => record.type === "legal-instrument")
  .map((record) => {
    const data = record.data as { date?: string; approved?: string };
    const date = data.date ?? data.approved ?? record.effectiveFrom ?? "";
    return { id: record.id, name: record.label, date, copy: TIMELINE_COPY[record.id] };
  })
  .sort((a, b) => a.date.localeCompare(b.date));

function Paper({ rule }: { rule: Rule }) {
  const year = rule.approved.slice(0, 4);
  return (
    <a className="text-link" href={getSource(rule.sourceId).url} target="_blank" rel="noreferrer">
      {rule.number.includes(year) ? rule.number : `${rule.number}, ${year}`} <i className="bi bi-arrow-up-right" aria-hidden="true" />
    </a>
  );
}

export default function LegislativePage() {
  return (
    <>
      <PageHeader title="Town rules to know" breadcrumbs={[{ label: "Home", href: "/" }, { label: "Ordinances" }]} />

      <section className="section section--lead">
        <div className="container">
          <p className="ord-limit">
            The town&apos;s public list ends in July 2020. <Link href="/contact#municipal">Ask the municipal hall</Link> which rules are still in force.
          </p>
          <div className="ord-top">
            <section className="night">
              <h2>Quiet at midnight, minors in by 10</h2>
              <div className="night-chart" role="img" aria-label="From 6 pm to 4 am. Videoke: low volume from 10 pm, off from midnight. Under 18: not out from 10 pm to 4 am.">
                <div className="night-hours" aria-hidden="true">{HOURS.map((hour) => <span key={hour}>{hour}</span>)}</div>
                <div className="night-row" aria-hidden="true"><i className="bi bi-mic-fill" /><span className="night-low">Low</span><span className="night-off">Off</span></div>
                <div className="night-row" aria-hidden="true"><i className="bi bi-moon-stars-fill" /><span className="night-home">Under 18 at home</span></div>
              </div>
              <div className="night-text">
                {[videoke, curfew].map((rule) => (
                  <div key={rule.key}>
                    <h3>{rule.heading}</h3>
                    <p>{rule.rule}</p>
                    <p>{rule.exceptions}</p>
                    <Paper rule={rule} />
                  </div>
                ))}
              </div>
            </section>
            <section className="week">
              <h2>Four market days a week</h2>
              <ul>
                {DAYS.map((day) => {
                  const open = market.rule.includes(day);
                  return <li key={day} className={open ? "is-market" : undefined}><i className={open ? "bi bi-basket-fill" : "bi bi-dash"} aria-hidden="true" />{day}<span className="sr-only">{open ? ", market day" : ", not a market day"}</span></li>;
                })}
              </ul>
              <p>{market.exceptions}</p>
              <Paper rule={market} />
            </section>
          </div>

          <h2 className="sr-only">On the road and in public places</h2>
          <ul className="signs">
            {signs.map((rule) => (
              <li key={rule.key}>
                <div className="signs-picture"><RuleSign rule={rule.key} /></div>
                <h3>{rule.heading}</h3>
                <p>{rule.rule}</p>
                {rule.exceptions && <p>{rule.exceptions}</p>}
                <Paper rule={rule} />
              </li>
            ))}
          </ul>
          <RecordMetaGroup records={[{ label: "these rules", record: rulesRecord }]} />
        </div>
      </section>

      <section className="section section--wash">
        <div className="container">
          <div className="section-head">
            <div>
              <h2>Find an ordinance</h2>
              <p>Each title opens the scanned paper, kept by the Internet Archive.</p>
            </div>
          </div>
          <OrdinanceSearch total={entries.length}>
            {decades.map((decade) => (
              <details className="row disclose" key={decade.label}>
                <summary><h3>{decade.label}</h3><span>{decade.items.length}</span></summary>
                <ul>
                  {decade.items.map((entry) => (
                    <li key={entry.url + entry.number}>
                      <a href={entry.url} target="_blank" rel="noreferrer">
                        <b>{entry.year}</b> <span>{topic(entry.title)} <small>No. {entry.number}{entry.note && `, ${entry.note}`}</small></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </OrdinanceSearch>
          <RecordMetaGroup records={[{ label: "the list", record: listRecord }]} />
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <h2>National laws about Maddela</h2>
            <Link className="text-link" href="/legal-history">
              Read the full story <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
          <ul className="rows">
            {laws.map((law) => (
              <li className="row" key={law.id}>
                <Link className="news-row" href={`/sources#record-${law.id}`}>
                  <span className="law-year">{law.date.slice(0, 4)}</span>
                  <div>
                    <h3>{law.copy?.label ?? law.name}</h3>
                    <p>{law.copy?.sentence}</p>
                    <p className="fine">{law.name}</p>
                  </div>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
