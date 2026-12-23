import type { ReactNode } from "react";

/** Road-sign pictures for the town rules: a red ring means "do not", a red ring with a number is a speed limit, a solid blue disc means "do". */
const PICTURES: Record<string, ReactNode> = {
  "minor-driving": (
    <>
      <path d="M27 50 32 37q1-3 4-3h28q3 0 4 3l5 13q5 1 5 6v10H22V56q0-5 5-6Z" />
      <rect x="27" y="64" width="9" height="9" rx="2" /><rect x="64" y="64" width="9" height="9" rx="2" />
      <path className="sign-gap" d="M33 49 36.5 39h27L67 49Z" />
    </>
  ),
  smoking: (
    <>
      <rect x="20" y="52" width="44" height="9" /><rect x="67" y="52" width="4" height="9" /><rect x="74" y="52" width="4" height="9" />
      <path className="sign-line" d="M69 46c0-7-9-5-9-12M77 46c0-10-9-8-9-17" />
    </>
  ),
  littering: (
    <>
      <circle cx="40" cy="28" r="6" /><path className="sign-line sign-line--body" d="M40 38v18l-7 18M40 56l8 18M40 42l14 7" />
      <rect x="58" y="51" width="7" height="6" /><path d="M62 62h17l-2.5 14h-12Z" />
    </>
  ),
  moma: (
    <>
      <path d="M24 28h20q8 0 9 8l6 5-6 3q1 3-1 5-3 2-8 2v9q0 12-12 12h-8Z" />
      <circle cx="64" cy="52" r="3.5" /><circle cx="69" cy="61" r="4.5" /><circle cx="70" cy="73" r="5.5" />
    </>
  ),
  "junk-food": (
    <>
      <path d="M26 42h22l-3 33H29Z" /><rect x="24" y="35" width="26" height="5" rx="2" /><path className="sign-line" d="m38 34 3-12 7-2" />
      <path d="m55 39 3 3 4-3 4 3 4-3 4 3v33l-4-3-4 3-4-3-4 3-3-3Z" />
    </>
  ),
};

function Helmet() {
  return (
    <svg viewBox="0 0 100 100" className="sign sign--do" aria-hidden="true">
      <circle cx="50" cy="50" r="48" />
      <path d="M22 60c-2-22 12-35 30-35 17 0 28 13 28 30v14q0 4-4 4H62l-8-8H26q-4 0-4-5Z" />
      <path className="sign-gap" d="M53 44h26q1 5 1 10l-22 1q-5 0-5-5Z" />
    </svg>
  );
}

function Limit({ value }: { value: number }) {
  return (
    <svg viewBox="0 0 100 100" className="sign sign--limit" aria-hidden="true">
      <circle cx="50" cy="50" r="42" /><text x="50" y="65" textAnchor="middle">{value}</text>
    </svg>
  );
}

export function RuleSign({ rule }: { rule: string }) {
  if (rule === "helmet") return <Helmet />;
  if (rule === "speed") return <><Limit value={10} /><Limit value={50} /></>;
  return (
    <svg viewBox="0 0 100 100" className="sign" aria-hidden="true">
      <g>{PICTURES[rule]}</g>
      <circle cx="50" cy="50" r="42" /><path className="sign-slash" d="M20.3 20.3 79.7 79.7" />
    </svg>
  );
}
