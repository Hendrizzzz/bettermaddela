# BetterMaddela research handoff: services recheck

- Prepared by: research-agent:services-recheck-2026-12 (non-human preparer)
- Prepared at: 2026-12-23 (Asia/Manila)
- Research cutoff: 2026-12-23
- Scope included: voter registration closure, health facilities, DSWD, SSS, National ID, NBI, PSA copies online,
  senior benefits, crop insurance, school calendar, minimum wage, electricity contact, storm warning links, 911 facts,
  local tax dates, PhilHealth changes on January 1, 2027
- Scope excluded: electricity rates (another memo), municipal fees and requirements, direct confirmation
- Methods and access limits: public pages only. No number was called or messaged and no form was sent. Blocked pages were
  not bypassed. Emergency numbers other than 911 and 143 are left out of this file on purpose.

Every source below is in `src/data/civic/sources.json` with its address, date and SHA-256.

## Corrected

| Record | Before | Now | Why |
|---|---|---|---|
| `national-voter-registration-2026-2027` | The page said sign-ups pause from December 30 to January 4 | Closed December 21 to 25, 28, 30 and 31, and January 1 | The old range was inferred from two hearing windows. Comelec's advisory of December 19 names the days |
| `maddela-philhealth-facilities-2026` | Five lists, one end date for each place | Ten lists, one end date for each service, and a dialysis clinic | An end date alone would read as "lapsed" on January 1. PhilHealth keeps a place accredited while it decides on renewal |
| `national-agency-contacts-2026` | Regional DSWD office, no street address | DSWD office in Cabarroguis added, regional street address added | 2026 charter |
| `national-branch-offices-near-quirino-2026` | SSS address from 2024 | Floor, phone and email from the 2026 SSS charter | Newer source |
| `national-emergency-hotlines-2026` | Numbers only | Also free, open all day, and languages | DILG announcement already in our sources |
| `quirino-provincial-contacts-2026` | Checked December 22 | Checked December 23, unchanged | Both pages opened again |

## Added

| Record | Source type | Gate |
|---|---|---|
| `dswd-aics-cash-help-2026` | Current Citizen's Charter | Services |
| `national-id-center-cabarroguis-2026` | Agency list of November 20, 2026 | Ordinary |
| `nbi-clearance-santiago-2026` | Agency pages | Ordinary, services |
| `dswd-social-pension-seniors-2026` | Agency statements, November 2025 and May 2026 | Services |
| `senior-birthday-cash-gifts-ra-11982` | Agency page | Services |
| `free-crop-insurance-pcic-2026` | Government news quoting the regional manager, January 2026 | Services, shown with its date |
| `deped-school-calendar-2026-2027` | DepEd order | Ordinary |
| `minimum-wage-quirino-towns-2026-2027` | Wage order | Ordinary |
| `quirelco-maddela-branch-contact-2026` | Cooperative's contact page | Ordinary |
| `maddela-storm-warning-links` | Government websites, links only | Ordinary |
| `psa-certificates-online-2026` | Two authorized online channels | Ordinary |
| `local-tax-due-dates-2027` | National law | Ordinary, services |
| `philhealth-changes-january-2027` | PhilHealth circulars | Ordinary |

## Conflicts and limits

- **December 29.** One report quotes the advisory as silent on this day. Another gives December 28 to 31 as closed, yet
  says one central office takes documents again on December 29. The record marks the day as not stated, and the page says
  reports disagree. Searched again on December 27, 2026: nothing newer was found.
- **NBI.** By December 27, 2026 NBI had folded its how-to and office pages into one page. The fee, the papers and the
  Santiago address are still there. The branch hours and the Bayombong center are not, so both were removed.
- **TB treatment.** The September 2026 list prints end dates in October and November 2026 for the district hospital and the
  rural health unit. No newer list is out. The service is listed without a date.
- **Dialysis.** The list covers clinics outside hospitals. It does not show whether a hospital has its own unit.
- **Medicine help under AICS.** The charter has two medicine lists. One asks for a prescription, the other also asks for a
  price quotation. The record lists both papers so nobody makes a second trip.
- **PhilHealth payment slip.** Circular 2026-0021 tells payment centers to check a premium statement. It also lets
  over-the-counter centers use their own bill slip. It does not clearly tell members what to bring, so nothing was published.
- **Property tax dates.** Section 250 sets them in the law. The council can give an early payment discount. Section 167
  lets the council extend other local taxes for up to six months.

## Left out on purpose

| Item | Why | Next step |
|---|---|---|
| Municipal hall hours | Seen only in a search summary of the town website, which names an executive order from September 2026 | Open the town website in a browser and read the order |
| QUIRELCO hookup steps | The guides on its site are from January 2023 | Ask the Maddela branch |
| House helper pay | News report only; the order did not open | Read Wage Order RTWPB II DW-08 |
| Local police, fire, rescue and hospital numbers | The emergency gate is not met, and two official pages disagree on the police number | Confirm with each office |
| Evacuation centers | No list found | Ask the disaster office |
| Landslide and flood lists by barangay | Two MGB files exist but did not open | Open them in a browser or ask MGB Region 2 |
| Pag-IBIG, DFA, LTO and PAO offices | Official pages did not open | Open them in a browser |
| Care after birth and prenatal lists | Two more PhilHealth lists name Maddela clinics; not yet read by eye | Read the page images |

## Researcher self-check

- [x] Every claim maps to source IDs, and each file has a SHA-256.
- [x] Dates, periods and limits are recorded.
- [x] No guessed value, private contact or local path is included.
- [x] The records await the lead's own reading before acceptance.
