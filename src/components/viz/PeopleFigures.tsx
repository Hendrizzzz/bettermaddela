import { RecordMetaGroup } from "@/components/RecordMeta";
import { Pyramid, Trend } from "@/components/viz/charts";
import { Figure } from "@/components/viz/Figure";
import { getRecord } from "@/data/civic";

const history = getRecord<{ series: { referenceDate: string; population: number }[] }>("population-history-2000-2024");
const ages = getRecord<{ total: number; ageGroups: { ageGroup: string; male: number; female: number }[]; broadAges: { under15: number } }>("maddela-age-sex-2020");
const births = getRecord<{ birthsByMothersResidence: { year: number; total: number }[]; deathsByResidence: { year: number; total: number }[] }>("maddela-vital-statistics-2023-2024");

const format = (value: number) => value.toLocaleString("en-PH");

/** The people charts shared by Statistics and Population. */
export function PeopleFigures() {
  const series = history.data.series;
  const first = series[0], last = series[series.length - 1];
  // Ten-year groups keep the picture small enough to read on a phone.
  const groups = ages.data.ageGroups;
  const decades = Array.from({ length: Math.ceil(groups.length / 2) }, (_, index) => {
    const pair = groups.slice(index * 2, index * 2 + 2);
    const start = pair[0].ageGroup.split(/[-+]/)[0];
    return {
      label: pair.length === 2 ? `${start} to ${pair[1].ageGroup.split("-")[1]}` : `${start} and up`,
      left: pair.reduce((sum, entry) => sum + entry.male, 0),
      right: pair.reduce((sum, entry) => sum + entry.female, 0),
    };
  }).reverse();
  const [older, newer] = births.data.birthsByMothersResidence;
  const deaths = births.data.deathsByResidence[births.data.deathsByResidence.length - 1];

  return (
    <>
      <Figure
        wide
        title={<>Maddela gained <span className="text-coral">{format(last.population - first.population)}</span> people from {first.referenceDate.slice(0, 4)} to {last.referenceDate.slice(0, 4)}</>}
        more={
          <table>
            <thead><tr><th scope="col">Census date</th><th scope="col" className="numeric">People</th></tr></thead>
            <tbody>{series.map((entry) => <tr key={entry.referenceDate}><th scope="row">{entry.referenceDate}</th><td className="numeric">{format(entry.population)}</td></tr>)}</tbody>
          </table>
        }
      >
        <Trend
          label={`Population by census: ${series.map((entry) => `${entry.referenceDate.slice(0, 4)}, ${format(entry.population)}`).join("; ")}`}
          points={series.map((entry) => ({ x: Number(entry.referenceDate.slice(0, 4)) + Number(entry.referenceDate.slice(5, 7)) / 12, y: entry.population, label: entry.referenceDate.slice(0, 4), text: format(entry.population) }))}
        />
      </Figure>
      <Figure
        title={`${Math.round((ages.data.broadAges.under15 / ages.data.total) * 10)} in 10 people were children under 15 in 2020`}
        note={`${format(ages.data.broadAges.under15)} of ${format(ages.data.total)} people in the 2020 census were under 15.`}
      >
        <Pyramid
          rows={decades}
          left="Male"
          right="Female"
          format={format}
          label={`People by age and sex in 2020: ${decades.map((row) => `${row.label}, ${format(row.left)} male and ${format(row.right)} female`).join("; ")}`}
        />
      </Figure>
      <Figure title={`Fewer babies: ${newer.total} in ${newer.year}, down from ${older.total}`} note={`Births by where the mother lives. In ${deaths.year}, ${deaths.total} people from Maddela died.`}>
        <div className="versus" role="img" aria-label={`${older.total} babies in ${older.year} and ${newer.total} in ${newer.year}.`}>
          <div aria-hidden="true"><i className="tone-tint" style={{ height: `${(older.total / Math.max(older.total, newer.total)) * 100}%` }} /><strong>{older.total}</strong><span>babies in {older.year}</span></div>
          <div aria-hidden="true"><i className="tone-forest" style={{ height: `${(newer.total / Math.max(older.total, newer.total)) * 100}%` }} /><strong>{newer.total}</strong><span>babies in {newer.year}</span></div>
        </div>
      </Figure>
      <RecordMetaGroup records={[{ label: "population", record: history }, { label: "ages", record: ages }, { label: "births and deaths", record: births }]} />
    </>
  );
}
