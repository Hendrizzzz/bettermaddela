# BetterMaddela research handoff: public projects (December 2026)

- Prepared by: research-agent-projects-2026-12 (automated; needs independent human review)
- Research cutoff and retrieval date for every source: 2026-12-22
- Builds on: `2026-08-projects-evidence.md`, `2026-08-dpwh-subaybayan-municipal-works.md`
- Scope: DPWH, DILG SubayBAYAN, NIA, DA/PRDP, DepEd, DOH, NEA, provincial and PhilGEPS project records for Maddela, Quirino
- Proposed records: `projects.json` in the research scratch folder, all `provisional`
- Statuses are quoted as published. An award, a start or 100% progress is not reported as completion.

## Findings

### 1. SubayBAYAN now lists 20 municipal works for 2026

The LIME-20 listing filtered to Maddela went from 43 records on 2026-08-28 to 63 ("Showing 1-20 of 63 items").
All 63 detail pages were read. The 20 new records are all funding year 2026:

- 16 are "Completed" at "100.00%", with a combined obligation of **PHP 58,387,770.48**.
- 4 are "Not Yet Started", with no amounts.

| Code (LIME-26-02-57-04-) | Title | Barangay | Status | Obligation (PHP) | Page |
|---|---|---|---|---:|---|
| 000-1 | Concreting of farm to market road (Phase I) Dipintin | Dipintin | Completed | 2,996,302.59 | /lime/34920 |
| 000-2 | Concreting of farm to market road | Cofcaville | Completed | 2,992,659.85 | /lime/34923 |
| 000-3 | Concreting of farm to market road | Abbag | Completed | 2,498,669.60 | /lime/34927 |
| 000-4 | Concreting of farm to market road | Villa Jose V Ylanan | Completed | 1,996,414.93 | /lime/34928 |
| 000-5 | Concreting of farm to market road, Calaocan St. | Villa Hermosa Norte | Completed | 1,989,699.60 | /lime/34944 |
| 000-6 | Concreting of farm to market road Cabua-an | Cabua-an | Completed | 1,995,946.07 | /lime/35114 |
| 000-7 | Concreting of farm to market road, Panay Road | Santo Niño | Completed | 3,991,162.41 | /lime/35115 |
| 000-8 | Concreting of farm to market road at Padua St. Phase II | Dipintin | Completed | 2,995,046.93 | /lime/35117 |
| 000-9 | Construction of drainage canal along Bonifacio Street | Poblacion Sur | Completed | 14,974,803.57 | /lime/35124 |
| 000-10 | Concreting of farm to market road, Purok 7 | Balligui | Completed | 4,984,811.13 | /lime/35258 |
| 000-11 | Concreting of farm to market road | San Martin | Completed | 1,995,405.67 | /lime/35259 |
| 000-12 | Construction of water system | Pedlisan | Completed | 1,498,528.35 | /lime/35260 |
| 000-13 | Concreting of FTMR at Villa Hermoza Sur-Balligui Road Phase II | Villa Hermosa Sur | Completed | 4,995,136.40 | /lime/35261 |
| 000-14 | Rehabilitation of Gonzalo St. | Lusod | Completed | 4,992,814.32 | /lime/39946 |
| 000-15 | Concreting of farm to market road | Villa Agullana | Not Yet Started | not shown | /lime/39984 |
| 000-16 | Construction of school building | Villa Hermosa Sur | Not Yet Started | not shown | /lime/39985 |
| 000-17 | Opening of farm to market road Phase I | Santo Niño | Completed | 2,494,206.18 | /lime/39986 |
| 000-18 | Opening of FTMR @ Sta. Maria-Nibanan Phase IV | Santa Maria | Not Yet Started | not shown | /lime/39987 |
| 000-19 | Construction of street lights | Divisoria Sur | Completed | 996,162.88 | /lime/42046 |
| 000-20 | Opening of farm to market road Purok 7 Ysmael-Villa Gracia | Ysmael | Not Yet Started | not shown | /lime/46556 |

The full page address is `https://subaybayan.dilg.gov.ph` + the path + `?source=RBME`. The fund-source field is blank on all 20.

Derived figure: the 11 completed 2026 road works that state a length (10 concretings plus Gonzalo St.) add up to
2,846 linear metres (249+300+210+129+112+285+180+406+133+391+451). Item 000-4 gives only an area (720 sq m) and is left out.

### 2. Municipal works by funding year (chartable)

| Funding year | Records | Completed | Not yet started | Total obligation (PHP) |
|---|---:|---:|---:|---:|
| 2022 | 2 | 2 | 0 | 2,937,802.42 |
| 2023 | 2 | 2 | 0 | 2,984,164.33 |
| 2024 | 16 | 16 | 0 | 46,231,329.30 |
| 2025 | 23 | 23 | 0 | 56,377,539.81 (22 have an amount) |
| 2026 | 20 | 16 | 4 | 58,387,770.48 (16 have an amount) |

Sums are computed from the page TOTAL rows. The 2022 and 2023 values reflect only two encoded records each. Do not
present them as low spending; chart 2024 to 2026 or label the gap.

### 3. One 2025 municipal work changed status

RLIP-25-02-57-04-000-12, Concreting of Sang-Aydi Disimungal Road Phase II (Villa Gracia), was "Not Yet Started" in August
and is now "Completed" (https://subaybayan.dilg.gov.ph/lime/3232?source=RBME). Its accomplishment table still shows
"Php 0.00" for both obligation and disbursement. The other 22 records match August in status and amount.

### 4. Municipal works can be mapped

The project pages publish before, during and completed photos, and many files carry GPS coordinates. I checked up to two
"Completed" photos per 2025-2026 work and tested each point against the site's COD-AB boundary.

- 37 of the 43 works have a usable point: all 16 completed 2026 works and 21 of the 23 works of 2025.
- Every chosen point is inside Maddela. 32 fall in the listed barangay.
- 5 fall in a neighbouring barangay: LIME-26-000-3, -5 and -13, RLIP-25-000-2 and LIME-25-000-6. This may be the
  simplified boundary or a road that crosses it. They carry a `coordinateNote`.
- No point: the four not-started works, RLIP-25-000-11 and LIME-25-000-8.
- Some files conflict with others in the same set. One San Martin photo is geotagged in Dumabato Norte. The proposal uses
  the first photo that falls in the listed barangay.
- FY 2022-2024 photos were not checked for GPS.

### 5. DPWH contracts can be mapped back to 2016, but only from a republished copy

DPWH's portal, API and main website could not be read today (see Access limits). BetterGov.ph publishes a CC0 copy of the
portal data: https://huggingface.co/datasets/bettergovph/dpwh-transparency-data (detail file uploaded 2026-01-16). The
latest start date in it is 2025-11-24, so its statuses are about a year old.

- **303 contracts** have a title that places them in Maddela, infrastructure years 2016-2025.
- **233 have a coordinate inside Maddela**: 232 from the portal and 1 (24BK0059) from DPWH's own flood-control layer.
- 19 have only a portal coordinate outside Maddela, and 51 have none. Several outside points sit at the DPWH district
  office in Cabarroguis. All 19 are withheld from the proposal.
- DPWH marks no coordinate as verified (`verified: false` wherever one is given).
- Statuses in the copy: 288 Completed, 14 On-Going, 1 For Procurement.

| Infrastructure year | Contracts | Portal budget (PHP) |
|---|---:|---:|
| 2016 | 33 | 133,316,410.91 |
| 2017 | 41 | 146,668,374.37 |
| 2018 | 36 | 360,107,615.81 |
| 2019 | 26 | 814,115,379.80 |
| 2020 | 36 | 431,468,431.29 |
| 2021 | 12 | 233,734,349.39 |
| 2022 | 29 | 357,915,653.75 |
| 2023 | 35 | 614,344,692.26 |
| 2024 | 26 | 497,025,845.39 |
| 2025 | 29 | 544,603,650.90 |

2019 is dominated by one contract: 19B00043, San Pedro Bridge, PHP 538,743,981.34, Completed. The set differs from the 262
August count for 2016-2024 (274 here) because it also takes misspelled ("QURINO") and cut-off titles.

How far to trust the copy: all 27 CY 2025 budgets that overlap the values accepted in August match exactly. All 4 Maddela
rows in DPWH's own ArcGIS flood-control layer match on amount. It is still a secondary source, so a reviewer must decide
whether it passes the gate.

### 6. What the DPWH "budget" figure means

August left this open. The copy holds ABC, budget and award amount as separate fields, for example 24BK0059: ABC
34,300,000; budget 34,295,321.46; award 33,257,083.98. DPWH's ArcGIS layer labels the same 34,295,321.46 `ContractCost`,
and that holds on all 4 rows. For these 4 the portal figure is DPWH's contract cost, not the ABC. That is not proven for
other contracts, so keep the label "DPWH portal budget figure". The copy has no award amounts for 2016-2017.

### 7. The 56 CY 2025-2026 DPWH records could not be refreshed

Nothing newer than 2026-08-28 was obtained, so I cannot say what changed since August. Two points came up:

- The board misses two CY 2025 contracts whose titles are misspelled or cut off: **25BK0081**, gabion works at the main canal,
  Cabaruan Communal Irrigation System (PHP 13,965,062.68), and **25BK0006**, access road to Pedlisan Falls
  (PHP 4,886,161.51). The copy lists 25BK0081 as On-Going at 100% and 25BK0006 as Completed. The August research note
  listed 25BK0081 as Completed.
- Cost by status from the August record, for the chart: CY 2025 Completed 22 contracts, PHP 362,932,971.26; CY 2025 On-Going
  7 contracts, PHP 172,271,306.66; CY 2026 On-Going 1 contract, PHP 10,498,254.94; CY 2026 For Procurement 26
  contracts with no amount.

### 8. DPWH farm-to-market road inspections

DPWH's public DA-FMR layers (ArcGIS, queried live) hold these Maddela contracts, all "Completed":

| Contract | Road | Inspection record | Point | Layer |
|---|---|---|---|---|
| 22BK0094 | Brgy. San Salvador FMR | 2022-12-19 | 16.412648, 121.681451 | DA_FMR_FY2022_LiveView |
| 24BK0090 | Brgy. Dumabato Norte FMR | 2024-11-07 | 16.351194, 121.655773 | DA_FMR_FY2024_LiveView |
| 24BK0089 | Brgy. San Bernabe FMR | 2025-02-07 | 16.385518, 121.682007 | DA_FMR_FY2024_LiveView |
| 25BK0087 | Divisoria FMR, Brgy. Divisoria Norte | 2026-05-07 | 16.395097, 121.724895 | DA_FMR_FY2025_LiveView |

No Maddela record appears in the FY2021 layer. The FY2023 layer rejected the query. The FY2025 layer adds nothing since August.

### 9. NIA projects: no new evidence that could be opened

| Project | Last supported stage | December result |
|---|---|---|
| Lusod INIP close conduit | Notice of Award posted 2026-07-01 | Lead only: search results describe a Notice to Proceed for NCB-R02-QUI01R-26 posted 2026-07-13. Page not opened. |
| 14-unit solar pump package | Invitation to Bid, bids due 2026-07-20 | No award or contractor found. |
| Cabaruan CIS (CARP-IC) | Turned over 2021-10-29 | No later NIA stage found. DPWH canal works 25BK0081 are at the same system. |

For Lusod, a page of the Region II development council gives the scale: "The LINIP is a PHP 787 million diversion type dam
project which will irrigate 1,046 hectares of farmlands in seven barangays of Maddela benefitting 685 farmers"
(https://rdc.rdc2.gov.ph/?p=1849). That is a proposal-stage endorsement, not a contract amount or progress.

The Senate committee annex of NIA's FY 2026 program (Wikimedia Commons copy, read as text) does not name Maddela or Lusod.

### 10. Older PRDP road

PRDP reports the groundbreaking of the 6 km PRJ-Lusod-Manglad farm-to-market road "With a project cost of 52. 7 million pesos"
(https://prdp.da.gov.ph/quirino-kicks-off-construction-of-prj-lusod-manglad-fmr/). The image paths are dated October 2019. The
page is a groundbreaking story; no completion evidence was found. Not proposed as a record.

### 11. Lead worth chasing: PHP 200 million building in Santa Maria

Search results show a Philippine Information Agency story dated 2026-11-20: the Provincial Government of Quirino broke
ground on 2026-11-05 for a P200-million multi-purpose building in Barangay Santa Maria, funded under the FY 2025 LGSF-FALGU.
The page returned HTTP 403, so this is **not evidence yet**. A person should open
https://pia.gov.ph/news/quirino-breaks-ground-for-p200-m-multi-purpose-building-in-maddela-town/ in a browser. Do not
confuse it with DPWH contract 25BK0105, a multi-purpose building also in Sta. Maria (PHP 38,402,477.96, On-Going at 0% in August).

### 12. Photos

15 SubayBAYAN photos, 1,299 to 4,080 px wide, are in the research media folder with a sidecar text file each. They cover 15
works in 2025 and 2026. The strongest are Sang-Aydi road (3232), Villa Sur-Balligui road (3204), Balligui (3219), the Divisoria
Sur street lights (42046), the classroom building (16704) and the Poblacion Sur mini gym (27564).

- Reuse basis: the site footer says "All content is in the public domain unless otherwise stated", plus RA 8293 Sec. 176.1.
- The same footer also says "Copyright 2018 ... All rights reserved". A reviewer should settle this.
- Five images carry the Quirino provincial seal in a camera stamp. The Pedlisan tank photo has a Google map inset; crop it.
- The pages give no captions. Sidecar captions are written from the project title, barangay and code.
- Before-and-after pairs exist on nearly every 2025-2026 completed work and could make a strong picture feature.

## Stale on the site today

1. The municipal board stops at CY 2025 and shows 22 of 23 completed. The source now shows 23 of 23, plus 20 works for 2026.
2. `maddela-works-portal-aggregates` says 43 LIME-20 records. The portal now lists 63.
3. Nine project and procurement records passed `nextReviewOn` on 2026-11-24 to 2026-11-26. With the proposal merged into a
   temporary copy, the repo validator still reported 28 existing records as overdue across all topics.
4. The four DPWH project photos were due for review on or about 2026-09-28.
5. The DPWH, Lusod and solar pump entries still rest on August evidence. Keep their "as of" dates visible.
6. Earlier notes say the LGU has no website. Search results now show `maddela-quirino.gov.ph`. It returned HTTP 403, so its
   ownership and content are unconfirmed.

## Conflicts

| Item | Detail | Treatment |
|---|---|---|
| RLIP-25-000-12 | Completed, but PHP 0.00 obligated and disbursed | Status quoted; amount omitted |
| RLIP-25-000-14 | Obligation 1,494,601.02, disbursement 1,497,601.02 | Both kept, noted |
| RLIP-24-000-15 | Obligation 5,989,235.14, disbursement 6,991,235.14 | Both kept, noted |
| RLIP-24-000-17 and -18 | Code says 24, funding year says 2023 | Funding year used |
| 25BK0021, 25BK0044, 25BK0092 | On-Going at 100% in August | Not treated as completed |
| 24BK0059 | Portal point is in Cabarroguis; DPWH's ArcGIS point is in Maddela | ArcGIS point used, noted |
| 20BK0136, 20BK0142 | One contract covers Aglipay and Maddela | Kept, flagged |
| "Cabaruan" solar pump | A search result ties a P65.77 million solar project to a Barangay Cabaruan served by NIA's Isabela system | Not Maddela on the evidence seen; excluded |

## Not found

- DepEd, DOH or NEA project records for Maddela from 2026. DPWH's 25BK0133 (Maddela District Hospital) stays at its August stage.
- A DA Region II project notice: its site search returned only a corn map download for Maddela.
- 2026 PhilGEPS awards for Maddela. The notice site loads, but no Maddela notice could be read without its search service.
- Any physical progress percentage for Lusod.
- Maddela items in BetterGov's copy of the FY 2027 DPWH proposed program, beyond three bridge items whose road name includes
  "Maddela". Their municipality is not stated, so they are not claimed.

## Access limits

| Source | Result on 2026-12-22 |
|---|---|
| transparency.dpwh.gov.ph and api.transparency.dpwh.gov.ph | HTTP 403, Cloudflare challenge. Not bypassed. August read this API through a third-party proxy; that was not repeated because the brief forbids getting round a block. |
| www.dpwh.gov.ph | Bot-check page in place of content |
| region2.nia.gov.ph | TLS connection dropped, three clients, repeated |
| pia.gov.ph, maddela-quirino.gov.ph, quirinoprovince.gov.ph, nea.gov.ph | HTTP 403 |
| mirror.pia.gov.ph | No connection |
| SubayBAYAN LFP detail pages (26 older projects) | Listing opens and still shows 26. The detail pages returned "An internal server error occurred." August values stand. |

Process notes: SubayBAYAN's robots.txt disallows crawlers. Only the Maddela pages the task named were read, about one request
per second. Two web-fetch helper agents were started early, against the brief's no-subagents rule; both returned only access
errors and nothing here rests on them.

## Source registry

| Source | Publisher | Type | Date | Used for |
|---|---|---|---|---|
| SubayBAYAN LIME-20 listing and 63 detail pages | DILG | Primary | Live | Findings 1-4, 12 |
| SubayBAYAN photo files (15, hashed) | DILG | Primary | 2025-09-29 to 2026-11-19 uploads | Finding 12 |
| DA_FMR_FY2021 to FY2025_LiveView, ArcGIS | DPWH | Primary | Live | Finding 8 |
| FloodControl_Data_Completed, ArcGIS | DPWH | Primary | Edited 2025-09-04 | Findings 5, 6 |
| dpwh-transparency-data (SHA-256 953f0bf9...) | BetterGov.ph | Secondary copy of DPWH data | 2026-01-16 | Findings 5-7 |
| dpwh-nep-2027 | BetterGov.ph | Secondary | 2026-10-08 | Not found |
| RDC2 page p=1849 | Region II development council | Government | Not captured | Finding 9 |
| PRDP Lusod-Manglad story | DA-PRDP | Primary | About October 2019 | Finding 10 |
| NIA FY 2026 program annex | Senate committee report, Wikimedia copy | Copy of a primary document | FY 2026 | Finding 9 |

ArcGIS root: https://services1.arcgis.com/IwZZTMxZCmAmFYvF/arcgis/rest/services
