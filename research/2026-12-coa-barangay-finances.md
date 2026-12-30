# BetterMaddela research handoff: COA 32-barangay combined finances and municipal history check

- Prepared by: `research-agent:coa-barangay-2026-12`
- Prepared at: `2026-12-30T10:05:00+08:00`
- Research cutoff: `2026-12-30`
- Scope included:
  - Discovery query of BetterGov.PH's COA LGU API (`https://audits.bettergov.ph/api/v1/lgus/mun-maddela-quirino`, CC0-1.0) and HuggingFace `bettergovph/coa-audits` dataset metadata (`barangay_financial_profiles.parquet`, `data_sources_manifest.parquet`, `lgu_audit_opinions.parquet`, `lgu_audit_findings.parquet`).
  - Direct PDF and visual verification of every Commission on Audit (COA) Annual Financial Report (AFR) PDF covering Maddela's combined barangay financial profiles across CY 2010 to CY 2025, plus all three COA LGU errata PDFs (`2013_Errata_III.pdf`, `2019_Errata_I.pdf`, `2021_Errata_I.pdf`).
  - Cross-check of `audits.bettergov.ph` and printed COA Volume I PDFs against the live municipal record `maddela-coa-accounts-2014-2025` in `src/data/civic/records.json` and its 24 sources in `src/data/civic/sources.json`.
  - Evaluation of CY 2002 to CY 2013 municipal COA history (`2002_Volume_III-B.pdf` through `2013_Volume_III.pdf`, including direct inspection of `2005_Volume_III-B.pdf` and `2008_Volume_III.pdf`) and CY 2025 Volume II audit opinion / findings detail (`2025_Volume_II.pdf` page 74 and `2024_Volume_II.pdf` page 101).
- Scope excluded:
  - Individual barangay annual budgets, barangay trial balances, and individual barangay audit reports (COA's LGU Annual Financial Reports publish municipal-level combined barangay totals only).
  - Direct confirmation with the Municipal Accountant, Municipal Treasurer, or COA Region II / Quirino audit team.
  - Any edits to production data (`src/data/civic/records.json`, `src/data/civic/sources.json`), UI components, or public exports.
- Methods and access limits:
  - Direct automated requests to `https://www.coa.gov.ph/robots.txt` and `https://www.coa.gov.ph/reports/annual-financial-reports/afr-local-government-units/` returned HTTP 403 Cloudflare challenge pages on `2026-12-30`. No anti-bot bypass was attempted.
  - BetterGov.PH's Cloudflare R2 mirror (`https://audits-assets.bettergov.ph/pdfs/lgu/2025_Volume_I.pdf`) returned HTTP 403 to standard HEAD requests, and R2 CSV/manifest endpoints returned HTTP 404.
  - All 19 COA PDFs inspected in this review were downloaded from BetterGov.PH's public HuggingFace archive (`https://huggingface.co/datasets/bettergovph/coa-audits`, CC0-1.0), which uses the exact same URLs and SHA-256 digests already accepted for `maddela-coa-accounts-2014-2025`. Every downloaded PDF was hashed locally with SHA-256, checked for text extraction, and every Quirino/Maddela barangay page from CY 2011 to CY 2025 (plus scanned errata PDFs with no text layer) was rendered and visually verified by eye.
  - No copy has yet been compared byte-for-byte against a manual browser download from `coa.gov.ph`.

## Key findings and recommendations

1. **Critical upstream error caught in CY 2019 (resolved via official COA errata).**
   - In `2019_Volume_I.pdf` (PDF page 177, printed page 155, published January 12, 2021), COA accidentally shifted the numeric columns of Region II upward by two rows: Cabarroguis (17 barangays) was printed with 32 barangays submitting (`150,884` thousand pesos in assets, Maddela's real row), Maddela (32 barangays) was printed with Saguday's 9-barangay row (`34,574` thousand pesos in assets and a `(471)` net loss), Nagtipunan was printed with the Quirino sub-total (`110` barangays, `467,500`), and Saguday was printed with the Region II regional total (`1,396` barangays, `6,153,304`).
   - `audits.bettergov.ph/api/v1/lgus/mun-maddela-quirino` and `barangay_financial_profiles.parquet` still serve that uncorrected row-shifted 2019 value (`withFs: 9`, `subRate: 28.12`, `assets: 34,574,000`, `surplus: -471,000`) because COA's official correction (`2019_Errata_I.pdf`, 105 pages, signed March 2, 2021 by Director IV Carmelita O. Antasuda) is an image-only scan with zero text layer.
   - Visual inspection of `2019_Errata_I.pdf` PDF page 12 (printed page 155, "As Corrected") restores Maddela's true CY 2019 barangay totals: **32 of 32 barangays submitted (100%)**, Assets **150,884**, Liabilities **9,401**, Equity **141,483**, Income **69,706**, Expenses **53,934**, Net Income **15,772** (in thousand pesos). All six Quirino municipalities in the corrected table sum cleanly to the printed Quirino Sub-Total (`132` total, `110` with FS, Assets `467,500`, Liabilities `25,862`, Equity `441,638`).
   - `2019_Errata_I.pdf` covers only Executive Summary Table 4 (page v) and Part III Financial Profile of Barangays (pages 146 to 196); it does not alter Maddela's municipal accounts on PDF page 128 of `2019_Volume_I.pdf`.
   - Both other LGU errata PDFs were also checked: `2013_Errata_III.pdf` (1 page, searchable text) corrects only LGU No. 3 Bato's audit opinion on page 713; `2021_Errata_I.pdf` (3 scanned pages, visually inspected) corrects only printed page 100 (`Financial Profile - Cities`, moving Cotabato City from Region XII to BARMM). Neither affects Maddela.

2. **100% match with existing `maddela-coa-accounts-2014-2025` (zero discrepancies).**
   - Every monetary value (`assets`, `liabilities`, `revenue`, `expenses`) for all 12 calendar years (2014 to 2025) in `maddela-coa-accounts-2014-2025` matches `audits.bettergov.ph` (`timeline_financials`, scaled by 1,000 from thousand PHP to exact PHP) and matches the printed COA Volume I PDF pages digit-for-digit with **0 discrepancies**.
   - Every SHA-256 hash of `2014_Volume_I.pdf` through `2025_Volume_I.pdf` matches `src/data/civic/sources.json` **12/12**.
   - Audit opinions for 2017 to 2025 match `audits.bettergov.ph` **9/9** (`Qualified` 2017 to 2024; `Unmodified` 2025; COA's raw label `"Qualified Modified"` in 2017, 2021, and 2022 is normalized to `"Qualified"` in both datasets). `maddela-coa-accounts-2014-2025` also includes 2014 to 2016 opinions (`Qualified`), which predate BetterGov's structured opinion table.

3. **Recommended scope for the new candidate record: CY 2014 to CY 2025 (`maddela-coa-barangay-finances-2014-2025`).**
   - Keep the new candidate record cleanly separate from `maddela-coa-accounts-2014-2025` and aligned on **CY 2014 to CY 2025** (12 calendar years, exact integer `thousand Philippine pesos`):
     - Every year from 2014 to 2025 is printed directly by COA in integer thousand Philippine pesos (`(In Thousand Pesos)` / `(in thousand pesos)`), requiring zero unit conversion or silent rounding.
     - It aligns 1-to-1 with the municipal series in `maddela-coa-accounts-2014-2025` and reuses 11 already-accepted Volume I PDF source entries (`coa-afr-lgu-2014-volume-1` through `2018`, `2020` through `2025`), adding only **1 new primary PDF source** (`coa-afr-lgu-2019-errata-1`).
   - Why CY 2010 to CY 2013 barangay aggregates are documented below rather than bundled into `maddela-coa-barangay-finances-2014-2025`:
     - **CY 2010** (`2010_Volume_III.pdf`, PDF p. 531): Zero Quirino barangays submitted financial statements (`-` across all columns for Maddela and all 6 Quirino towns).
     - **CY 2012** (`2012_Volume_III.pdf`, PDF p. 660): Printed in **exact Philippine pesos with centavos** (`Assets: 60,984,227.41`), not thousand pesos. Including 2012 inside a `thousand Philippine pesos` record would force silent rounding (prohibited by `DATA_CONTRACT.md`) or mixed decimal precision.
     - **CY 2011** (`2011_Volume_III-A.pdf`, PDF p. 302) and **CY 2013** (`2013_Volume_III.pdf`, PDF p. 852): Both are verified in integer thousand pesos below, with minor 2011 print quirks (`0 Maddela` row number; unit printed only on section start p. 296). If a reviewer later wants an archival pre-2014 record, all verified values and SHA-256 hashes are supplied in full below.

4. **Do NOT extend `maddela-coa-accounts-2014-2025` backward to CY 2002 to CY 2013.**
   - Direct inspection of `audits.bettergov.ph` `timeline_financials` and `2005_Volume_III-B.pdf` confirms material gaps and unit breaks in CY 2002 to CY 2013:
     - **CY 2005** is absent from `audits.bettergov.ph` because `2005_Volume_III-B.pdf` contains only Maddela's Cash Flows (p. 210) and Property Tax breakdown (p. 419), with no municipal Balance Sheet or Income Statement row.
     - **CY 2004** (`2004_Volume_III-B.pdf` p. 266) and **CY 2007** (`2007_Volume_III-B.pdf` p. 278) have `null` Assets, Liabilities, and Equity.
     - Printed units change repeatedly: thousand pesos with 1 decimal (2002 to 2004) or 2 decimals (2006 to 2007), exact pesos with centavos (2008, 2009, 2010, 2012), and integer thousand pesos (2011, 2013).
     - Structured audit opinions are not in `audits.bettergov.ph` before 2017 (though `2008_Volume_III.pdf` p. 302 prints Maddela as `Qualified`, "Failure to conduct physical inventory of PPE").
   - Extending the live 2014 to 2025 municipal record would introduce multi-year holes, mixed reporting units, and missing audit opinions into `/budget#books` and `/data/town-accounts.*`.

5. **CY 2025 Volume II audit opinion and findings count nuance.**
   - Verified directly on `2025_Volume_II.pdf` PDF page 74 (printed page 70): row `4. Maddela` prints `Unmodified` with the `"Reasons for Opinion other than Unmodified"` column blank.
   - Because Volume II's table only lists bases for **modified** opinions (`Qualified`, `Adverse`, `Disclaimer`), `findings: []` for CY 2025 does **not** mean the full municipal Annual Audit Report contained zero operational audit observations or recommendations. It means there were zero opinion-modifying departures from IPSAS.
   - For CY 2017 to CY 2024, `audits.bettergov.ph` records **24** itemized modified-opinion bases across 8 Qualified years (2 in 2017, 1 in 2018, 1 in 2019, 2 in 2020, 3 in 2021, 5 in 2022, 5 in 2023, 5 in 2024; 2024 visually/text-verified on `2024_Volume_II.pdf` p. 101). None of those Volume II entries are barangay audit opinions.
   - Recommendation: do **not** publish `"0 audit findings"` for CY 2025 from Volume II alone. If historical modified-opinion bases (2017 to 2024) are ever surfaced on `/budget#books`, label them precisely as `"Reasons for a qualified opinion in COA Volume II"` rather than total audit findings.

## Complete verified barangay series (CY 2010 to CY 2025)

All 16 rows below were checked directly against the COA Annual Financial Report PDFs. Bold years (**2014 to 2025**) form the recommended candidate record `maddela-coa-barangay-finances-2014-2025`.

| Year | PDF file | PDF p. (Printed p.) | Printed unit | Acct std | Total brgys | With FS | Rate | Assets | Liabilities | Equity | Income / Revenue | Expenses | Net Income (Loss) |
|---:|---|---|---|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2010 | `2010_Volume_III.pdf` | 531 (531) | exact PHP | NGAS | n/a | 0 (`-`) | n/a | `-` | `-` | `-` | `-` | `-` | `-` |
| 2011 | `2011_Volume_III-A.pdf` | 302 (300) | thousand PHP (on p. 296) | NGAS | 32 | 32 | 100.00% | 43,489 | 357 | 43,132 | 35,905 | 35,025 | 880 |
| 2012 | `2012_Volume_III.pdf` | 660 (660) | **exact PHP** | NGAS | 32 | 32 | 100.00% | 60,984,227.41 | 363,625.88 | 60,620,601.53 | 47,596,678.45 | 30,108,128.71 | 17,488,549.74 |
| 2013 | `2013_Volume_III.pdf` | 852 (861) | thousand PHP | NGAS | 32 | 32 | 100.00% | 60,431 | 768 | 59,663 | 38,651 | 35,082 | 3,569 |
| **2014** | `2014_Volume_I.pdf` | 159 (141) | thousand PHP | NGAS | 32 | 32 | 100.00% | 65,449 | 584 | 64,864 | 43,418 | 37,387 | 6,031 |
| **2015** | `2015_Volume_I.pdf` | 227 (213) | thousand PHP | PPSAS | 32 | 32 | 100.00% | 75,149 | 984 | 74,165 | 49,037 | 38,903 | 10,133 |
| **2016** | `2016_Volume_I.pdf` | 196 (179) | thousand PHP | PPSAS | 32 | 32 | 100.00% | 91,759 | 1,557 | 90,201 | 49,125 | 38,790 | 10,334 |
| **2017** | `2017_Volume_I.pdf` | 199 (175) | thousand PHP | PPSAS | 32 | 32 | 100.00% | 112,846 | 8,496 | 104,350 | 59,604 | 46,068 | 13,537 |
| **2018** | `2018_Volume_I.pdf` | 195 (172) | thousand PHP | PPSAS | 32 | 32 | 100.00% | 122,862 | 8,831 | 114,031 | 64,733 | 55,042 | 9,691 |
| **2019** | `2019_Errata_I.pdf` | 12 (155) | thousand PHP | PPSAS | 32 | **32** | **100.00%** | **150,884** | **9,401** | **141,483** | **69,706** | **53,934** | **15,772** |
| **2020** | `2020_Volume_I.pdf` | 192 (169) | thousand PHP | IPSAS | 32 | 32 | 100.00% | 174,110 | 2,065 | 172,045 | 93,295 | 71,088 | 22,207 |
| **2021** | `2021_Volume_I.pdf` | 180 (158) | thousand PHP | IPSAS | 32 | 32 | 100.00% | 200,289 | 3,303 | 196,986 | 100,471 | 76,980 | 23,491 |
| **2022** | `2022_Volume_I.pdf` | 196 (178) | thousand PHP | IPSAS | 32 | **26** | **81.25%** | 191,210 | 3,256 | 187,954 | 100,711 | 79,801 | 20,909 |
| **2023** | `2023_Volume_I.pdf` | 239 (216) | thousand PHP | IPSAS | 32 | **31** | **96.88%** | 250,873 | 5,230 | 245,642 | 104,452 | 87,001 | 17,451 |
| **2024** | `2024_Volume_I.pdf` | 245 (223) | thousand PHP | IPSAS | 32 | 32 | 100.00% | 219,528 | 4,878 | 214,649 | 109,325 | 96,219 | 13,106 |
| **2025** | `2025_Volume_I.pdf` | 270 (245) | thousand PHP | IPSAS | 32 | 32 | 100.00% | 215,259 | 5,561 | 209,699 | 123,417 | 106,245 | 17,172 |

Notes on printed headers and rounding:
- Printed column headings are `Income` and `Net Income (Loss)` (or `Net Income/(Loss)`) in 2011 to 2014 and 2016 to 2025, and `Revenue` and `Surplus/(Deficit)` in 2015.
- Every year from 2014 to 2025 satisfies `|(Assets - Liabilities) - Equity| <= 1` and `|(Income - Expenses) - Net Income| <= 1` (in thousand pesos), reflecting COA rounding of underlying exact-peso totals to the nearest thousand pesos.
- National context from `2025_Volume_I.pdf` (PDF pp. 48 to 49, printed pp. 31 to 32): nationwide, 24,036 of 42,040 barangays (57.17%) and 1,891 of 2,311 Region II barangays (81.83%) submitted financial profiles for CY 2025; all 132 barangays in Quirino (including all 32 in Maddela) submitted in CY 2024 and CY 2025.

## Source registry

### New source required for `maddela-coa-barangay-finances-2014-2025`

#### `coa-afr-lgu-2019-errata-1`: 2019 Annual Financial Report, Local Government, Volume I, Errata

- Publisher: Commission on Audit; copy hosted by BetterGov.PH
- Original URL or direct-confirmation reference: `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2019_Errata_I.pdf`
- Document type: `pdf`
- Published at: `2021-03-02` (signed authorization date on ITO Form No. 04 cover sheet)
- Effective period: `Calendar year 2019` (corrects CY 2019 AFR Local Government Volume I originally published January 12, 2021: Executive Summary Table 4 p. v and Part III Financial Profile of Barangays pp. 146 to 196)
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:coa-barangay-2026-12` (independent reviewer to update on acceptance)
- Source state: `active`
- Evidence file and SHA-256: `2019_Errata_I.pdf` (30,385,993 bytes, 105 scanned pages), SHA-256 `dbf1c56cbd005470acd914be5e5bd14b30399462fdaf171668d0fbf756e28177`
- Notes: Scanned image-only PDF (no embedded text layer). Visually inspected page 1 (ITO Form No. 04 authorized March 2, 2021 by Director IV Carmelita O. Antasuda), page 12 (printed page 155, "As Corrected"), and page 64 (printed page 155, "As Published" highlighting the two-row upward shift in red). On PDF page 12 under Quirino, row `4 Maddela` prints: Total No. of Barangays `32`, No. of Barangays with FS `32`, Assets `150,884`, Liabilities `9,401`, Equity `141,483`, Income `69,706`, Expenses `53,934`, Net Income (Loss) `15,772` (in thousand pesos). Supersedes only the barangay table on PDF page 177 of `coa-afr-lgu-2019-volume-1`; municipal accounts on PDF page 128 of `coa-afr-lgu-2019-volume-1` are unaffected.

### Existing active sources in `src/data/civic/sources.json` re-verified for barangay pages (CY 2014 to 2018 and CY 2020 to 2025)

All 11 existing Volume I PDFs below were re-downloaded from their exact URLs in `src/data/civic/sources.json`, re-hashed, and confirmed to match their stored SHA-256 digests 100%, with each Maddela barangay row visually verified on the rendered page image.

| Source ID | Title | URL | SHA-256 (confirmed match) | Municipal PDF p. | Barangay PDF p. (Printed p.) | Retrieved / Verified |
|---|---|---|---|---:|---|---|
| `coa-afr-lgu-2014-volume-1` | 2014 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2014_Volume_I.pdf` | `9c9e3679c738f346c9c6762f1480d89861f156d256c555b48fda3c729792eaf5` | 111 | 159 (141) | 2026-12-30 |
| `coa-afr-lgu-2015-volume-1` | 2015 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2015_Volume_I.pdf` | `6f4a81ab029df86e2b43b80015be7cfcb73cc4a9c5ce9895e1d6590ac4a21164` | 169 | 227 (213) | 2026-12-30 |
| `coa-afr-lgu-2016-volume-1` | 2016 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2016_Volume_I.pdf` | `0afec2bdc3d6c85261318739c498f929fda2e428c8ad0d584b521ee497e7328f` | 140 | 196 (179) | 2026-12-30 |
| `coa-afr-lgu-2017-volume-1` | 2017 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2017_Volume_I.pdf` | `4a7fdd20c407d1f890610f0d0b91ff3bb9eeb676a23b9624856ea048180cd9b4` | 143 | 199 (175) | 2026-12-30 |
| `coa-afr-lgu-2018-volume-1` | 2018 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2018_Volume_I.pdf` | `6718e7e5f4f858bc7d110007317914e5acfa12886dc64daeda40aac5ad7195db` | 144 | 195 (172) | 2026-12-30 |
| `coa-afr-lgu-2020-volume-1` | 2020 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2020_Volume_I.pdf` | `599e0947c48e065f2716d7536996807a57ef18980928044ddd5554e276205022` | 144 | 192 (169) | 2026-12-30 |
| `coa-afr-lgu-2021-volume-1` | 2021 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2021_Volume_I.pdf` | `e86b69a9d2b03c656cb952f97000699add9da8cb34c1447b39e15b7932c5f70e` | 131 | 180 (158) | 2026-12-30 |
| `coa-afr-lgu-2022-volume-1` | 2022 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2022_Volume_I.pdf` | `fc6064b38eac016bac2722d2e5f0ac5ebbd96826f1b95e9daecd9b38fc3c19c9` | 136 | 196 (178) | 2026-12-30 |
| `coa-afr-lgu-2023-volume-1` | 2023 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2023_Volume_I.pdf` | `7f0835b6f6e247cadc0dc488b212bbd076ffeeff0dfbb97724a71d63f5b809d6` | 189 | 239 (216) | 2026-12-30 |
| `coa-afr-lgu-2024-volume-1` | 2024 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2024_Volume_I.pdf` | `838f6f813ec95e27563d3ff9905462ed6da2f51e745c7c2a36b8d571f9ac8696` | 195 | 245 (223) | 2026-12-30 |
| `coa-afr-lgu-2025-volume-1` | 2025 Annual Financial Report, Local Government, Volume I | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2025_Volume_I.pdf` | `1e73e710c781f0101e17bc42c0a24ee4dca900a6b8b4ffef53031d8bdf2b3d53` | 222 | 270 (245) | 2026-12-30 |

Also re-verified against `src/data/civic/sources.json`:
- `coa-afr-lgu-2019-volume-1` (`2019_Volume_I.pdf`, SHA-256 `4ecba0f2a6257fe54dca9fe7448cdec82373f903733dca546d4b9bd870beddb2`): municipal row on PDF p. 128 confirmed intact; barangay row on PDF p. 177 confirmed superseded by `coa-afr-lgu-2019-errata-1`.
- `coa-afr-lgu-2024-volume-2` (`2024_Volume_II.pdf`, SHA-256 `7a9f5b0e46a97f613601ee48df8cfcdcdd33b74fc5f32f1ff82bf4928e75b213`): PDF p. 101 confirmed (`Qualified` with 5 bulleted reasons).
- `coa-afr-lgu-2025-volume-2` (`2025_Volume_II.pdf`, SHA-256 `0b49cdbf50e2f2ccdfd3f64ca852b06675a96ba13127b8f9b73ae024d48aad0d`): PDF p. 74 confirmed (`Unmodified`, blank reasons column; only page mentioning Maddela).

### Additional inspected reference sources (not required for the 2014 to 2025 candidate record)

| Reference ID | Document / Endpoint | URL | Document type | SHA-256 (if PDF) | Role / Findings |
|---|---|---|---|---|---|
| `bettergov-coa-audits-api-maddela` | BetterGov.PH COA LGU API (`mun-maddela-quirino`, CC0-1.0) | `https://audits.bettergov.ph/api/v1/lgus/mun-maddela-quirino` | `dataset` | n/a | Discovery lead only. Matches 2014 to 2025 municipal figures 100%, but **serves uncorrected row-shifted CY 2019 barangay row (Saguday's data)**. Do not cite as primary evidence. |
| `coa-afr-lgu-2010-volume-3` | 2010 Annual Financial Report, Local Government, Volume III | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2010_Volume_III.pdf` | `pdf` | `c11908301ff5585cdaca755d23e5c0af0119cf9773535a39f88917b4a5bd8c39` | PDF p. 531: all 6 Quirino municipalities show `-` (0 barangays with FS). |
| `coa-afr-lgu-2011-volume-3a` | 2011 Annual Financial Report, Local Government, Volume III-A | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2011_Volume_III-A.pdf` | `pdf` | `2fa75965edbfcc2b574a231a676c1068dc0bd1ca3f889562bbf4690474832af9` | PDF p. 302 (printed p. 300): `0 Maddela` (32/32), thousand pesos (header on p. 296). |
| `coa-afr-lgu-2012-volume-3` | 2012 Annual Financial Report, Local Government, Volume III | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2012_Volume_III.pdf` | `pdf` | `4e3c77b099628fc1403bcc57efce0feee43543d657ff4c20349b072c3f5e27b2` | PDF p. 660 (printed p. 660): `4 Maddela` (32/32), **exact pesos with centavos**. |
| `coa-afr-lgu-2013-volume-3` | 2013 Annual Financial Report, Local Government, Volume III | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2013_Volume_III.pdf` | `pdf` | `15748ffc44c1d771c56c6fc109a8c1990ab0d5356680f9781d1afa5fdc4755f6` | PDF p. 852 (printed p. 861): `4 Maddela` (32/32), `(In Thousand Pesos)`. |
| `coa-afr-lgu-2013-errata-3` | 2013 Annual Financial Report, Local Government, Volume III, Errata | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2013_Errata_III.pdf` | `pdf` | `7d08100bd45b515d297a9cae7fb69c12b62c8d7c87537a60e442723b3d234b04` | 1 page; corrects Bato audit opinion (p. 713) only. |
| `coa-afr-lgu-2021-errata-1` | 2021 Annual Financial Report, Local Government, Volume I, Errata | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2021_Errata_I.pdf` | `pdf` | `983349ac6be0d3c646d880e6d221e0cbf78216b58c7e6bfb9d315c1d9d01db42` | 3 scanned pages, authorized 2022-10-18; corrects Cities table p. 100 (Cotabato City) only. |
| `coa-afr-lgu-2005-volume-3b` | 2005 Annual Financial Report, Local Governments, Volume III-B | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2005_Volume_III-B.pdf` | `pdf` | `22bd568dcf1ee625e7be92fbb3f7d01728442c6c14480c785bdd8453b1f9f50e` | Maddela appears only in Cash Flows (p. 210) and Property Tax (p. 419); no BS/I&E row. |
| `coa-afr-lgu-2008-volume-3` | 2008 Annual Financial Report, Local Government, Volume III | `https://huggingface.co/datasets/bettergovph/coa-audits/resolve/main/pdfs/lgu/2008_Volume_III.pdf` | `pdf` | `93e0f1335bcaabaada916ca68fbfad04bf35c5bd2f83d63234903409e8449466` | Municipal row p. 86 in exact pesos (`100,807,444.61` assets); opinion p. 302 (`Qualified`). |

## Candidate records

### `maddela-coa-barangay-finances-2014-2025`: Combined accounts of Maddela’s 32 barangays, 2014 to 2025

- Type: `transparency-document`
- Candidate data: Full ready-to-import JSON staged in `tmp/staged-coa-barangay.json`. Summary of `data`:
  - `unit`: `"thousand Philippine pesos"`
  - `barangayCount`: `32`
  - `series`: 12 annual rows (`2014` to `2025`), each carrying `year`, `barangayCount`, `submittedCount`, `assets`, `liabilities`, `equity`, `revenue`, `expenses`, and `netIncome` (exact COA printed values in thousand Philippine pesos; 2019 taken from `coa-afr-lgu-2019-errata-1`; 2025 latest totals: `32` of `32` barangays submitted, Assets `215,259`, Liabilities `5,561`, Equity `209,699`, Revenue/Income `123,417`, Expenses `106,245`, Net Income `17,172`).
  - `limitations`: `"These are combined totals for all 32 barangays of Maddela from the Commission on Audit Annual Financial Reports, printed in thousand Philippine pesos. They are not individual barangay budgets, and they are separate from the municipal government accounts shown in the town books section of the Budget page. Read from copies of the reports kept by BetterGov.PH, because the commission’s own site refused automated requests on December 30, 2026. The 2019 figures come from the commission’s official errata dated March 2, 2021, which fixed a row shift in the first 2019 report. Fewer than 32 barangays submitted financial statements in 2022 (26 of 32) and 2023 (31 of 32), so those two years leave out barangays that did not submit. What the barangays own and owe is counted on December 31 of each year, and 1 thousand peso differences in equity or net income come from rounding. Accounting rules changed in 2015 and 2020, so older years are not fully comparable."`
- Source IDs for the record:
  - `coa-afr-lgu-2014-volume-1`
  - `coa-afr-lgu-2015-volume-1`
  - `coa-afr-lgu-2016-volume-1`
  - `coa-afr-lgu-2017-volume-1`
  - `coa-afr-lgu-2018-volume-1`
  - `coa-afr-lgu-2019-errata-1`
  - `coa-afr-lgu-2020-volume-1`
  - `coa-afr-lgu-2021-volume-1`
  - `coa-afr-lgu-2022-volume-1`
  - `coa-afr-lgu-2023-volume-1`
  - `coa-afr-lgu-2024-volume-1`
  - `coa-afr-lgu-2025-volume-1`
- Claim-to-source mapping:
  - `unit`, `barangayCount`, `series`, `limitations`: all 12 source IDs above.
  - Atomic year mapping (`series.0` through `series.11`): each index maps directly to its corresponding calendar year PDF source ID (`series.0` -> `coa-afr-lgu-2014-volume-1`, ..., `series.5` -> `coa-afr-lgu-2019-errata-1`, ..., `series.11` -> `coa-afr-lgu-2025-volume-1`).
- Proposed status: `provisional` (reviewer-only acceptance sets `verified`)
- Effective from: `2014-01-01`
- Effective to: `2025-12-31`
- Update cadence: `annually`
- Review owner role: `BetterMaddela budget and finance reviewer`
- Proposed next review date: `2027-10-20` (aligned with `maddela-coa-accounts-2014-2025`, within 366 days of review, when COA typically releases the CY 2026 AFR)
- Applicable publication gate: `Budgets, transparency, procurement, and projects` (`docs/data/DATA_CONTRACT.md`)
- Gate evidence:
  - Official COA Annual Financial Report Volume I PDFs (plus COA's signed March 2, 2021 ITO Form No. 04 errata for CY 2019), each hashed with SHA-256 and visually checked on the rendered page image.
  - Document dates / calendar-year reporting periods kept strictly separate from retrieval date (`2026-12-30`).
  - Kept strictly separate from the municipal government accounts (`maddela-coa-accounts-2014-2025`), cash-basis SRE statements, and national GAA appropriations.
- Limitations or notes:
  - Maintainer note: COA prints column headings `Income` and `Net Income (Loss)` in 2014 and 2016 to 2025, and `Revenue` and `Surplus/(Deficit)` in 2015; staged field names `revenue` and `netIncome` align with `maddela-coa-accounts-2014-2025`. Partial-submission years are 2022 (`26` of `32`) and 2023 (`31` of `32`); 2019 is 100% (`32` of `32`) per the March 2, 2021 errata.

Reviewer-only acceptance fields (`lastVerified`, `acceptedBy`, `acceptedAt`, `nextReviewOn`, and final `status: "verified"`) must be added only after independent review.

## Direct-confirmation log

Not performed. All values come from archived official Commission on Audit Annual Financial Report PDFs; no phone, email, or in-person confirmation with the Municipal Accountant or COA Region II was carried out.

## Conflicts and unresolved items

| Item | Competing claims or missing evidence | Source IDs checked | Why blocked/not found | Required next action |
|---|---|---|---|---|
| CY 2019 Maddela barangay aggregate row (RESOLVED) | `audits.bettergov.ph` and `2019_Volume_I.pdf` (PDF p. 177) show `9` of `32` barangays, Assets `34,574`, Net Income `(471)` (actually Saguday's shifted row); COA's signed `2019_Errata_I.pdf` (PDF p. 12, printed p. 155, dated 2021-03-02) shows `32` of `32` barangays, Assets `150,884`, Net Income `15,772`. | `bettergov-coa-audits-api-maddela`, `coa-afr-lgu-2019-volume-1`, `coa-afr-lgu-2019-errata-1` | Resolved in favor of COA's official signed errata (`2019_Errata_I.pdf`). | Use `coa-afr-lgu-2019-errata-1` for 2019; optionally notify BetterGov.PH of the uncorrected 2019 barangay row shift in `audits.bettergov.ph`. |
| Direct byte-for-byte check against `coa.gov.ph` | `coa.gov.ph` returned HTTP 403 Cloudflare challenge on `2026-12-30`; PDFs were inspected from BetterGov.PH's HuggingFace archive (`bettergovph/coa-audits`). | `coa-afr-lgu-2014-volume-1` through `2025`, `coa-afr-lgu-2019-errata-1` | Automated access blocked by Cloudflare on `coa.gov.ph`. | Keep the archival-copy disclosure in `data.limitations`; a human reviewer with a browser can spot-check SHA-256 hashes directly against `coa.gov.ph`. |
| CY 2010 to CY 2013 barangay aggregates | CY 2010 has 0 submitted barangay FS; CY 2012 prints exact pesos with centavos rather than thousand pesos; CY 2011 and CY 2013 are in thousand pesos. | `coa-afr-lgu-2010-volume-3` through `2013` | Excluded from `maddela-coa-barangay-finances-2014-2025` to preserve a uniform integer thousand-peso unit and 1-to-1 alignment with `maddela-coa-accounts-2014-2025`. | Keep excluded from the 2014 to 2025 series; if needed later, review as a separate historical record preserving exact 2012 pesos. |
| CY 2002 to CY 2013 municipal COA history | CY 2005 lacks Balance Sheet and Income Statement rows for Maddela in `2005_Volume_III-B.pdf`; CY 2004 and CY 2007 have `null` Assets/Liabilities/Equity; units alternate across decimal thousand pesos, exact pesos, and integer thousand pesos. | `bettergov-coa-audits-api-maddela`, `coa-afr-lgu-2005-volume-3b`, `coa-afr-lgu-2008-volume-3` | Not clean to merge into `maddela-coa-accounts-2014-2025`. | Keep `maddela-coa-accounts-2014-2025` unchanged. |
| Individual barangay finances and barangay audit opinions | COA LGU AFR Volume I prints municipal-level combined barangay totals only; Volume II covers provinces, cities, and municipalities only. | `coa-afr-lgu-2025-volume-1`, `coa-afr-lgu-2025-volume-2` | Not published in COA LGU AFR volumes. | State clearly in `data.limitations` that figures are combined totals for all 32 barangays and not individual barangay budgets or audit opinions. |
| Full CY 2025 municipal Annual Audit Report observations | `2025_Volume_II.pdf` (p. 74) lists `Unmodified` with no modified-opinion reasons; full standalone Maddela CY 2025 AAR PDF could not be fetched from `coa.gov.ph` (403). | `coa-afr-lgu-2025-volume-2` | Volume II does not report non-modifying audit recommendations. | Do not claim `"0 audit findings"` for CY 2025 from Volume II alone. |

## Media rights

| Item | Creator/rights holder | Source | License/permission | Attribution | Modified? | Restrictions | Publication recommendation |
|---|---|---|---|---|---|---|---|
| None | n/a | n/a | n/a | n/a | n/a | n/a | No media files proposed in this handoff. |

## Researcher self-check

- [x] Every candidate claim maps to source IDs.
- [x] Original sources, dates, periods, and limitations are recorded.
- [x] Conflicts and unsuccessful searches are disclosed.
- [x] High-risk claims are not marked verified without their full gate evidence.
- [x] No guessed value, secret, private contact detail, or machine-local path is included.
- [x] Research did not directly change production data.
