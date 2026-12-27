import { nextBudgetComparison, nextBudgetExclusions, nextBudgetMeta, type BudgetComparisonLine } from "@/lib/national-budget";
import { plainDashes } from "@/lib/plain-text";

const asOf = new Date(`${nextBudgetMeta.asOf}T00:00:00+08:00`);
const date = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-PH", { ...options, timeZone: "Asia/Manila" }).format(asOf);
const stageDate = date({ day: "numeric", month: "long", year: "numeric" });
const shortDate = date({ day: "numeric", month: "short" });

// Four versions of one budget, oldest first. They are compared, never added together.
// `label` is the plain name; `column` adds the formal one for the table.
const STAGES = [
  { key: "nepAmount", label: "President’s proposal", column: "President’s proposal (NEP)" },
  { key: "houseAmount", label: "House bill", column: "House bill (HB 10858)" },
  { key: "senateAmount", label: "Senate version", column: "Senate version" },
  { key: "bicamAmount", label: `Both houses (${shortDate})`, column: `Both houses (Bicam, ${shortDate})` },
] as const;

const millions = (value: number) => `₱${(value / 1e6).toLocaleString("en-PH", { maximumFractionDigits: 1, minimumFractionDigits: 1 })}M`;
const totals = STAGES.map(({ key, label }) => ({ label, total: nextBudgetComparison.reduce((sum, line) => sum + (line[key] ?? 0), 0) }));
const dropped = nextBudgetComparison.filter((line) => line.amount === null).length;

/** A version without the line says so in words. A blank is not zero. */
function amount(line: BudgetComparisonLine, index: number) {
  const value = line[STAGES[index].key];
  if (value !== null) return millions(value);
  return STAGES.slice(0, index).some(({ key }) => line[key] !== null) ? "Dropped" : "Not listed";
}

/** The 2027 budget as it moved through Congress, and what was left out of it. */
export function BudgetStages() {
  return (
    <div className="stages">
      <h3>2027 is a draft awaiting signature</h3>
      <p>What each version set aside for Maddela. The last one dropped {dropped} farm roads.</p>
      <dl>
        {totals.map(({ label, total }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{millions(total)}</dd>
          </div>
        ))}
      </dl>
      <p className="fine">These are four versions of one budget, so do not add them together. {nextBudgetMeta.stageLabel}, as of {stageDate}.</p>

      <details className="row disclose ledger-fold">
        <summary><h4>Compare the four versions</h4><span className="fine">{nextBudgetComparison.length} projects</span></summary>
        <div className="disclose-body">
          <p>NEP (National Expenditure Program) is the budget the President proposed. Bicam (bicameral conference committee) is where the House and Senate agreed one final version.</p>
          <div className="table-scroll" role="region" aria-label="2027 budget versions, scrolls sideways" tabIndex={0}>
            <table>
              <caption className="sr-only">FY 2027 national budget lines for Maddela across four congressional stages</caption>
              <thead>
                <tr><th scope="col">Project</th>{STAGES.map(({ column }) => <th scope="col" className="numeric" key={column}>{column}</th>)}</tr>
              </thead>
              <tbody>
                {nextBudgetComparison.map((line) => (
                  <tr key={line.title}>
                    <th scope="row">{line.title}</th>
                    {STAGES.map(({ label }, index) => <td className="numeric" key={label}>{amount(line, index)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <h5>What changed, line by line</h5>
          <ul className="rows">
            {nextBudgetComparison.map((line) => (
              <li className="row" key={line.title}><strong>{line.title}</strong><p className="fine">{plainDashes(line.stageNote)}</p></li>
            ))}
          </ul>
          <p className="fine">{nextBudgetMeta.limitations}</p>
        </div>
      </details>
      <details className="row disclose ledger-fold">
        <summary><h4>What we left out, and why</h4><span className="fine">{nextBudgetExclusions.length} lines</span></summary>
        <div className="disclose-body">
          <ul className="rows">
            {nextBudgetExclusions.map((item) => (
              <li className="row" key={item.title}>
                <strong>{plainDashes(item.title)}</strong>
                <p>{item.amount === null ? "No town share printed" : millions(item.amount)}</p>
                <p className="fine">{plainDashes(item.reason)}</p>
              </li>
            ))}
          </ul>
        </div>
      </details>
    </div>
  );
}
