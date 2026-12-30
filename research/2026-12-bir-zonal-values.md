# BetterMaddela research handoff: BIR zonal values for Maddela, Quirino

- Prepared by: bettermaddela-bir-research-2026-12
- Prepared at: 2026-12-30T10:00:35+08:00
- Research cutoff: 2026-12-30 (Asia/Manila)
- Scope included: BIR Region 3, RDO No. 16, the latest listed order for Maddela, its workbook, 32 barangay matches, class legend, per-square-metre amounts, comparison with BetterGov and storage size.
- Scope excluded: other municipalities, earlier valuations, parcel identification, tax calculations, binding advice, publication and changes to production files.
- Methods and access limits: public BIR listing and linked ZIP, direct BIFF8 cell decoding, a separate row comparison, accepted local geography records and statute text. No browser automation or challenge bypass. The BIR site returned HTML for robots.txt with no applicable rules, the public dataset service allowed access and the CDN returned an XML 403 for robots.txt. The linked ZIP was public (HTTP 200). SubayBAYAN disallowed crawling and the BLGF robots request met an Azure WAF page. Neither site was crawled.

**Finding.** On 30 December 2026 the BIR listed Department Order 030-2022 for Maddela. The third revision took effect on 24 June 2022. The 583 amounts run from PHP 6 to PHP 1,438 per square metre. All 32 headings resolve to the project’s PSGC list. This handoff supports a dated schedule. Whether a replacement schedule governs a particular transfer remains open.

## Source registry

### bir-zonal-values: Zonal Values

- Publisher: Bureau of Internal Revenue
- Original URL: <https://www.bir.gov.ph/zonal-values>
- Document type: webpage
- Published at: No separate publication date supplied in the evidence used.
- Effective period: Listing checked on 2026-12-30
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Revenue Region 3 - Tuguegarao, Cagayan. Public dataset 178, active record 795 lists Maddela under RDO No. 16-Cabarroguis, Quirino and Department Order 030-2022. The listing alone does not settle which values apply to a filing.

### bir-rdo16-do-030-2022: RDO No. 16 - Cabarroguis, Quirino.xls

- Publisher: Bureau of Internal Revenue
- Original URL: <https://bir-cdn.bir.gov.ph/local/pdf/RDO%20No.%2016%20-%20Cabarroguis%20Quirino_copy_copy.zip>
- Document type: dataset
- Published at: No separate publication date supplied in the evidence used.
- Effective period: Third revision from 2022-06-24. Notice gives no end date.
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: `RDO No. 16 - Cabarroguis Quirino_copy_copy.zip` `e1db8a97b3227a6ddad41eb3b3dc8c178fa01bc2d58bb0882206ae76c5270e91`
- Notes: Department of Finance order dated 2022-05-24. SHA-256 covers the ZIP. Its sole XLS member has SHA-256 40800c6d8fd9311adc506a8343e27480322d441daf6120c80907b1435c47df39. Notice row 8, Sheet 4 (DO 30-22) rows 6-35, 68-101 and 2191-3027. Source spells the CR and GL labels Comemrcial Regular and Governmenrt Land.

### ra-8424: Republic Act No. 8424

- Publisher: Congress of the Philippines (Lawphil, Arellano Law Foundation)
- Original URL: <https://lawphil.net/statutes/repacts/ra1997/ra_8424_1997.html>
- Document type: law
- Published at: No separate publication date supplied in the evidence used.
- Effective period: See the cited provisions. No end date asserted.
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Tax Reform Act of 1997, approved 1997-12-11. National Internal Revenue Code sections 24(D)(1), 88(B) and 102. Read with later amendments and RA 12001. No rate or liability is asserted.

### ra-12001: Republic Act No. 12001

- Publisher: Congress of the Philippines (Lawphil, Arellano Law Foundation)
- Original URL: <https://lawphil.net/statutes/repacts/ra2024/ra_12001_2024.html>
- Document type: law
- Published at: No separate publication date supplied in the evidence used.
- Effective period: See the cited provisions. No end date asserted.
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Real Property Valuation and Assessment Reform Act, approved 2024-06-13. Sections 16, 18(a)(3), 29 and 31 distinguish approved schedules of market values from the transitional rule.

### psa-psgc-maddela: Municipality of Maddela | Philippine Statistics Authority

- Publisher: Philippine Statistics Authority
- Original URL: <https://psa.gov.ph/classification/psgc/barangays/0205704000>
- Document type: webpage
- Published at: 2026-07-13
- Effective period: PSGC as of 2026-06-30; barangay count as of 2025-07-31; population reference 2024-07-01
- Retrieved at: 2026-08-17
- Verified at: 2026-08-17
- Verifier: bettermaddela-review-2026-08-17-a
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Municipality summary and 32-row barangay table independently inspected. The PSA page states CC BY 4.0 unless otherwise indicated. Maintainer (Hendrizzzz) reconfirmed this source directly on 2026-08-23; content confirmed current.
- Existing source. The dates and verifier above belong to the accepted registry. This handoff checked the local record on 2026-12-30 and did not fetch this source again.

### psa-psgc-2026q2-xlsx: Philippine Standard Geographic Code (PSGC), Second Quarter 2026 publication datafile

- Publisher: Philippine Statistics Authority
- Original URL: <https://psa.gov.ph/system/files/scd/PSGC-2Q-2026-Publication-Datafile.xlsx>
- Document type: dataset
- Published at: 2026-06-30
- Effective period: Second Quarter 2026 PSGC publication
- Retrieved at: 2026-08-17
- Verified at: 2026-08-17
- Verifier: bettermaddela-review-2026-08-17-a
- Source state: active
- Evidence file and SHA-256: `PSGC-2Q-2026-Publication-Datafile.xlsx` `31892bc2bdde3ea0682562d9412b5bab4d45a0be5e5a5b4f6c9d7714b94bca5d`
- Notes: The evidence file was independently downloaded through the public PSA page and its SHA-256 matched the submitted hash. Every displayed municipality and barangay value was also checked against the live PSA PSGC page.
- Existing source. The dates and verifier above belong to the accepted registry. This handoff checked the local record on 2026-12-30 and did not fetch this source again.

### subaybayan-lime-cy2025-details: DILG SubayBAYAN LIME-20 detail pages for the 23 Maddela CY 2025 records

- Publisher: Department of the Interior and Local Government - SubayBAYAN
- Original URL: <https://subaybayan.dilg.gov.ph/lime/3203?source=RBME>
- Document type: webpage
- Published at: No separate publication date supplied in the evidence used.
- Effective period: All 23 CY 2025 detail pages as retrieved 2026-12-22; representative URL shown
- Retrieved at: 2026-12-22
- Verified at: 2026-12-22
- Verifier: research-agent-projects-2026-12
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Updates the existing source of the same id.
- Existing source. The dates and verifier above belong to the accepted registry. This handoff checked the local record on 2026-12-30 and did not fetch this source again.

### bettergov-bir-20261207: BIR Zonal Values — Philippines, linked to PSGC

- Publisher: BetterGov.ph
- Original URL: <https://huggingface.co/datasets/bettergovph/bir-zonal-values>
- Document type: dataset
- Published at: No separate publication date supplied in the evidence used.
- Effective period: Downloaded by BetterGov on 2026-12-07
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: `zonal_values_site_build_2026-12-07.zip` `519e8d3a52bd213713620a8a32f85dc420b8df1e36049cc2ef3f44ca6403a5f0`
- Notes: Discovery and comparison only. Revision b53a8f62a9989dc84ca43e9c2f238367c3512b18. The staged values come exclusively from BIR. The comparison used the raw extraction CSV, not BetterGov’s PSGC choices.
- [Comparison ZIP pinned to the inspected revision](https://huggingface.co/datasets/bettergovph/bir-zonal-values/resolve/b53a8f62a9989dc84ca43e9c2f238367c3512b18/raw/zonal_values_site_build_2026-12-07.zip). Its published checksum matched the download.

### ra-8293: Republic Act No. 8293

- Publisher: Congress of the Philippines (Lawphil, Arellano Law Foundation)
- Original URL: <https://lawphil.net/statutes/repacts/ra1997/ra_8293_1997.html>
- Document type: law
- Published at: No separate publication date supplied in the evidence used.
- Effective period: See the cited provisions. No end date asserted.
- Retrieved at: 2026-12-30
- Verified at: 2026-12-30
- Verifier: bettermaddela-bir-research-2026-12
- Source state: active
- Evidence file and SHA-256: Online text only.
- Notes: Intellectual Property Code, approved 1997-06-06. See sections 175 and 176 on data, official texts and government works.

## Candidate records

### bir-zonal-values-maddela: BIR zonal values for land in Maddela, third revision

- Type: `barangay-dataset`
- Candidate data: [Local staging file](../tmp/staged-bir-zonal-values.json), ignored by Git. It contains one `record` and four new `sources`. Reuse the three existing source IDs below without duplicating them. The file contains 583 rows, 32 summaries, 62 printed legend codes, 18 used codes and the XLS digest.
- Source IDs for the record: `bir-zonal-values`, `bir-rdo16-do-030-2022`, `psa-psgc-maddela`, `psa-psgc-2026q2-xlsx`, `subaybayan-lime-cy2025-details`, `ra-8424`, `ra-12001`.
- Claim-to-source mapping: `bir-zonal-values` establishes the listing date. It and `bir-rdo16-do-030-2022` establish the order, office and geography. The ZIP supplies the order date, start date, revision, workbook identity, legend, units, cells and computed statistics. Both PSA sources supply the names and codes for rows and summaries. `subaybayan-lime-cy2025-details` supports the Ylanan abbreviation only. The order and both tax laws support the limitations. Each data field has an entry in `claimSources`.
- Proposed status: `provisional` for the dated BIR schedule. Hold current-filing claims and any street assignment at row 2255.
- Effective from: 2022-06-24
- Effective to: open in the BIR Notice. No end date inferred.
- Update cadence: monthly and immediately after a new order, market value schedule, source change or correction.
- Review owner role: BetterMaddela barangay and statistics data steward
- Proposed next review date: 2027-01-30, or sooner on a change.
- Applicable publication gate: base and ordinary changing facts. Require independent review of the workbook, geographic joins, dates, wording and applicable schedule. A reviewer must supply `lastVerified`, `acceptedBy`, `acceptedAt`, `nextReviewOn` and final status. No acceptance is implied by source inspection.
- Gate evidence: the BIR listing, file hashes, source boundaries, cross-checks and exceptions below. Do not import the staged wrapper as a production file or expose it through public data exports.
- Limitations: BIR zonal values help set the tax base for capital gains, estate and donor's taxes. They do not tell you what land will sell for. Where the old schedule still applies, a sale generally uses the highest of the zonal value, the assessor's fair market value and the selling price. Gifts and estates use the property value on the date of the gift or death. Confirm which schedule applies with BIR RDO No. 16 in Cabarroguis before filing.

### How to reproduce the extraction

1. On the BIR Zonal Values page select Revenue Region 3 - Tuguegarao, Cagayan. The public page loads [dataset 178](https://bir-cms-ws.bir.gov.ph/api/pub/templates/178/datasets?per_page=3000) with the site’s public client-website-id 2 and origin https://www.bir.gov.ph. Of four region records, only active record 795 lists Maddela. Its order is 030-2022 and its File and Files Collection point to the same archive. A bare API request returned 403. The ordinary page configuration returned 200.
2. Hash the 255,924-byte archive and its only member, `RDO No. 16 - Cabarroguis, Quirino.xls` (1,093,120 bytes). Compare the two SHA-256 values under `bir-rdo16-do-030-2022`. A second download returned the same ZIP digest. The ZIP is the source object. The member digest is also in `data.workbookSha256`. No binary belongs in the repository.
3. Read the Notice, rows 6 to 11. Row 8 gives 30-2022, third revision, Excel serial 44736 (1900 date system), through “Present”. Row 9 closes the second revision on 23 June 2022. Use the actual tab `Sheet 4 (DO 30-22)`. Rows 6 to 35 date the order 24 May 2022. Use the explicit Notice and 12 repeated effectivity cells for the start date. The signing date and the general immediate-effect clause do not identify that date by themselves.
4. In the current tab, take the 32 Maddela blocks between province rows 2191 and 3029. The first municipality header is at 2192 and Nagtipunan starts at 3030. Read A as street or subdivision, B as vicinity, C as classification and D as the final third-revision PHP amount per square metre. Exclude headings, order identifiers, date cells, separators and notes. Keep the 583 numeric class rows from 2196 to 3026 in order. Do not deduplicate repeated text or equal amounts.
5. Split the two legend columns in rows 70 to 75 and 77 to 101 at the first whitespace run. Preserve case, punctuation and spelling in the descriptions. `CR` reads “Comemrcial Regular” and `GL` reads “Governmenrt Land”. `GP` reads “General Purposes”. The map includes A and A1 through A50. The codes used here are A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, CR, I, RR, X.
6. Strip outer cell whitespace only. Keep the barangay heading after its prefix, including parenthetical text and stars. Reset context per block. When a street extends down the table, `streetFromRow` identifies the printed cell (488 continuations). Reset vicinity on a new street. `vicinityFromRow` identifies 14 shared vicinity cells. These are reading aids. For exact source cells restore a blank wherever one of these references is present. A genuinely absent vicinity remains null (26 rows).
7. Agricultural descriptions under named streets or ALL OTHER STREETS have no explicit street. Leave those 39 street cells null instead of attaching them to the last named street. Keep ALL LOTS where it heads the block. The fortieth null street is row 2255. Read `streetPrinted` there and `classificationPrinted` at rows 2361, 2561 and 2562 to reconstruct the original punctuation. Never treat stars as new class codes.
8. Count by slug and compute minimum, maximum and distinct class codes directly from the rows. Keep the numeric values and text PSGC codes separate. Slugs use the project’s accent removal and hyphen rules. Do not merge the two Poblacion or the two Villa Hermosa groups.

### Barangay reconciliation

The reference is `barangay-dataset-2026q2` in the accepted civic records. All 32 PSGC codes and slugs are distinct. The BIR does not supply PSGC identifiers. The following are project joins. Min and max are PHP per square metre across all classes, with no estimate of a typical property price.

| BIR heading | PSGC name | PSGC code | Slug | Sheet rows | Count | Min | Max | Classes |
|---|---|---|---|---|---:|---:|---:|---|
| `POBLACION NORTE` | Poblacion Norte | `0205704017` | `poblacion-norte` | 2196 to 2235 | 40 | 10 | 1438 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR, X |
| `POBLACION SUR` | Poblacion Sur | `0205704036` | `poblacion-sur` | 2246 to 2279 | 34 | 10 | 1263 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR |
| `ABBAG` | Abbag | `0205704001` | `abbag` | 2288 to 2303 | 16 | 9 | 345 | A1, A2, A3, A4, A10, A12, A14, A15, A16, A27, A47, A50, RR |
| `BALLIGUI` | Balligui | `0205704003` | `balligui` | 2312 to 2329 | 18 | 8 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `BUENAVISTA` | Buenavista | `0205704005` | `buenavista` | 2337 to 2353 | 17 | 9 | 1265 | A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR |
| `CABARUAN` | Cabaruan | `0205704006` | `cabaruan` | 2361 to 2378 | 18 | 9 | 1150 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR |
| `CABUAAN` | Cabua-an | `0205704007` | `cabua-an` | 2386 to 2400 | 15 | 6 | 205 | A1, A2, A3, A4, A5, A10, A12, A14, A16, A27, A47, A48, A50, RR |
| `COFCAVILLE` | Cofcaville | `0205704008` | `cofcaville` | 2409 to 2426 | 18 | 9 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `DIDUYON` | Diduyon | `0205704009` | `diduyon` | 2435 to 2451 | 17 | 9 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, RR |
| `DIPINTIN` | Dipintin | `0205704010` | `dipintin` | 2460 to 2476 | 17 | 9 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, RR |
| `DIVISORIA NORTE` | Divisoria Norte | `0205704011` | `divisoria-norte` | 2485 to 2502 | 18 | 8 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `DIVISORIA SUR (BISANGAL)` | Divisoria Sur | `0205704004` | `divisoria-sur` | 2511 to 2528 | 18 | 8 | 320 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `DUMABATO NORTE` | Dumabato Norte | `0205704012` | `dumabato-norte` | 2536 to 2552 | 17 | 9 | 415 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, RR |
| `DUMABATO SUR` | Dumabato Sur | `0205704013` | `dumabato-sur` | 2561 to 2579 | 19 | 9 | 1150 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, I, RR |
| `JOSE ANCHETA` | Jose Ancheta | `0205704038` | `jose-ancheta` | 2589 to 2604 | 16 | 6 | 185 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `LUSOD` | Lusod | `0205704014` | `lusod` | 2612 to 2634 | 23 | 9 | 1270 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR |
| `MANGLAD` | Manglad | `0205704015` | `manglad` | 2644 to 2657 | 14 | 6 | 210 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A50, RR |
| `PEDLISAN` | Pedlisan | `0205704016` | `pedlisan` | 2665 to 2680 | 16 | 6 | 215 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SAN BERNABE` | San Bernabe | `0205704019` | `san-bernabe` | 2688 to 2705 | 18 | 8 | 325 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SAN DIONISIO I` | San Dionisio I | `0205704021` | `san-dionisio-i` | 2714 to 2729 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SAN MARTIN` | San Martin | `0205704023` | `san-martin` | 2738 to 2753 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SAN PEDRO` | San Pedro | `0205704024` | `san-pedro` | 2762 to 2777 | 16 | 6 | 240 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SAN SALVADOR` | San Salvador | `0205704025` | `san-salvador` | 2786 to 2801 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `SANTO NIÑO` | Santo Niño | `0205704026` | `santo-nino` | 2810 to 2824 | 15 | 6 | 240 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, RR |
| `SANTO TOMAS` | Santo Tomas | `0205704027` | `santo-tomas` | 2833 to 2848 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `VILLA AGULLANA` | Villa Agullana | `0205704034` | `villa-agullana` | 2857 to 2872 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `VILLA GRACIA` | Villa Gracia | `0205704028` | `villa-gracia` | 2881 to 2896 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `STA. MARIA (VILLA IMELDA) **` | Santa Maria | `0205704039` | `santa-maria` | 2905 to 2922 | 18 | 9 | 330 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `VILLA HERMOSA NORTE` | Villa Hermosa Norte | `0205704030` | `villa-hermosa-norte` | 2932 to 2950 | 19 | 9 | 700 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, I, RR |
| `VILLA HERMOSA SUR` | Villa Hermosa Sur | `0205704029` | `villa-hermosa-sur` | 2960 to 2977 | 18 | 9 | 1405 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A50, CR, RR |
| `VILLA YLANAN` | Villa Jose V Ylanan | `0205704037` | `villa-jose-v-ylanan` | 2987 to 3002 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |
| `YSMAEL` | Ysmael | `0205704032` | `ysmael` | 3011 to 3026 | 16 | 6 | 218 | A1, A2, A3, A4, A5, A10, A12, A14, A15, A16, A27, A47, A48, A50, RR |

### Evidence checks and exceptions

- `bettergov-bir-20261207` is a comparison only. In the comparison ZIP, read `bir_zonal_values_psgc_hierarchy_fixed_with_source_urls.csv.gz`. Select manifest record 795, `Sheet 4 (DO 30-22)` and Maddela (municipality 0205704000). Decode `raw_row_cells_json` and join by one-based source row. There were 583 unique rows on each side, no omissions, extras, heading differences or four-cell differences after outer trimming. The double space inside the vicinity at 2460 is intentional. No amount was null, nonnumeric, nonfinite, zero or negative.
- BetterGov matched 552 rows and left 31 unmatched against its Q2 2024 geography. All 552 supplied codes agree with the local dataset. Here 28 headings match by case alone. CABUAAN matches Cabua-an uniquely after removing the hyphen (15 rows). VILLA YLANAN matches the only Ylanan in Maddela (16 rows). The accepted `subaybayan-maddela-cy2025-municipal-works` record pairs the short title with Villa Jose V Ylanan in project RLIP-25-02-57-04-000-3, [detail 3206](https://subaybayan.dilg.gov.ph/lime/3206?source=RBME). This is a local cross-check, with no fresh DILG access.
- DIVISORIA SUR (BISANGAL) retains the full official name before the qualifier. STA. MARIA (VILLA IMELDA) ** expands to Santa Maria and note 2924 confirms the former name. No general, bare Poblacion, VILLA NORTE or VILLA SUR heading occurs in this revision. The shorter Villa labels occur in earlier revisions only. Final coverage is 583 matched rows and zero unmatched.
- One star marks a more specific agricultural description. Notes 2237 and 2238 correct Thiam and Pastores. See 2380 for the Cabaruan class, 2453 for the Diduyon road, 2581 and 2582 for the Dumabato Sur road and classes, and 2952 and 2979 for the two Villa Hermosa national roads. Printed marks and one-based row numbers preserve these distinctions.

### Storage and release checks

- Staging file SHA-256: `08a8b65c047f3a24481faedb4a384b93e0f8677e805c9f65c3689af28c564a8e`. Minified UTF-8 with one final LF weighs 137,070 bytes, or 10,582 bytes with Node gzipSync defaults. The record by itself is 9,581 bytes gzipped. The full staging file is 3.13% of the 337,920-byte (330 KiB) page budget in `scripts/check-output.mjs`.
- A standalone gzip measurement cannot predict page weight. The static export can repeat values in HTML, hydration data and scripts. Keep the full table off unrelated pages. After an accepted integration run `bun install --frozen-lockfile` and `bun run verify`, including the actual exported page check. This research changes no route or production data.

## Conflicts and unresolved items

| Item | Competing claims or missing evidence | Source IDs checked | Why blocked or unresolved | Required next action |
|---|---|---|---|---|
| Current filing basis | The BIR lists DO 030-2022. RA 12001 sections 16, 18, 29 and 31 provide for replacement schedules and transitional valuation. | bir-zonal-values, bir-rdo16-do-030-2022, ra-12001 | No newer BIR order was listed. That does not establish the absence of a certified Quirino schedule. A [DOF order archive](https://www.dof.gov.ph/department-order/) sample (pages 1, 2, 23 and 45) was incomplete for recent years. Public searches for a Quirino schedule were inconclusive. BLGF access stopped at its WAF. | Before asserting present applicability, check the published schedule and effective date with the provincial assessor or BIR RDO 16. Withhold an unconditional current claim. |
| Poblacion Sur, 2255 | A contains `….` and B is blank. C and D give RR and PHP 488. | bir-rdo16-do-030-2022, bettergov-bir-20261207 | Neither the punctuation nor the previous row proves the street. | Preserve the row in the barangay count. Do not attach it to G. Madarang St without confirmation. |
| Order labels and spellings | The Notice uses 30-2022 and a long tab reference. The worksheet headers use 030-22. The Notice introduction misspells Maddela and the web list misspells Cabarroguis in the municipality text. | bir-zonal-values, bir-rdo16-do-030-2022 | Resolved by the active order field, Notice row 8, the order body and 32 municipality headers. The previous tab name also differs from Notice row 9. | Retain the exact current tab and the zero-padded order identifier. Never pool older revisions. |
| Tax wording | A sale price is not a general input for a gift or inheritance. | ra-8424, ra-12001, bir-rdo16-do-030-2022 | The three-way test applies under the transition. An approved replacement changes the comparison. | Keep the conditional wording and distinguish the gift or death date from the sale date. Do not calculate liability. |

No direct confirmation was performed. There is no confirmation log.

## Media rights

| Item | Creator or rights holder | Source | License or permission | Attribution | Modified? | Restrictions | Publication recommendation |
|---|---|---|---|---|---|---|---|
| Government schedule and official text | BIR, DOF and Congress | bir-rdo16-do-030-2022, bir-zonal-values, ra-8424, ra-12001, ra-8293 | RA 8293 sections 175 and 176 | Credit the issuing bodies and order | Factual extraction, grouping and summary | Check agency approval for commercial use of government works where applicable. No blanket license for third-party material. | Link to the official file. No raw workbook, seal, signature or other media included. |
| Barangay names and codes | PSA | psa-psgc-maddela, psa-psgc-2026q2-xlsx | Existing registry records CC BY 4.0 unless otherwise indicated | Credit PSA, Q2 2026 PSGC | Names joined to BIR rows and slugs added | Retain provenance and identify modifications. | Use reviewed factual fields only. |
| Alias and comparison | DILG and BetterGov.ph | subaybayan-lime-cy2025-details, bettergov-bir-20261207 | Comparison only | Identify sources in research | No media copied | No transfer of rights assumed. | Do not redistribute either source archive or project imagery. |

## Researcher self-check

- [x] Every candidate claim maps to source IDs.
- [x] Original sources, dates, periods and limitations are recorded.
- [x] Conflicts, unsuccessful searches and access limits are disclosed.
- [x] No high-risk claim is marked verified by the preparer.
- [x] No guessed amount, private contact, secret or machine-local path is included.
- [x] Research did not directly change production data.
