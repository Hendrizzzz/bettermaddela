# Missing data and how you can help

BetterMaddela leaves facts out rather than guessing. This list shows what the site still
needs, why each item is missing, and what kind of evidence unlocks it.

Before sending a record or photo, read [the civic data contract](DATA_CONTRACT.md) and
[CONTRIBUTING.md](../../CONTRIBUTING.md). Keep private phone numbers, personal addresses,
and screenshots of private chats out of GitHub issues and pull requests.

## 1. Local facts that need Maddela offices or official papers

These are the highest-impact gaps for residents. Most cannot be found on national sites
and require a current municipal document or direct confirmation from the responsible office.

| Gap | What is missing now | What we need to publish it |
| --- | --- | --- |
| **Citizen's Charter and service steps** | Local fees, required papers, processing times, and office hours for Civil Registry, Business Permits (BPLO), Real Property Tax (*amilyar* early-payment discount), RHU, MSWDO (PWD and senior aid), Agriculture (seeds/fertilizer), Building Permits, Garbage collection days, and local scholarships. | Current Maddela Citizen's Charter (PDF or clear copy of posted boards) or direct confirmation from each office. |
| **Municipal office contacts** | Only the Mayor's office email is confirmed. Missing phone numbers, official emails, and hours for Treasurer, Assessor, Civil Registrar, BPLO, Engineering, MSWDO, Agriculture, Health, and Council Secretary. | Official directory, signed notice, or direct office confirmation of public numbers. Never submit personal mobile numbers as office lines. |
| **Local emergency hotlines** | Direct numbers for Maddela Police (PNP), Fire (BFP), and Rescue (MDRRMO) are withheld; only national 911 and Red Cross 143 are shown. | Two official confirmations plus a safe, pre-arranged test with the office (highest gate in [DATA_CONTRACT.md](DATA_CONTRACT.md)). |
| **Approved municipal budget and 2026 statements** | Approved Municipal Annual Budget (FY 2025, 2026, 2027) and 2026 quarterly Statements of Receipts and Expenditures (SRE). Previously blocked because `fdpp.dilg.gov.ph` is offline and the old FY 2024 ABR had a 1-year column conflict. | Signed annual budget ordinance or current BLGF/FDPP SRE sheets with clear reporting periods. |
| **Land Bank public-market loan status** | Withheld due to a conflict: Q4 2025 SOIPB showed ₱231.98M released while 2024–2025 SREs reported ₱300M borrowed. | Current signed Statement of Indebtedness, Payments and Balances (SOIPB) or Municipal Treasurer confirmation resolving the numbers. |
| **Ordinances after July 2020 and resolutions** | Our ordinance list stops at July 2020, and we have no Sangguniang Bayan resolutions or current local Revenue Code. | Official ordinance/resolution index or full signed copies from the Office of the Secretary to the Council. |
| **Official 2025–2028 roster and department heads** | Signed COMELEC proclamation (to confirm full legal names for the 6 councilors still in ballot order), official confirmation for the 3 community-reported added council seats (ABC, SK Federation, IPMR), any council vacancy/succession papers, and a current Municipal Department Heads roster. | Signed proclamation, appointment papers, or current official LGU roster. |
| **Places to visit and festival details (`/visit`)** | Verified entrance/boat fees, opening hours, and river safety rules for Governor's Rapids, Kimmalugong Falls, and other sites; official Panagsasalog Festival dates; reusable ground photos for barangays and spots currently using satellite views. | Official tourism/municipal fee schedule or ordinance, and original photos with clear reuse permission (e.g. CC BY 4.0) and photographer credit. |

## 2. Withheld records waiting on offline or blocked portals

Twenty older records are archived in
[`research/2026-12-withheld-records.json`](../../research/2026-12-withheld-records.json)
because their portals went offline, blocked automated visits, or had unresolved conflicts:

- **NIA Region II irrigation projects** (Lusod INIP close-conduit ₱62.6M, 14-unit solar pump ₱132.2M, Balligui SPIP, Cabaruan CARP-IC, plus 2 excluded FY 2027 NIA lines: South Balligui and Lower Villahermosa) — `region2.nia.gov.ph` fails TLS verification.
- **DPWH CY 2025–2026 contracts** (56 items) and **Quirino Provincial BAC 2025 bid notices** — portals block automated requests and need manual browser verification.
- **Signed FY 2027 national budget (GAA)** — our `/budget#national` page tracks the Dec 23, 2026 bicameral report; replace it with the enacted law once DBM prints the signed FY 2027 GAA (`nextReviewOn: 2027-01-15`).

## 3. Public national datasets that can be researched online

These do not require visiting Town Hall and can be submitted as research handoffs under
[DATA_CONTRACT.md](DATA_CONTRACT.md). *(BIR Zonal Values under DO 030-2022, DepEd basic
education schools for SY 2025–2026, and COA 32-barangay combined finances for CY 2014–2025
were verified and published on the site in December 2026.)*

- **DOH health facilities (Barangay Health Stations and non-PhilHealth clinics)** — verified blocked on December 30, 2026: `nhfr.doh.gov.ph`, `doh.gov.ph`, `ro2.doh.gov.ph`, and `hfsrb.doh.gov.ph` all return HTTP 403 (Cloudflare / Azure WAF) to automated requests, and live `data.gov.ph` has no NHFR/BHS dataset. Needs a manual browser export from `https://nhfr.doh.gov.ph/VActivefacilitiesList` (with retrieval date and SHA-256) or a signed current BHS masterlist from Maddela RHU or the Quirino Provincial Health Office.
- **DTI CMCI competitiveness scores (2015–2024)** and **Quirino 6-town comparison** (Maddela alongside Diffun, Cabarroguis, Aglipay, Saguday, and Nagtipunan on BLGF, CMCI, and SGLG).
- **COA 2002–2013 municipal accounts** (`audits.bettergov.ph/api/v1/lgus/mun-maddela-quirino`, verified against COA PDFs).
- **UP Project NOAH flood and landslide susceptibility maps** — only after direct confirmation with local disaster officials and clear labeling as modeled susceptibility, not live warnings.

## How to contribute a missing item

1. **Open a GitHub issue** using [Report a wrong or missing fact](../../.github/ISSUE_TEMPLATE/1-wrong-fact.yml) with the official URL, document title, publisher, and date (or submit a research handoff Markdown file in `research/` following the template in [DATA_CONTRACT.md](DATA_CONTRACT.md)).
2. **Include original evidence, not screenshots of chats.** For photos you took yourself, state the location, date taken, and that you release the photo under CC BY 4.0 (or your preferred compatible license).
3. **A maintainer reviews and accepts the record** before it enters `src/data/civic/records.json`.
