# BetterMaddela research handoff: DepEd schools and DOH health facilities in Maddela

- Prepared by: `research-agent:schools-health-2026-12`
- Prepared at: `2026-12-30T10:25:00+08:00`
- Research cutoff: `2026-12-30`
- Governing documents: `AGENTS.md`, `docs/data/DATA_CONTRACT.md`, `docs/data/MISSING_DATA.md`, `scripts/validate-civic-data.mjs`
- Scope included:
  - **Part A — DepEd basic education schools in Maddela, Quirino (Maddela Zone I & Maddela Zone II districts):** Primary verification of the latest publicly downloadable official DepEd national school dataset (School Year **2025–2026** via DepEd Project Bukas Machine-Ready Files on `www.deped.gov.ph`), cross-checked against SY 2024–2025 and SY 2023–2024 LIS enrollment archives, SY 2023–2024 BEIS/NSBI public-school resource archives, DepEd Policy and Planning Service Technical Notes, PSA PSGC 2Q 2026 barangay codes (`barangay-dataset-2026q2`), and existing GAA/DPWH school mentions in `src/data/civic/records.json`.
  - **Part B — DOH health facilities in Maddela, Quirino (Barangay Health Stations, RHU, Hospital, Clinics):** Primary verification of `nhfr.doh.gov.ph`, `doh.gov.ph`, `ro2.doh.gov.ph`, `hfsrb.doh.gov.ph`, live `data.gov.ph` API catalog, `openstat.psa.gov.ph`, `quirinoprovince.gov.ph`, and all 26 official CY 2026 PhilHealth accredited health-facility PDFs beyond the 10 already published in `maddela-philhealth-facilities-2026`, plus evaluation of third-party mirrors and OSM/UP WebGIS datasets.
- Scope excluded:
  - Direct edits to `src/data/civic/records.json`, `src/data/civic/sources.json`, or any UI/code files.
  - Higher-education institutions (e.g., Quirino State University Maddela Campus), TESDA centers, and Alternative Learning System (ALS) community learning centers (not included in DepEd's school-level LIS enrollment CSVs).
  - School contact numbers, principal names, emergency hotlines, and personal data printed in PhilHealth PDFs (deliberately excluded under `DATA_CONTRACT.md`).
- Staged output: `tmp/staged-schools-health.json` contains **only** Part A (`maddela-deped-schools-sy2025-2026` and its 5 new primary DepEd source entries, staged as `provisional`). **Part B (DOH Barangay Health Stations / NHFR) is withheld/blocked and omitted from `tmp/staged-schools-health.json`.**
- Methods and access limits:
  - `robots.txt` was checked on every accessed host before fetching, and all HTTP 403 / WAF / Cloudflare / TLS refusals were respected immediately with zero circumvention or spoofing.
  - **Accessible official `.gov.ph` sources:** `https://www.deped.gov.ph/machine-ready-files/` and its direct ZIP/PDF downloads under `https://www.deped.gov.ph/wp-content/uploads/` (HTTP 200; `robots.txt` allows crawling outside `/wp-admin/`); `https://www.philhealth.gov.ph/partners/providers/facilities/accredited/` and all 19 additional CY 2026 PDFs checked (HTTP 200); `https://api.data.gov.ph/api/public/dataset/search` (HTTP 200, live catalog contains 175 datasets total); `https://openstat.psa.gov.ph/PXWeb/api/v1/en/DB` (HTTP 200); `https://quirinoprovince.gov.ph/wp-sitemap.xml` (HTTP 200).
  - **Blocked, offline, or auth-gated official portals (not bypassed):**
    - `https://nhfr.doh.gov.ph/` and `https://nhfr.doh.gov.ph/robots.txt` → **HTTP 403 Cloudflare** (`Attention Required! | Cloudflare`).
    - `https://doh.gov.ph/robots.txt` → **HTTP 403 Cloudflare** (`Just a moment...`).
    - `https://ro2.doh.gov.ph/` and `https://ro2.doh.gov.ph/robots.txt` → **HTTP 403 Azure WAF**.
    - `https://hfsrb.doh.gov.ph/` and `https://hfsrb.doh.gov.ph/robots.txt` → **HTTP 403 Cloudflare** (`Attention Required! | Cloudflare`).
    - `https://region2.deped.gov.ph/robots.txt` → **HTTP 403 Microsoft-Azure-Application-Gateway/v2**.
    - `https://ebeis.deped.gov.ph/` and `https://ebeis.deped.gov.ph/robots.txt` → **HTTP 403** (`Error 503 Server Termporarily Unavailable` / `support.lis.deped.gov.ph/forbidden`).
    - `https://sdo-quirino.com.ph/` (DNS A record `23.111.189.130`) → **Connection timeout** (aborted after 12 s and 25 s).
    - `https://nid.deped.gov.ph/public-dashboard/region/Region%20II/division/Quirino` → **HTTP 502 Bad Gateway** (`Microsoft-Azure-Application-Gateway/v2`; `www.nid.deped.gov.ph` fails TLS hostname verification `ERR_TLS_CERT_ALTNAME_INVALID`).
    - `https://stride.deped.gov.ph/` → **HTTP 200 login gateway only** (`views/login.html`; requires DepEd credentials and OTP).
    - `https://services5.arcgis.com/KIpFXsYgUlJPgoun/arcgis/rest/services/CHEDDepEdTesda_WFL1/FeatureServer?f=json` → **Error 499 Token Required**.
    - `https://www.deped.gov.ph/wp-json/wp/v2/*` → **HTTP 401 `rest_forbidden`**.
  - All temporary downloaded archives and PDFs were stored outside the repository and are not committed.

---

## Executive summary

| Track | Verification verdict | Exact findings as of 2026-12-30 | Staged in `tmp/staged-schools-health.json`? |
| --- | --- | --- | --- |
| **Part A — DepEd Basic Education Schools** | **PASSES** primary-source & freshness gate (`provisional` for reviewer acceptance) | Official DepEd Project Bukas **SY 2025–2026** archive (`Enrollment-in-SY-2025-2026.zip`, last modified `2026-07-23`) downloaded directly from `www.deped.gov.ph` with SHA-256 verification: **41 schools** (**36 public** — 17 in Maddela Zone I, 19 in Maddela Zone II — and **5 private**) with **9,901 learners** (8,852 public; 1,049 private). Identical 41 school IDs confirmed across SY 2023–2024, SY 2024–2025, and SY 2025–2026. **29 of 32** official barangays have at least one public school (**31 of 32** have any school; only **Dumabato Norte** has none listed). No official coordinates are published in DepEd's files. | **Yes** (`maddela-deped-schools-sy2025-2026` + 5 primary DepEd source entries) |
| **Part A (supplementary) — SY 2023–2024 BEIS/NSBI Public School Resources** | **VERIFIED BUT OLDER** (2 school years behind SY 2025–2026) | Official DepEd SY 2023–2024 Facilities, Personnel, WASH/Utilities, and ICT ZIPs downloaded directly from `www.deped.gov.ph` with SHA-256 hashes (36 public schools: 458 teachers, 396 instructional classrooms, 36/36 electricity, 36/36 water at school level, 34/36 internet). Documented below for reviewer awareness; **not** mixed into the fresh SY 2025–2026 record. | **No** (older reporting period; left to reviewer discretion) |
| **Part B — DOH Health Facilities (BHS & non-PhilHealth clinics)** | **BLOCKED** (primary DOH portals return HTTP 403 WAF/Cloudflare) | `nhfr.doh.gov.ph`, `doh.gov.ph`, `ro2.doh.gov.ph`, and `hfsrb.doh.gov.ph` all returned HTTP 403 blocks. Live `data.gov.ph` (175 datasets total) has zero NHFR/BHS datasets. Scanning all 19 additional official PhilHealth CY 2026 PDFs confirmed **0 Barangay Health Stations** and **0 new Maddela facilities** beyond the 5 already published in `maddela-philhealth-facilities-2026`. Third-party mirror (`philapi.org` → `jongsky25/bhw-connect-dashboard`), OCHA Jan 2021 counts, and OSM/UP WebGIS extracts fail the primary-source gate and are withheld. | **No** (blocked; requires manual human DOH NHFR export or RHU/PHO confirmation) |

---

## Source registry

### Part A — Primary DepEd sources (staged in `tmp/staged-schools-health.json`)

#### `deped-machine-ready-files-index`: Machine-Ready Files (Project Bukas) | Department of Education

- Publisher: Department of Education (DepEd)
- Original URL or direct-confirmation reference: `https://www.deped.gov.ph/machine-ready-files/`
- Document type: `webpage`
- Published at (when supplied): not supplied on page
- Effective period (when supplied): Official Project Bukas proactive-disclosure portal as accessed `2026-12-30`; hosts SY 2017–2018 through SY 2025–2026 enrollment archives and SY 2023–2024 school-characteristics modules
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:schools-health-2026-12`
- Source state (`active` or `superseded`): `active`
- Evidence file and SHA-256 (for downloaded evidence): live webpage (HTTP 200; 287,075 bytes)
- Notes: Publishes DepEd's **Terms of Use and Fair Use Policy** under Executive Order No. 2, s. 2016: users may share and adapt the datasets with attribution to DepEd, no indication of DepEd involvement/endorsement/association, no modification beyond editorial changes, redistribution under the same license, and no ranking of schools or cross-year assessment comparisons.

#### `deped-enrollment-sy2025-2026-zip`: Enrollment in SY 2025-2026 (DepEd Project Bukas Machine-Ready Files)

- Publisher: Department of Education — Policy and Planning Service (Learner Information System)
- Original URL or direct-confirmation reference: `https://www.deped.gov.ph/wp-content/uploads/Enrollment-in-SY-2025-2026.zip`
- Document type: `dataset`
- Published at (when supplied): `2026-07-23` (HTTP `Last-Modified: Thu, 23 Jul 2026 01:57:17 GMT`)
- Effective period (when supplied): School Year 2025–2026
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:schools-health-2026-12`
- Source state (`active` or `superseded`): `active`
- Evidence file and SHA-256 (for downloaded evidence): `Enrollment-in-SY-2025-2026.zip` (2,981,421 bytes) — SHA-256 `ab4d7e24b3a46a99db2c76dee5279a976e4c3a76062e79f7217e70dc6dd1b450`; inner member `Enrollment-in-SY-2025-2026/enrollment_2025-26.csv` (18,840,355 bytes; 60,204 nationwide rows; 83 columns) — inner SHA-256 `8c80173a7fc29eb3dd7b9e018d603022c731713d794945a8c9c2a2f0f190ee9e`
- Notes: File is Windows-1252 (`cp1252`) encoded so byte `0xF1` in School ID `104340` decodes accurately as `Sto. Niño ES`. Exact filter `province == "QUIRINO"` and `municipality == "MADDELA"` returns 41 schools (36 Public, 5 Private) and 9,901 learners; zero other rows nationwide match `"Madd"` in Quirino or `"Maddela"` in municipality. Includes official `Modified Curricular Offering Classification` and Strengthened SHS pilot Grade 11 columns (`g11_sshs_acad_*`, `g11_sshs_techpro_*`). Contains no coordinate columns.

#### `deped-enrollment-sy2024-2025-zip`: Enrollment in SY 2024-2025 (DepEd Project Bukas Machine-Ready Files)

- Publisher: Department of Education — Policy and Planning Service (Learner Information System)
- Original URL or direct-confirmation reference: `https://www.deped.gov.ph/wp-content/uploads/Enrollment-in-SY-2024-2025.zip`
- Document type: `dataset`
- Published at (when supplied): `2025-10-15` (HTTP `Last-Modified: Wed, 15 Oct 2025 01:34:40 GMT`)
- Effective period (when supplied): School Year 2024–2025
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:schools-health-2026-12`
- Source state (`active` or `superseded`): `active`
- Evidence file and SHA-256 (for downloaded evidence): `Enrollment-in-SY-2024-2025.zip` (2,962,042 bytes) — SHA-256 `fd5dd74a62b828608c62335b7c324ddf05be58e3f05465fee68854795f5b1a92`; inner `Enrollment in SY 2024-2025/enrollment_2024-25.csv` (19,223,401 bytes; 60,129 rows; UTF-8) — inner SHA-256 `dd14e211bb32d8b80450c1e061397f6d7d3c819cef2070f204ddf33395ff5dac`
- Notes: Yields the exact same 41 Maddela school IDs (36 Public, 5 Private) and 10,081 learners (9,029 public; 1,052 private), independently confirming the secondary TeacherPH SY 2024–2025 enrollment total noted in `research/2026-12-people.md` directly from DepEd's primary CSV.

#### `deped-enrollment-sy2023-2024-zip`: Enrollment in SY 2023-2024 (DepEd Project Bukas Machine-Ready Files)

- Publisher: Department of Education — Policy and Planning Service (Learner Information System)
- Original URL or direct-confirmation reference: `https://www.deped.gov.ph/wp-content/uploads/Enrollment-in-SY-2023-2024.zip`
- Document type: `dataset`
- Published at (when supplied): `2025-10-15` (HTTP `Last-Modified: Wed, 15 Oct 2025 01:24:58 GMT`)
- Effective period (when supplied): School Year 2023–2024
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:schools-health-2026-12`
- Source state (`active` or `superseded`): `active`
- Evidence file and SHA-256 (for downloaded evidence): `Enrollment-in-SY-2023-2024.zip` (2,969,709 bytes) — SHA-256 `a10f4d0f9082919c13b3a091774c8231c99c95b1b1872310714107013b77dbbb`; inner `Enrollment in SY 2023-2024/enrollment_2023-24.csv` (19,010,469 bytes; 60,167 rows; UTF-8) — inner SHA-256 `cb9457d1dd12cccde880e0d8065212f16a4a5970ac525d5e2f8c90069f1c3657`
- Notes: Yields the exact same 41 Maddela school IDs (36 Public, 5 Private) and 10,556 learners (9,507 public; 1,049 private).

#### `deped-school-characteristics-tech-notes-2025`: Technical Notes on the School Characteristics Data

- Publisher: Department of Education — Policy and Planning Service
- Original URL or direct-confirmation reference: `https://www.deped.gov.ph/wp-content/uploads/School-Characteristics-Technical-Notes.pdf`
- Document type: `pdf`
- Published at (when supplied): `2025-09-30` (HTTP `Last-Modified: Tue, 30 Sep 2025 07:27:09 GMT`)
- Effective period (when supplied): Doc. Ref. Code `PAWIM-CO-PPS-F__ Rev 00` (Effectivity `2024-09-10`)
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:schools-health-2026-12`
- Source state (`active` or `superseded`): `active`
- Evidence file and SHA-256 (for downloaded evidence): `School-Characteristics-Technical-Notes.pdf` (649,887 bytes; 12 pages) — SHA-256 `a0cb8728a4b175e6eba493fa0d06146c10db9064bc3c71807162fd9266f39cbc`
- Notes: Read in full (pages 1–12). Page 1 confirms: "It [LIS] is also the official source of enrollment and other data used in computing performance indicators. The number of schools is also based on the LIS." Page 12 notes that personnel, NSBI facilities, and WASH/utilities/ICT datasets in the proactive release cover **public schools only** and differ from DBM PSIPOP plantilla counts.

### Supplementary primary DepEd SY 2023–2024 archives (verified, documented for reference only — not staged)

These four official DepEd archives were also downloaded directly from `www.deped.gov.ph` and hashed on `2026-12-30`, but are **two school years older** than SY 2025–2026 (DepEd has not yet released SY 2024–2025 or SY 2025–2026 resource modules). They are kept out of `tmp/staged-schools-health.json` so stale SY 2023–2024 infrastructure/staffing figures are not conflated with SY 2025–2026 school listings:

| Archive (Publisher: DepEd Policy & Planning Service) | Official URL | Last-Modified | Bytes | SHA-256 | Maddela summary (36 public schools, SY 2023–2024) |
| --- | --- | --- | ---: | --- | --- |
| School Facilities in SY 2023–2024 (NSBI) | `https://www.deped.gov.ph/wp-content/uploads/School-Facilities-in-SY-2023-2024.zip` | `2025-10-15` | 757,576 | `9317af02b595d3a8d7381715780ef183a92da35354bbe0f3796045490e546609` | 396 instructional classrooms (244 ES, 97 JHS, 55 SHS); 100 non-instructional classrooms; 274 buildings (63 good, 113 minor repair, 91 major repair, 2 for completion, 4 for condemnation, 1 for demolition); 8 temporary learning spaces; 14 makeshift rooms. |
| School Personnel in SY 2023–2024 (BEIS) | `https://www.deped.gov.ph/wp-content/uploads/School-Personnel-in-SY-2023-2024.zip` | `2025-10-15` | 782,129 | `9d1e5adfc33d67244f0d1a796f1b8b1930f5704eadf9f901008da68d7764a817` | 458 teachers (448 nationally funded: 244 ES, 147 JHS, 57 SHS; plus 10 locally funded: 1 Kinder SEF-Prov, 5 ES SEF-Prov, 3 JHS SEF-Prov, 1 JHS other); 75 nationally funded teaching-related/non-teaching + 2 locally funded (1 ES admin officer, 1 JHS learning support aide). |
| WASH and Utilities Data in SY 2023–2024 (BEIS) | `https://www.deped.gov.ph/wp-content/uploads/WASH-and-Utilities-Data-in-SY-2023-2024.zip` | `2025-10-15` | 1,231,115 | `160d3f08cb68a35f22b94ace10c255873d6805086f28a27b21711958361cc20c` | At school level (any offered level = True): 36/36 electricity (35 grid; 1 off-grid only: `156517` Agta Community P/S), 36/36 water supply, 34/36 internet (`104321` Dialanese ES and `104340` Sto. Niño ES reported `False`). Note form-level anomalies: `500116` Cabaruan IS reported `False` for ES water/grid/internet while reporting `True` on JHS/SHS; `300654` Balligui HS reported `False` for JHS water while reporting `True` on SHS. |
| ICT Data in SY 2023–2024 (BEIS) | `https://www.deped.gov.ph/wp-content/uploads/ICT-Data-in-SY-2023-2024.zip` | `2025-10-15` | 1,473,882 | `dfb84b22cc6a60e16a7b3c5ecadc4a581d933e2b554c6fb248b400d18aa0885c` | 1,427 academic computing/ICT devices and 240 administrative devices across all 36 public schools. |

### Part B — Primary health sources checked on `2026-12-30` (reconciliation & block audit)

All 26 PDFs linked from PhilHealth's accredited-facilities index (`https://www.philhealth.gov.ph/partners/providers/facilities/accredited/`, page heading `"Updated as of November 30, 2026"`, accessed `2026-12-30`) were verified against `maddela-philhealth-facilities-2026` (which already cites 10 lists). Scanning the remaining 16 benefit-package PDFs plus re-checking `YAKAP.pdf`, `GAMOT.pdf`, and `DENTAL_093026.pdf` confirmed **zero Barangay Health Stations** and **zero new Maddela facilities** beyond the 5 already published (`Maddela District Hospital`, `Maddela Rural Health Unit`, `Hearts and Minds Birthing Home Inc.`, `Corpuz-Salvador Wellness Center`, and `Ukare Advance Dialysis Center`).

- **Zero Maddela hits (14 PDFs scanned on `2026-12-30`):** `AMBU_093026.pdf`, `ASC_093026.pdf`, `CHIBP_093026.pdf`, `CIU_093026.pdf`, `COVIDLAB_093026.pdf`, `CTF_093026.pdf`, `CancerScreening.pdf`, `DATRC_093026.pdf`, `EMCB-LAB_093026.pdf`, `EMCB-PUTZ_093026.pdf`, `EMCB-TVU_093026.pdf`, `OHAT_093026.pdf`, `OPTO_093026.pdf`, `SAM_093026.pdf`.
- **Existing Maddela facilities confirmed (5 PDFs scanned & hashed on `2026-12-30`, zero personal contacts copied):**
  - `YAKAP.pdf` (`Last-Modified: 2026-12-15`, SHA-256 `2c81c7ed79760f6761c100514471d69b18d8c091fc898d0a5ccbaf40e0273c3f`): p. 19 row 455 — `MADDELA RURAL HEALTH UNIT` (expires `12/31/2026`, Gov). *(Note: p. 18 `"DON DOMINGO MADDELA"` is a barangay in Bayombong, Nueva Vizcaya, not Maddela, Quirino.)*
  - `GAMOT.pdf` (`Last-Modified: 2026-12-15`, SHA-256 `120310a0ee546743e7df6f16eed7798effddffe8bf800e7a0cef18d2080e8634`): p. 20 row 456 — `MADDELA DISTRICT HOSPITAL` (`12/31/2026`, Gov) and row 457 — `MADDELA RURAL HEALTH UNIT` (`12/31/2026`, Gov).
  - `DENTAL_093026.pdf` (SHA-256 `b04501f1f265376067a96483cff3339162aeb24595cbb3551fe9a53bff2a7c13`): p. 4 row 93 — `MADDELA RURAL HEALTH UNIT` (`12/31/2028`, Gov).
  - `EMCB-ANTE_093026.pdf` (Essential Maternal Care Benefit — Antenatal, SHA-256 `a6245006008377678d38a42d24132d7368d3630152223bb710d7d98b2ece2231`): p. 12 rows 330 (`CORPUZ-SALVADOR WELLNESS CENTER`) & 333 (`HEARTS AND MINDS BIRTHING HOME INC.`), p. 13 row 336 (`MADDELA RURAL HEALTH UNIT - BIRTHING CENTER`).
  - `EMCB-PPARTUM_093026.pdf` (Essential Maternal Care Benefit — Postpartum, SHA-256 `e6e4d805b5978dd7ae6bc5c0fde6c00650f2d405ac3ecc7bd484a8c3603109ae`): p. 12 rows 330 (`CORPUZ-SALVADOR WELLNESS CENTER`, `12/31/2028`, Private) & 333 (`HEARTS AND MINDS BIRTHING HOME INC.`, `12/31/2026`, Private), p. 13 row 336 (`MADDELA RURAL HEALTH UNIT - BIRTHING CENTER`, `12/31/2026`, Gov).
- *(No candidate health record is staged because these two EMCB maternal lists only add package tags to three facilities already published in `maddela-philhealth-facilities-2026`, which itself needs its scheduled January 2027 renewal recheck; and the missing BHS / DOH NHFR dataset remains blocked.)*

---

## Candidate records

### `maddela-deped-schools-sy2025-2026`: Basic education schools in Maddela, SY 2025–2026

- Type: `place`
- Candidate data: Full structured JSON staged in `tmp/staged-schools-health.json` (`records[0]`). Summary and complete 41-school table reproduced below.
- Source IDs for the record:
  - `deped-enrollment-sy2025-2026-zip`
  - `deped-enrollment-sy2024-2025-zip`
  - `deped-enrollment-sy2023-2024-zip`
  - `deped-school-characteristics-tech-notes-2025`
  - `deped-machine-ready-files-index`
  - `psa-psgc-2026q2-xlsx` *(already in `src/data/civic/sources.json`)*
- Claim-to-source mapping:
  - `schoolYear`, `asOf`, `region`, `division`, `province`, `municipality` → `["deped-enrollment-sy2025-2026-zip"]`
  - `municipalityPsgcCode` → `["psa-psgc-2026q2-xlsx"]`
  - `summary`, `schools` → `["deped-enrollment-sy2025-2026-zip", "psa-psgc-2026q2-xlsx"]`
  - `enrollmentTrend` → `["deped-enrollment-sy2023-2024-zip", "deped-enrollment-sy2024-2025-zip", "deped-enrollment-sy2025-2026-zip"]`
  - `termsOfUse` → `["deped-machine-ready-files-index"]`
  - `limitations` → `["deped-enrollment-sy2025-2026-zip", "deped-school-characteristics-tech-notes-2025", "deped-machine-ready-files-index"]`
- Proposed status: `provisional` *(reviewer-only acceptance sets `verified`, `lastVerified`, `acceptedBy`, `acceptedAt`, and final `nextReviewOn`)*
- Effective from / Effective to: omitted as exact calendar dates because the source CSV specifies only `"SY 2025-26"` and file `Last-Modified: 2026-07-23` (retained explicitly as `data.schoolYear = "2025-2026"` and `data.asOf = "2026-07-23"`).
- Update cadence: `annually`
- Review owner role: `BetterMaddela education and places data steward`
- Proposed next review date: `2027-09-30` (within 366 days, aligned with DepEd's next Project Bukas annual release window)
- Applicable publication gate: **Ordinary changing facts** (primary national agency dataset with SHA-256 hash, period labeling, municipal/barangay reconciliation, and explicit reuse terms).
- Gate evidence:
  - Direct HTTPS download from `www.deped.gov.ph` with verified SHA-256 checksums for SY 2025–2026, SY 2024–2025, SY 2023–2024, and DepEd Technical Notes.
  - Exact 1-to-1 school ID stability across all three school years (41 identical IDs; zero missing or renamed IDs).
  - Exact internal arithmetic checks passed: for every school and every year, `male + female == total`, `elementary + juniorHigh + seniorHigh == total`, and per-school sums equal municipal totals (`8,852 public + 1,049 private = 9,901` in SY 2025–2026).
  - Cross-checked against `src/data/civic/records.json`: `national-budget-maddela-2027-draft` names `Maddela Comprehensive High School` (`300660`), `Maddela Integrated School of Arts and Trades` (`500112`), and `Maddela North CS Integrated SPED Center` (`501850`); `dpwh-maddela-contract-map-2016-2025` corroborates building contracts at 16+ Maddela public schools (`Abbag`, `Balligui`, `Cabaruan IS`, `Cofcaville`, `Dipintin HS`, `Divisoria Norte`, `Divisoria Sur IS`, `Kaboa-an`, `Lusod`, `Mariano Gadingan`, `San Dionisio I`, `San Salvador`, `Sto. Niño`, `Sto. Tomas`, `Villa Flor`, `Villa Gracia IS`, `Ysmael`).
  - Zero personal contact details, zero local paths, zero unverified OSM/secondary coordinates.
- Limitations or notes:
  - Resident-facing `data.limitations` states scope (formal basic education only; excludes ALS community learning centers, QSU, and any SY 2026–2027 changes), absence of official coordinates/contacts/principals, the `400545` `"Aglipay"` district tag anomaly, and `501850`'s non-graded SPED JHS learners.
  - Editorial cleanups (explicitly permitted by DepEd Terms of Use): decoded `enrollment_2025-26.csv` as `cp1252` so `104340` renders `Sto. Niño ES`; collapsed accidental double space in `104329` (`Mariano Gadingan Sr.  ES` → `Mariano Gadingan Sr. ES`, matching SY 2023–2024 and SY 2024–2025, with raw value kept in `sourceName`); stripped stray leading `-` on six `street_address` entries (`104321`, `104325`, `300660`, `500103`, `500112`, `500116`); linked all 41 rows to official PSA PSGC 2Q 2026 barangay codes while preserving raw DepEd strings in `sourceBarangay` where spelling/qualifier differs (`DIVISORIA SUR (BISANGAL)`, `SANTO NINO`, `SANTA  MARIA`).

#### Municipal enrollment trend (DepEd LIS, SY 2023–2024 to SY 2025–2026)

| School Year | Total Schools | Public | Private | Total Learners | Public Learners | Private Learners | Male | Female | Elementary (incl. NG) | Junior High (incl. NG) | Senior High |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| SY 2023–2024 | 41 | 36 | 5 | 10,556 | 9,507 | 1,049 | 5,393 | 5,163 | 5,480 | 3,161 | 1,915 |
| SY 2024–2025 | 41 | 36 | 5 | 10,081 | 9,029 | 1,052 | 5,168 | 4,913 | 5,313 | 2,925 | 1,843 |
| **SY 2025–2026** | **41** | **36** | **5** | **9,901** | **8,852** | **1,049** | **5,077** | **4,824** | **5,183** | **3,005** | **1,713** |

*(In SY 2025–2026, Elementary includes 32 non-graded SPED learners and Junior High includes 3 non-graded SPED learners at `501850`; Senior High includes Strengthened SHS pilot Grade 11 learners at `400546` St. Vincent School [85] and `416501` Maddela Marvelous Grace Christian School Inc. [57].)*

#### Complete verified roster of all 41 basic education schools in Maddela (SY 2025–2026)

| # | School ID | School Name | Sector | District (DepEd) | Barangay (PSA PSGC) | Level (`DepEd MCOC`) | Total | Elem | JHS | SHS |
| ---: | --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: |
| 1 | `104325` | Divisoria Norte ES | Public | Maddela Zone I | Divisoria Norte (`0205704011`) | Elementary (`Purely ES`) | 83 | 83 | 0 | 0 |
| 2 | `104329` | Mariano Gadingan Sr. ES | Public | Maddela Zone I | Santa Maria (`SANTA  MARIA`) (`0205704039`) | Elementary (`Purely ES`) | 130 | 130 | 0 | 0 |
| 3 | `104334` | San Bernabe ES | Public | Maddela Zone I | San Bernabe (`0205704019`) | Elementary (`Purely ES`) | 153 | 153 | 0 | 0 |
| 4 | `104335` | San Dionisio I ES | Public | Maddela Zone I | San Dionisio I (`0205704021`) | Elementary (`Purely ES`) | 59 | 59 | 0 | 0 |
| 5 | `104337` | San Pedro ES | Public | Maddela Zone I | San Pedro (`0205704024`) | Elementary (`Purely ES`) | 116 | 116 | 0 | 0 |
| 6 | `104338` | San Salvador ES | Public | Maddela Zone I | San Salvador (`0205704025`) | Elementary (`Purely ES`) | 92 | 92 | 0 | 0 |
| 7 | `104341` | Sto. Tomas ES | Public | Maddela Zone I | Santo Tomas (`0205704027`) | Elementary (`Purely ES`) | 75 | 75 | 0 | 0 |
| 8 | `104342` | Villa Agullana ES | Public | Maddela Zone I | Villa Agullana (`0205704034`) | Elementary (`Purely ES`) | 39 | 39 | 0 | 0 |
| 9 | `104344` | Villa Hermoza ES | Public | Maddela Zone I | Villa Hermosa Norte (`0205704030`) | Elementary (`Purely ES`) | 144 | 144 | 0 | 0 |
| 10 | `104345` | Villa Jose Ylanan ES | Public | Maddela Zone I | Villa Jose V Ylanan (`0205704037`) | Elementary (`Purely ES`) | 69 | 69 | 0 | 0 |
| 11 | `156505` | Villa Hermosa Sur ES | Public | Maddela Zone I | Villa Hermosa Sur (`0205704029`) | Elementary (`Purely ES`) | 228 | 228 | 0 | 0 |
| 12 | `156517` | Agta Community P/S | Public | Maddela Zone I | San Martin (`0205704023`) | Elementary (`Purely ES`) | 11 | 11 | 0 | 0 |
| 13 | `300660` | Maddela CHS | Public | Maddela Zone I | Poblacion Norte (`0205704017`) | JHS and SHS (`JHS with SHS`) | 2,404 | 0 | 1,466 | 938 |
| 14 | `500103` | Divisoria Sur IS | Public | Maddela Zone I | Divisoria Sur (`DIVISORIA SUR (BISANGAL)`) (`0205704004`) | Integrated (`All Offering`) | 316 | 137 | 139 | 40 |
| 15 | `500105` | San Martin IS | Public | Maddela Zone I | San Martin (`0205704023`) | Integrated (`All Offering`) | 229 | 125 | 84 | 20 |
| 16 | `501221` | Cofcaville Integrated School | Public | Maddela Zone I | Cofcaville (`0205704008`) | Integrated (`ES and JHS`) | 137 | 80 | 57 | 0 |
| 17 | `501850` | Maddela North CS Integrated SPED Center | Public | Maddela Zone I | Poblacion Norte (`0205704017`) | Integrated (`ES and JHS`) | 700 | 697 | 3 | 0 |
| 18 | `104317` | Abbag ES | Public | Maddela Zone II | Abbag (`0205704001`) | Elementary (`Purely ES`) | 183 | 183 | 0 | 0 |
| 19 | `104318` | Balligui ES | Public | Maddela Zone II | Balligui (`0205704003`) | Elementary (`Purely ES`) | 260 | 260 | 0 | 0 |
| 20 | `104321` | Dialanese ES | Public | Maddela Zone II | Villa Gracia (`0205704028`) | Elementary (`Purely ES`) | 51 | 51 | 0 | 0 |
| 21 | `104322` | Diduyon ES | Public | Maddela Zone II | Diduyon (`0205704009`) | Elementary (`Purely ES`) | 119 | 119 | 0 | 0 |
| 22 | `104323` | Maddela South CS | Public | Maddela Zone II | Dipintin (`0205704010`) | Elementary (`Purely ES`) | 298 | 298 | 0 | 0 |
| 23 | `104327` | Kaboa-an ES | Public | Maddela Zone II | Cabua-an (`0205704007`) | Elementary (`Purely ES`) | 99 | 99 | 0 | 0 |
| 24 | `104328` | Lusod Elementary School | Public | Maddela Zone II | Lusod (`0205704014`) | Elementary (`Purely ES`) | 157 | 157 | 0 | 0 |
| 25 | `104331` | Manglad E/S | Public | Maddela Zone II | Manglad (`0205704015`) | Elementary (`Purely ES`) | 81 | 81 | 0 | 0 |
| 26 | `104332` | Mataga-ay ES | Public | Maddela Zone II | Jose Ancheta (`0205704038`) | Elementary (`Purely ES`) | 169 | 169 | 0 | 0 |
| 27 | `104333` | Pedlisan E/S | Public | Maddela Zone II | Pedlisan (`0205704016`) | Elementary (`Purely ES`) | 86 | 86 | 0 | 0 |
| 28 | `104339` | Sang-aydi ES | Public | Maddela Zone II | Villa Gracia (`0205704028`) | Elementary (`Purely ES`) | 27 | 27 | 0 | 0 |
| 29 | `104340` | Sto. Niño ES | Public | Maddela Zone II | Santo Niño (`SANTO NINO`) (`0205704026`) | Elementary (`Purely ES`) | 157 | 157 | 0 | 0 |
| 30 | `104346` | Ysmael ES | Public | Maddela Zone II | Ysmael (`0205704032`) | Elementary (`Purely ES`) | 62 | 62 | 0 | 0 |
| 31 | `156502` | VILLA FLOR E/S | Public | Maddela Zone II | Balligui (`0205704003`) | Elementary (`Purely ES`) | 55 | 55 | 0 | 0 |
| 32 | `300654` | Balligui HS | Public | Maddela Zone II | Balligui (`0205704003`) | JHS and SHS (`JHS with SHS`) | 327 | 0 | 215 | 112 |
| 33 | `300659` | Dipintin High School | Public | Maddela Zone II | Dipintin (`0205704010`) | JHS and SHS (`JHS with SHS`) | 372 | 0 | 259 | 113 |
| 34 | `500112` | Maddela Integrated School of Arts & Trades | Public | Maddela Zone II | Dumabato Sur (`0205704013`) | Integrated (`All Offering`) | 820 | 393 | 264 | 163 |
| 35 | `500116` | Cabaruan IS | Public | Maddela Zone II | Cabaruan (`0205704006`) | Integrated (`All Offering`) | 382 | 197 | 136 | 49 |
| 36 | `500626` | Villa Gracia IS | Public | Maddela Zone II | Villa Gracia (`0205704028`) | Integrated (`All Offering`) | 162 | 79 | 67 | 16 |
| 37 | `400545` | Methodist Beatitudes School, Inc. | Private | Aglipay* | Poblacion Sur (`0205704036`) | Elementary (`Purely ES`) | 111 | 111 | 0 | 0 |
| 38 | `416514` | MADDELA BAPTIST CHRISTIAN SCHOOL | Private | Maddela Zone I | Poblacion Norte (`0205704017`) | Elementary (`Purely ES`) | 21 | 21 | 0 | 0 |
| 39 | `400546` | St. Vincent School | Private | Maddela Zone II | Poblacion Sur (`0205704036`) | Integrated (`All Offering`) | 744 | 284 | 291 | 169 |
| 40 | `416501` | Maddela Marvelous Grace Christian School Inc. | Private | Maddela Zone II | Buenavista (`0205704005`) | Integrated (`All Offering`) | 168 | 51 | 24 | 93 |
| 41 | `416513` | DUMABATO UNITED METHODIST LEARNING CENTER | Private | Maddela Zone II | Dumabato Sur (`0205704013`) | Elementary (`Purely ES`) | 5 | 5 | 0 | 0 |

*\*Note on #37 (`400545` Methodist Beatitudes School, Inc.): DepEd's SY 2023–2024, SY 2024–2025, and SY 2025–2026 files consistently list `municipality: "MADDELA"`, `barangay: "POBLACION SUR"`, `street_address: "Agullana Street"`, while assigning `school_district: "Aglipay"`. Value is preserved as published without silent alteration.*

#### Barangay coverage summary (all 32 official PSA PSGC barangays)

- **29 of 32 barangays** have at least one public school (36 public schools total):
  - **3 public schools:** Balligui (`Balligui ES`, `VILLA FLOR E/S`, `Balligui HS`), Villa Gracia (`Dialanese ES`, `Sang-aydi ES`, `Villa Gracia IS`).
  - **2 public schools:** Dipintin (`Maddela South CS`, `Dipintin High School`), Poblacion Norte (`Maddela CHS`, `Maddela North CS Integrated SPED Center`), San Martin (`Agta Community P/S`, `San Martin IS`).
  - **1 public school (24 barangays):** Abbag, Cabaruan, Cabua-an (`Kaboa-an ES`), Cofcaville, Diduyon, Divisoria Norte, Divisoria Sur, Dumabato Sur (`MISAT`), Jose Ancheta (`Mataga-ay ES`), Lusod, Manglad, Pedlisan, San Bernabe, San Dionisio I, San Pedro, San Salvador, Santa Maria (`Mariano Gadingan Sr. ES`), Santo Niño, Santo Tomas, Villa Agullana, Villa Hermosa Norte (`Villa Hermoza ES`), Villa Hermosa Sur, Villa Jose V Ylanan, Ysmael.
- **3 barangays with no public school listed in DepEd SY 2025–2026:**
  - **Buenavista** (1 private school: `Maddela Marvelous Grace Christian School Inc.`)
  - **Poblacion Sur** (2 private schools: `St. Vincent School`, `Methodist Beatitudes School, Inc.`)
  - **Dumabato Norte** (**0 schools** of any sector listed)
- **31 of 32 barangays** have at least one basic education school (public or private).

---

## Direct-confirmation log

No direct office confirmations or phone tests were performed during this online primary-source research pass.

---

## Conflicts and unresolved items

| Item | Competing claims or missing evidence | Source IDs / hosts checked | Why blocked/not found | Required next action |
| --- | --- | --- | --- | --- |
| **DOH Barangay Health Stations (BHS) & non-PhilHealth active clinics in Maddela** | Complete, active DOH NHFR roster of Maddela's BHS (names, NHFR codes, barangays, status) is missing. Existing `maddela-philhealth-facilities-2026` covers only 5 PhilHealth-accredited facilities (MDH, RHU, 2 private birthing homes, 1 dialysis center). | `nhfr.doh.gov.ph`, `doh.gov.ph`, `ro2.doh.gov.ph`, `hfsrb.doh.gov.ph`, `api.data.gov.ph`, `openstat.psa.gov.ph`, `quirinoprovince.gov.ph`, all 26 CY 2026 PDFs on `philhealth.gov.ph` | **Blocked:** `nhfr.doh.gov.ph`, `doh.gov.ph`, and `hfsrb.doh.gov.ph` returned HTTP 403 Cloudflare challenges/blocks; `ro2.doh.gov.ph` returned HTTP 403 Azure WAF. Live `data.gov.ph` (175 datasets total) hosts no NHFR or BHS dataset (only 2021–2022 COVID-19 Data Drops). All 26 PhilHealth CY 2026 PDFs list 0 BHS and 0 new Maddela clinics. | A human contributor should manually download the official DOH NHFR active facilities XLSX/CSV export in a regular browser from `https://nhfr.doh.gov.ph/VActivefacilitiesList` (recording retrieval date and SHA-256) **or** request a signed current BHS masterlist directly from Maddela RHU / Quirino Provincial Health Office / DOH KMITS–HFDB via eFOI (`foi.gov.ph`). |
| **Excluded third-party / stale health datasets (explicitly NOT staged)** | (1) PhilFacilities (`philapi.org/facilities/data/doh-nhfr`) cites a private GitHub mirror (`jongsky25/bhw-connect-dashboard`) for a redacted Sept 2026 XLSX export claimed to be from DOH NHFR (`SHA-256: 470c967db52e90bf9d7018d0434d3166e1d17ed04714edcc7ceadb78bad82835`). (2) OCHA HDX `philippines-pre-disaster-indicators` (`210127_Health (facility type)_my municipality.xlsx`, Jan 27, 2021) gives municipal counts only (32 BHS, 3 birthing homes, 1 hospital, 1 RHU, 1 infirmary — no names/barangays, ~6 years old). (3) BetterGov.PH `critical-facilities` (UP WebGIS / OSM), HDX HOTOSM (`hotosm_phl_health_facilities`), and Healthsites.io are incomplete crowdsourced OSM points (~5 health points in Maddela). | `philapi.org`, `github.com/marrrkkk/philfacilities`, `data.humdata.org`, `huggingface.co/datasets/bettergovph/critical-facilities` | **Withheld:** Third-party GitHub mirrors are not authoritative `.gov.ph` sources and cannot be independently cross-checked against `nhfr.doh.gov.ph` while Cloudflare returns HTTP 403. OCHA 2021 counts are stale and aggregate-only. OSM/UP WebGIS datasets are unverified and incomplete. | Do not publish any of these as Maddela health-facility records. Replace only with primary DOH NHFR export or direct RHU/PHO confirmation. |
| **DepEd official school coordinates (Part A)** | Official DepEd Project Bukas CSVs (`SY 2023–2024` to `SY 2025–2026`) contain no latitude/longitude columns. | `www.deped.gov.ph/machine-ready-files/`, `services5.arcgis.com/.../CHEDDepEdTesda_WFL1` (`499 Token Required`), `OSMaPaaralan` (2019/2013), `bettergovph/critical-facilities` (UP WebGIS/OSM) | **Not found in current official DepEd files:** CHED/DepEd/TESDA ArcGIS endpoint requires a token (`499`); `OSMaPaaralan` is a 2019 OSM/2013 MaPaaralan extract; UP WebGIS is OSM-derived. | Omit school coordinates from `maddela-deped-schools-sy2025-2026` until DepEd publishes official school coordinates or verified ground-truth points pass independent review. |
| **SDO Quirino / DepEd Region II / SY 2026–2027 roster** | `sdo-quirino.com.ph` timed out; `region2.deped.gov.ph` and `ebeis.deped.gov.ph` returned HTTP 403; `nid.deped.gov.ph` returned HTTP 502; `stride.deped.gov.ph` is login-gated. | `sdo-quirino.com.ph`, `region2.deped.gov.ph`, `ebeis.deped.gov.ph`, `nid.deped.gov.ph`, `stride.deped.gov.ph` | **Unavailable / gated:** Could not confirm whether any school opened, closed, or changed classification between SY 2025–2026 and SY 2026–2027. | Publish SY 2025–2026 strictly dated to SY 2025–2026 (`asOf: 2026-07-23`) with explicit limitation note; recheck when DepEd publishes `Enrollment-in-SY-2026-2027.zip` or SDO Quirino comes back online. |
| **`400545` Methodist Beatitudes School, Inc. district tag** | Listed under `municipality: MADDELA`, `barangay: POBLACION SUR`, `street_address: Agullana Street`, but `school_district: Aglipay` across SY 2023–2024, SY 2024–2025, and SY 2025–2026. | `deped-enrollment-sy2023-2024-zip`, `deped-enrollment-sy2024-2025-zip`, `deped-enrollment-sy2025-2026-zip` | **Source quirk (not silently corrected):** Official DepEd LIS assigns `Aglipay` district to a Maddela Poblacion Sur private school. | Preserve `"Aglipay"` verbatim with `districtNote` and `limitations` disclosure; verify with SDO Quirino if ever clarified. |
| **PhilHealth CY 2027 facility renewals** | Four of five facilities in `maddela-philhealth-facilities-2026` show `2026-12-31` accreditation end dates (`PhilHealth Advisory No. 2026-0065` provides continuity for timely renewals); no CY 2027 PDFs posted yet as of `2026-12-30`. | `https://www.philhealth.gov.ph/partners/providers/facilities/accredited/` (`Updated as of November 30, 2026`) | **Not yet published by PhilHealth.** | Keep scheduled January 2027 review of `maddela-philhealth-facilities-2026` once PhilHealth posts CY 2027 accredited lists. |

---

## Media rights

| Item | Creator/rights holder | Source | License/permission | Attribution | Modified? | Restrictions | Publication recommendation |
| --- | --- | --- | --- | --- | --- | --- | --- |
| *(None — tabular civic data only; DepEd dataset reuse terms documented in `deped-machine-ready-files-index` and `data.termsOfUse`)* | Department of Education (DepEd) | `https://www.deped.gov.ph/machine-ready-files/` | DepEd Terms of Use and Fair Use Policy (under EO No. 2, s. 2016) | Credit Department of Education (DepEd); state BetterMaddela is independent and not endorsed by DepEd | Editorial cleanups only (CP1252 decoding, whitespace/hyphen trim, PSGC linking; raw values preserved) | Share-alike under DepEd Terms of Use; no DepEd seal/logo; no school ranking | **Approve** under DepEd Terms of Use alongside `maddela-deped-schools-sy2025-2026` |

---

## Researcher self-check

- [x] Every candidate claim maps to source IDs.
- [x] Original sources, dates, periods, and limitations are recorded.
- [x] Conflicts and unsuccessful searches are disclosed.
- [x] High-risk claims are not marked verified without their full gate evidence (Part B DOH BHS/NHFR remains blocked and omitted from staged JSON; Part A is staged as `provisional` without reviewer-only `acceptedBy`/`acceptedAt`).
- [x] No guessed value, secret, private contact detail, or machine-local path is included.
- [x] Research did not directly change production data (`src/data/civic/records.json`, `src/data/civic/sources.json`, and all UI/code files untouched).
