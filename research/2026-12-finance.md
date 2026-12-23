# BetterMaddela research handoff: municipal money

- Prepared by: research-agent:finance-2026-12 (automated)
- Research cutoff: 2026-12-22. All sources below were retrieved on 2026-12-22 unless stated.
- Scope: BLGF receipts and spending by year, DBM national shares and transfers, disclosure-portal updates, COA audits, awards
- Not done: phone or email confirmation; any change to production data

## Update, December 23, 2026

- **COA accounts are now published** as `maddela-coa-accounts-2014-2025`, so finding 7 below is closed. coa.gov.ph still
  answers 403, so the figures were read from the copy kept by BetterGov.PH
  (https://huggingface.co/datasets/bettergovph/coa-audits, CC0). Each file's hash and PDF page are in `sources.json`.
  Opinions: Qualified every year from 2014 to 2024, Unmodified for 2025. No one has compared the copy with COA's own file.
- **The total assets in the town's 2024 and 2025 statements were taken down.** They differ from COA (875.4 against 909.0
  million, and 1,305.9 against 1,064.7 million). The cause is not known.
- **Debt and loans.** What the town owes rose from 105.4 million (2023) to 473.0 million (2025). Its own statements show
  151,636,000 borrowed in 2024 and 148,364,000 in 2025, less 13.2 million repaid. That is most of the rise, not all.
- **Wikidata's 2023 and 2024 revenue is not COA's figure** (388.5 and 413.5 million in the reports). Keep it out.
- **The disclosure portal is still gone.** The Internet Archive has 40 of its download links, none of them our five files,
  and a web search found no other copy. The five records now say so.
- **2027 budget:** the panel's report was signed on December 23 (Inquirer). No report of ratification or signing was found.
- **Later work: PhilGEPS.** BetterGov.PH's copy of the official exports
  (https://huggingface.co/datasets/bettergovph/philgeps-v2) ends on September 30, 2025. It has 951 notices and 433 award
  references for the municipality from 2013, and notices from 31 of 32 barangays under their own name. A notice or award does
  not prove that anything was built, and some winners are private persons. Awards in 2026 are still missing.

## Findings first

1. **Our live "FY 2024" annual budget record (`maddela-fdp-abr-fy2024`) appears to be one year off.** Its
   "current year" figures look like 2023 and its "past year actual" figures look like 2022. Evidence is below. Take it
   off display, or relabel it after review, before drawing any chart from it.
2. **The disclosure portal could not be reached.** `fdpp.dilg.gov.ph` returned "Non-existent domain" from two public
   resolvers (8.8.8.8 and 1.1.1.1). Every budget source link on the site that points there failed for us. No Q2 or
   Q3 2026 statement, bid result, trust fund report or development fund report could be checked.
3. **The FY 2025 and FY 2026 annual budget files could not be rechecked.** The portal is unreachable, so we cannot say whether
   they are still broken. The note on the budget page describes the August state.
4. **New: DBM's own list gives Maddela's national tax share for 2008, 2009, 2010 and 2014,** with the formula behind it.
5. **New: three one-time or earmarked national allocations** from DBM: Bayanihan Grant 2020, Typhoon Ulysses aid,
   and the FY 2025 Barangay Development Program.
6. **The full BLGF series (2008 to 2025) was not obtained.** BLGF refuses automated requests. The files appear to exist,
   and a person with a browser should be able to get them. This is the most valuable next step for the charts.
7. **No COA audit report was opened,** so there is no audit opinion or recommendation count to publish.
8. **The Seal of Good Local Governance for 2022 and 2023 is a strong lead,** but the pages could not be opened.

## The FY 2024 record problem

The August review note for this record gives the printed column heads: "First Semester (Actual)", "Second Semester
(Estimate)" and "Budget Year (Proposed)". In a 2024 budget, a "current year" with an actual first semester is 2023,
the "past year" is 2022, and 2024 is the "Budget Year (Proposed)" column, which the record leaves out.

DBM's national totals support this. Maddela's share of the national pool barely moves from year to year:

| Year | National pool (DBM) | Maddela figure we hold | Pesos per million of the pool |
|---|---:|---:|---:|
| 2022 | 959,041,250,000 | 408,855,727 (labelled 2023 on the site) | 426.3 |
| 2023 | 820,268,928,000 | 349,694,707 (labelled 2024 on the site) | 426.3 |
| 2024 | 871,375,199,000 | 371,040,818 (SRE target) | 425.8 |
| 2025 | 1,034,604,869,000 | 440,398,413 (SRE actual) | 425.7 |
| 2026 | 1,190,509,672,000 | 506,912,035 (SRE budget column) | 425.8 |

With the site's current labels the first two rows would be 498.4 and 401.3, which does not fit. The last column is our
own calculation and is only a check.

Two more signs point the same way:

- The record's current-year national tax figure (349,694,707) differs from the 2024 statement's own target (371,040,818).
- The August memo said its 76,153,120.93 beginning cash was for 2024. The 2024 statement begins with 52,970,825.39.

The workbook could not be reopened, so no corrected record is proposed. Suggested action: set the record to
`needs-reverification`. When the workbook is readable, relabel the columns 2022, 2023 and 2024.

## National tax share: what can be charted

Called the Internal Revenue Allotment (IRA) until 2021 and the National Tax Allotment (NTA) from 2022.

| Year | Amount (PHP) | What the number is | Source | In proposals? |
|---|---:|---|---|---|
| 2008 | 87,961,469 | DBM final share | dbm-ira-region2-cy2008 | Yes |
| 2009 | 103,358,843 | DBM final share | dbm-ira-region2-cy2009 | Yes |
| 2010 | 109,454,600 | DBM listed share | dbm-ira-region2-cy2010 | Yes |
| 2011 to 2013 | Not found | | | |
| 2014 | 145,691,437 | DBM listed share | dbm-ira-region2-cy2014 | Yes |
| 2015 to 2021 | Not found | See the 2020 grant below | | |
| 2022 | 408,855,727 | "Past year actual", if the relabelling is right | live ABR record | No |
| 2023 | 349,694,707 | "Current year total", part actual and part estimate | live ABR record | No |
| 2024 | 370,901,363.04 | Actual receipt | live SRE record | Already live |
| 2025 | 440,398,413 | Actual receipt | live SRE record | Already live |
| 2026 | 506,912,035 | Budget column, not a receipt | live SRE Q1 record | Already live |
| 2027 | Not published by town | See below | dbm-lbm-94 | |

**Breaks in the series.** DBM shares, receipts and budget figures are different measures. The base also widened in 2022.
Mark both changes on any chart, leave gaps for missing years, and do not adjust for inflation without saying so.

**Why the share is what it is (2014).** Land area gave 87,578,147, population 36,751,712, equal sharing 19,269,829 and a
guaranteed amount 2,091,750. Maddela's 918.57 sq. km. brought in more than twice what its 35,634 people did.

**FY 2027.** Local Budget Memorandum No. 94 (June 10, 2026) sets an indicative national total of 1,319,834,557,000,
"PhP 129,324,885,000 or 10.86% higher" than 2026. Its annex stops at region level: Region II municipalities together get
28,027,030,149, against 25,262,896,653 in the final FY 2026 memo (No. 92B, December 26, 2025). The memo says final shares follow in
"a subsequent LBM to be issued in December 2026". DBM's list showed none on December 22. Do not estimate a Maddela figure.

## Other national transfers

| Item | Amount (PHP) | Exact scope | Source |
|---|---:|---|---|
| Bayanihan Grant, 2020 | 23,123,018 | "equivalent to the one-month FY 2020 Internal Revenue Allotment share" | dbm-lbc-125-2020 |
| Typhoon Ulysses aid | 690,137 | Maddela's listed share | dbm-ulysses-lgu-shares-annex-b |
| Barangay Development Program, FY 2025 | 2,500,000 each | Manglad, San Pedro and Villa Agullana | dbm-gaa-2025-sbdp-list, dbm-lbc-162-2025 |

All three are allocations. None proves that money was spent or a project finished. In the 2025 circular's scanned table
the province column is misread by text recognition; the General Appropriations Act list is clean and names Quirino.

- **Growth Equity Fund:** no Maddela row found in the text of circulars 159, 166 and 167. These are scans, so this is weak evidence of absence.
- **Barangay Development Program, FY 2026:** no Maddela row in the General Appropriations Act list.
- **Tobacco excise shares, FY 2026:** no Maddela row found in Local Budget Memorandum No. 95 (also a scan).
- **Seal of Good Local Governance incentive amounts, FALGU totals and calamity fund use:** no Maddela figure verified.

## Receipts and spending by year

Only the years already on the site are available: full-year 2024 and 2025, and Q1 2026. The sector split (general services,
education, health, housing, social services, economic services) was not captured in August and cannot be read now.

What the live records support today, for 2025: local sources 43,874,965.29 (8.6%), national tax 440,398,413.00 (86.6%)
and grants, donations and aids 24,315,411.95 (4.8%). These sum exactly to the 508,588,790.24 operating income. The
percentages are our calculation. Loan proceeds of 148,364,000.00 are separate and must not be added to income.

For 2024: local sources 43,164,041.05 (10.0%) and national tax 370,901,363.04 (86.0%) of 431,508,246.30. The remaining
17,442,842.20 is not itemised in our record, so call it "other", not "grants".

## Leads only: do not publish

### Audited totals by year, from Wikidata

Wikidata item Q53072 (revision 2580896303) lists yearly figures and cites COA financial statements for almost all of them. We could
not check any against COA. It is user-edited, so it is a list of numbers to verify, not a source to publish. Its revenue property
is named for tax revenue, so confirm what line each number comes from.

| Year | Revenue | Expenditure | Total assets | Total liabilities |
|---|---:|---:|---:|---:|
| 2010 | 128,569,399.51 | 121,306,696.74 | 162,338,118.97 | 78,033,315.36 |
| 2011 | 137,367,055.39 | 191,249,022.81 | 171,595,358.23 | 71,230,195.97 |
| 2012 | 136,120,791.05 | 129,302,652.99 | 176,174,935.25 | 64,876,648.65 |
| 2013 | 148,304,114.21 | 134,914,055.39 | 170,033,668.97 | 57,027,655.83 |
| 2014 | 229,107,344.46 | 140,962,893.59 | 272,348,099.05 | 67,214,920.25 |
| 2015 | 187,827,912.00 | 164,037,701.45 | 314,086,396.98 | 132,650,316.05 |
| 2016 | 205,519,355.53 | 154,955,533.08 | 340,787,291.44 | 124,832,021.10 |
| 2017 | 233,675,650.53 | 180,099,622.98 | 405,067,096.96 | 133,841,487.11 |
| 2018 | 310,119,422.30 | 259,701,545.87 | 450,657,742.88 | 145,772,902.15 |
| 2019 | 278,401,677.17 | 235,386,691.84 | 503,414,241.16 | 128,342,023.07 |
| 2020 | 331,360,997.06 | 256,767,055.36 | 545,209,293.62 | 131,871,518.62 |
| 2021 | 332,550,908.01 | 272,452,173.48 | 603,663,102.14 | 128,920,582.47 |
| 2022 | 447,331,116.26 | 344,447,510.03 | 722,187,780.19 | 142,486,348.99 |
| 2023 | 476,803,978.87 | 441,858,931.32 | 692,029,380.88 | 105,364,979.76 |
| 2024 | 507,358,411.33 | 506,744,553.41 | 908,999,605.21 | 272,679,429.45 |

Check first: 2011 spending above revenue, the 2014 revenue spike, and 2014 spending, which has no citation.

### Seen only in search summaries

| Claim | Page to open |
|---|---|
| Maddela received the Seal of Good Local Governance in 2023, its second; Diffun and Saguday were also awarded | https://pia.gov.ph/news/quirino-province-3-towns-receive-seal-of-good-local-governance/ |
| Maddela passed the 2022 seal assessment | https://pia.gov.ph/news/2023/06/19/plgu-quirino-6-towns-undergo-sglg-regional-assessment |
| "Best SGLG-IF Project", Regional SubayBAYANI Awards (DILG Region 2), year not seen | https://region2.dilg.gov.ph/index.php/475-dilg-r2-honors-infrastructure-excellence-in-the-regional-subaybayani-awards |
| HUSAY Awards 2026 recognition (Sept 29) and Regional SubayBAYANI 2026 finalist (Oct 27) | https://maddela-quirino.gov.ph/news-and-life/ |
| 2025 Shared Service Facilities top performer, LGU category | https://pia.gov.ph/news/luzon/cv/seven-quirino-ssf-cooperators-earn-honors-at-regional-msme-summit/ |
| P200 million multi-purpose building in Santa Maria, a **provincial** project funded by FY 2025 FALGU; groundbreaking Nov 5, 2026 | https://pia.gov.ph/news/quirino-breaks-ground-for-p200-m-multi-purpose-building-in-maddela-town/ |
| 2024 competitiveness rank 212th, up from 258th in 2023 | https://cmci.dti.gov.ph/lgu-profile.php?lgu=MADDELA&year=2024 |
| 20% development fund, FY 2022: 78,950,347 used of 81,771,145 (97%) | https://blgf.gov.ph/wp-content/uploads/2023/10/Utilication-of-the-20-component-annual-NTAfor-LDF-Municipality-FY-2022.pdf |
| 20% development fund, FY 2023: 98.84% of 69,844,054 used | https://blgf.gov.ph/wp-content/uploads/2024/06/ANNEX-C-NTA-LDP-M.pdf (probable file) |
| 20% development fund, annex titled FY 2019: 5,123,249.75 used of 41,585,954.40 (12%); year covered unclear | https://blgf.gov.ph/wp-content/uploads/2019/04/FY-2019-SGLG_20-IRA-Utilization_Municipality-1.pdf |

The FY 2022 figure also supports the relabelling: five times 81,771,145 is 408,855,725, two pesos from the amount the site calls
2023. The FY 2023 one is close but not exact: five times 69,844,054 is 349,220,270, against 349,694,707 on the site.

No source was found for a 2024 or 2025 seal. A wiki-style site claims 2024; do not use it.

## Source registry

SHA-256 values and exact row quotes for the eight proposed sources are in the proposals file (`finance.json`). Publisher
of everything in this table: Department of Budget and Management.

| ID | Document | URL |
|---|---|---|
| dbm-ira-region2-cy2008 | CY 2008 final IRA, Region II | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2008/Local%20Budget%20Memorandum/irapdf08/pcm/II.pdf |
| dbm-ira-region2-cy2009 | Final CY 2009 IRA, Region II | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2009/Local%20Budget%20Memorandum/LBM61/PCM/ro2/CY%202009%20Final_RO2_PCM.pdf |
| dbm-ira-region2-cy2010 | CY 2010 IRA, Region II | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2010/Local%20Budget%20Memorandum/CY2010_IRA/ro2/ro2_pcm.pdf |
| dbm-ira-region2-cy2014 | CY 2014 IRA, Region II | https://www.dbm.gov.ph/wp-content/uploads/Issuances/IRA/IRA2014/PCM/RO2/RO2.pdf |
| dbm-lbc-125-2020 | Bayanihan Grant circular, April 7, 2020 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2020/Local-Budget-Circular/LOCAL-BUDGET-CIRCULAR-NO-125.pdf |
| dbm-ulysses-lgu-shares-annex-b | Typhoon Ulysses shares, Annex B | https://www.dbm.gov.ph/wp-content/uploads/e-Fund_Releases/NDRRMF2020/Annex-B-to-MFS-Summary-of-Shares-of-LGUs-from-the-Financial-Assistance-for-Typhoon-Stricken-LGUs-Typhoon-Ulysses.pdf |
| dbm-gaa-2025-sbdp-list | FY 2025 SBDP list, December 30, 2024 | https://www.dbm.gov.ph/wp-content/uploads/GAA/GAA2025/VolumeIB/SBDP.pdf |
| dbm-lbc-162-2025 | FY 2025 SBDP circular, February 24, 2025 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2025/Local-Budget-Circular/LOCAL-BUDGET-CIRCULAR-NO.-162-DATED-FEBRUARY-24,-2025.pdf |
| dbm-lbm-82a | 2022 national total, August 19, 2021 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2021/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO-82-A.pdf |
| dbm-lbm-85b | 2023 national total, December 2022 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2022/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO.%2085-B-DATED-DEC-23-2022.pdf |
| dbm-lbm-87a | 2024 national total, December 28, 2023 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2023/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO-87-A-DATED-DECEMBER-28-2023.pdf |
| dbm-lbm-90a | 2025 national total, December 26, 2024 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2024/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO.-90A.pdf |
| dbm-lbm-92b | 2026 national total, December 26, 2025 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2025/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO-92B.pdf |
| dbm-lbm-94 | 2027 indicative total, June 10, 2026 | https://www.dbm.gov.ph/wp-content/uploads/Issuances/2026/Local-Budget-Memorandum/LOCAL-BUDGET-MEMORANDUM-NO.-94.pdf |

Lead only: Wikidata, https://www.wikidata.org/wiki/Q53072.

## Conflicts

| Item | Claims | Handling |
|---|---|---|
| Year labels in the annual budget record | Site says 2024 and 2023; the evidence points to 2023 and 2022 | Withdraw until relabelled from the workbook |
| 2024 total assets | 875,418,367.77 in the town's statement; 908,999,605.21 on Wikidata citing COA | Open the COA report |
| 2024 revenue | 431,508,246.30 (cash-basis statement); 507,358,411.33 on Wikidata | Bases may differ; never chart in one series |

## What could not be opened

| Site | Result | What it blocks |
|---|---|---|
| fdpp.dilg.gov.ph | Name does not resolve | All portal items in this brief |
| blgf.gov.ph | 403 | Receipts and spending by town |
| coa.gov.ph | 403 | Audit reports |
| pia.gov.ph, region2.dilg.gov.ph | 403 | Awards |
| maddela-quirino.gov.ph | 403 | Town news and any transparency page |
| cmci.dti.gov.ph | 403 | Competitiveness profile |

**Access note.** The first probe of BLGF, COA, the portal and DBM's index pages used a browser-style user agent, set before any
refusal was seen. BLGF's home and data pages loaded that way; nothing from them was kept or used. A plain request then got a
403, so BLGF was not requested that way again. The Internet Archive index lists a 2021 capture of a COA file named
`Maddela_Quirino_ES2020.pdf`. It was not opened, because COA refuses automated access to the original.

## Next steps for a person with a browser

1. BLGF: download https://blgf.gov.ph/wp-content/uploads/2025/03/By-LGU-SRE-2024.xlsx and the other yearly files from
   https://blgf.gov.ph/lgu-fiscal-data/. This fills the income and sector charts.
2. COA: open the Quirino municipalities folder for 2024 at
   https://www.coa.gov.ph/reports/annual-audit-reports/aar-local-government-units/ and check the table of leads above.
3. Open the PIA and DILG award pages.
4. Try the disclosure portal again. If it stays down, ask the town or DILG Quirino for the files.
5. Check DBM for the final FY 2027 memorandum, due this month.

## Freshness

`node scripts/validate-civic-data.mjs` fails on the current data with 32 findings, all passed review dates. Three are finance
records due 2026-11-23: `maddela-fdp-sre-q1cy2026`, `maddela-fdp-soipb-landbank-loan-cy2024` and
`maddela-fdp-soipb-landbank-loan-cy2025`. Adding the four proposed records in a scratch copy, with test acceptance fields,
added no new findings.
