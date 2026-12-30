# BetterMaddela research handoff: DOH NHFR active health facilities in Maddela

- Prepared by: `research-agent:doh-nhfr-2026-12`
- Prepared at: `2026-12-30T11:25:00+08:00`
- Research cutoff: `2026-12-30`
- Governing documents: `AGENTS.md`, `docs/data/DATA_CONTRACT.md`, `docs/data/MISSING_DATA.md`, `scripts/validate-civic-data.mjs`
- Scope included:
  - Complete primary-source active health-facility export for **Maddela, Quirino** (`City/Municipality PSGC: 0205704000`, query filter `x_regcode=02&x_provcode=02057&x_ctymuncode=0205704`) retrieved directly from the Department of Health (DOH) **National Health Facility Registry (NHFR) v3.0** (`https://nhfr.doh.gov.ph/VActivefacilitiesList`) via its public CSV export (`v_activefacilities.csv`).
  - Province-wide cross-check against all **164** active facilities in Quirino (`x_provcode=02057`) confirming exactly **40** Maddela entries (zero missed or misassigned records).
  - Reconciliation of all 40 Barangay PSGC codes against PSA PSGC 2Q 2026 (`barangay-dataset-2026q2`) and cross-check against `maddela-philhealth-facilities-2026`.
- Scope excluded:
  - All contact columns printed in the NHFR export (`Landline Number`, `Landline Number 2`, `Fax Number`, `Email Address`, `Alternate Email Address`, `Official Website`) are intentionally stripped so personal email addresses and unconfirmed telephone numbers are never committed or published.
  - Inactive health facilities, facility heads, and private credentials (NHFR requires login for inactive lists and facility-head contacts).
  - Public `/data/` tabular export (health records are excluded from `/data/` under `docs/data/DATA_CONTRACT.md`).
- Retrieval note:
  - Earlier headless HTTP requests (`curl` / Node `fetch`) to `nhfr.doh.gov.ph` received HTTP 403 WAF responses. On `2026-12-30`, opening `https://nhfr.doh.gov.ph/VActivefacilitiesList` in a standard interactive browser session loaded NHFR v3.0 directly without a challenge and exported the official CSV (`15,090` bytes, UTF-8 with BOM, `Content-Disposition: attachment; filename=v_activefacilities.csv`, HTTP `Date: Wed, 30 Dec 2026 03:24:35 GMT`).

---

## Source registry

### `doh-nhfr-active-facilities-maddela-2026-12`: Active Health Facilities in Maddela, Quirino (DOH National Health Facility Registry v3.0)

- Publisher: Department of Health (DOH) - National Health Facility Registry
- Original URL: `https://nhfr.doh.gov.ph/VActivefacilitiesList?x_regcode=02&z_regcode=LIKE&x_provcode=02057&z_provcode=LIKE&x_ctymuncode=0205704&z_ctymuncode=LIKE&cmd=search`
- Document type: `dataset`
- Published at: not stated (live national registry snapshot)
- Effective period: Active NHFR v3.0 registry snapshot exported `2026-12-30` (`Date: 2026-12-30T03:24:35Z`)
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:doh-nhfr-2026-12`
- Source state: `active`
- Evidence SHA-256: `e24703544cae1b23b505fb9df139c4e23376f84b3f2e336212e7447c7238f174` (`v_activefacilities.csv`, `15,090` bytes, UTF-8 with BOM, 41 lines = 1 header + 40 facilities)
- Notes: Reconciled against a province-wide Quirino export (`164` active facilities total), which contained the exact same `40` Maddela rows. Personal emails and unconfirmed landline numbers present in the raw CSV were omitted during ingestion.

### `doh-nhfr-faqs-2026-12`: National Health Facility Registry (NHFR) FAQs

- Publisher: Department of Health (DOH) - National Health Facility Registry
- Original URL: `https://nhfr.doh.gov.ph/Faqs`
- Document type: `webpage`
- Effective period: NHFR v3.0 documentation as accessed `2026-12-30`
- Retrieved at: `2026-12-30`
- Verified at: `2026-12-30`
- Verifier: `research-agent:doh-nhfr-2026-12`
- Source state: `active`
- Notes: Confirms that NHFR is the official masterlist of health facilities in the Philippines, that public visitors see active facilities without login, and that a Barangay Health Station receives an NHFR code only when housed in a permanent structure with assigned health personnel and FHSIS reporting.

---

## Verified summary (`maddela-doh-nhfr-health-facilities-2026`)

| Category | Count | Details |
| --- | ---: | --- |
| **Total active facilities** | **40** | **35** Government (Local Government Unit), **5** Private |
| Barangay Health Station | 32 | All **32 of 32** official Maddela barangays have 1 active BHS |
| Birthing Home | 3 | 1 Government LGU (RHU Birthing Center), 2 Private (Poblacion Norte) |
| Clinical Laboratory | 2 | Both Private in Poblacion Sur (not on PhilHealth lists) |
| Hospital | 1 | Maddela District Hospital (Diduyon, Government LGU, Level 1, 39 beds) |
| Rural Health Unit | 1 | Maddela Rural Health Unit (Poblacion Norte, Government LGU) |
| Dialysis Clinic | 1 | Ukare Advance Dialysis Center (Dumabato Norte, Private, 15 beds) |

### Non-BHS active facilities (8 facilities)

| NHFR Code | Facility Name (cleaned / source) | Type | Ownership | Barangay (PSGC) | Street | Beds | NHFR License Status & Validity |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| `DOH000000000001771` | Maddela District Hospital | Hospital (Level 1) | Government (LGU) | Diduyon (`0205704009`) | Provincial Road | 39 | With License, `2027-12-31` |
| `DOH000000000000025` | Maddela Rural Health Unit | Rural Health Unit | Government (LGU) | Poblacion Norte (`0205704017`) | — | 0 | With License, `2029-12-31` |
| `DOH000000000032170` | Maddela Rural Health Unit - Birthing Center | Birthing Home | Government (LGU) | Poblacion Norte (`0205704017`) | Magsasay Street | 1 | With License, `2026-12-31` |
| `DOH000000000052957` | Corpuz-Salvador Wellness Center | Birthing Home | Private | Poblacion Norte (`0205704017`) | Purok Namnama | 2 | With License, `2027-12-31` |
| `DOH000000000050252` | Hearts and Minds Birthing Home Inc. | Birthing Home | Private | Poblacion Norte (`0205704017`) | 151 Rubia Street | 1 | With License, `2027-12-31` |
| `DOH000000000056061` | Maddela Medical and Diagnostic Clinic | Clinical Laboratory | Private | Poblacion Sur (`0205704036`) | Quezon Street | 0 | With License, `2027-12-31` |
| `DOH000000000052954` | Precission Diagnostic Laboratory | Clinical Laboratory | Private | Poblacion Sur (`0205704036`) | National Highway | 0 | With License, `2027-12-31` |
| `DOH000000000050386` | Ukare Advance Dialysis Center | Dialysis Clinic | Private | Dumabato Norte (`0205704012`) | — | 15 | With License, `2025-12-31` |

### Barangay Health Stations (32 facilities, 1 per official barangay)

All 32 barangays (`Abbag`, `Balligui`, `Buenavista`, `Cabaruan`, `Cabua-an`, `Cofcaville`, `Diduyon`, `Dipintin`, `Divisoria Norte`, `Divisoria Sur`, `Dumabato Norte`, `Dumabato Sur`, `Jose Ancheta`, `Lusod`, `Manglad`, `Pedlisan`, `Poblacion Norte`, `Poblacion Sur`, `San Bernabe`, `San Dionisio I`, `San Martin`, `San Pedro`, `San Salvador`, `Santa Maria`, `Santo Niño`, `Santo Tomas`, `Villa Agullana`, `Villa Gracia`, `Villa Hermosa Norte`, `Villa Hermosa Sur`, `Villa Jose V Ylanan`, `Ysmael`) match PSA PSGC 2Q 2026 codes 1-to-1. Every BHS is classified as `Government` (`Local Government Unit`), `0` beds, and blank DOH Licensing Status (BHS units do not carry a DOH License to Operate).

---

## Reconciliation notes and disclosed limitations

1. **PhilHealth overlap vs. new facilities:** All 5 PhilHealth-accredited facilities in `maddela-philhealth-facilities-2026` appear in NHFR (with the RHU Birthing Center split out as its own NHFR code `DOH000000000032170`, making 6 overlapping NHFR entries). NHFR adds **32 Barangay Health Stations** and **2 private licensed Clinical Laboratories** (`Maddela Medical and Diagnostic Clinic` and `Precission Diagnostic Laboratory` in Poblacion Sur) not present in PhilHealth's accredited lists.
2. **Ukare Advance Dialysis Center license date:** NHFR lists `Ukare Advance Dialysis Center` (`DOH000000000050386`) as active with a license validity date of `2025-12-31`, while PhilHealth's CY 2026 accredited list printed `2026-12-31`. BetterMaddela keeps the exact NHFR date and continues advising residents to check whether the center is open before traveling.
3. **Exact spellings preserved:** `"Precission Diagnostic Laboratory"` and `"Magsasay Street"` (on RHU Birthing Center) are printed that way in DOH's NHFR CSV; display names preserve DOH's spelling (`sourceName` retained verbatim in the civic record).
4. **No contacts, hours, or map coordinates published from NHFR:** NHFR exports no latitude/longitude coordinates or opening hours. Landlines and email addresses in the raw export are excluded because personal email addresses appear in clinic rows and office phone lines have not been independently confirmed.
5. **Update cadence:** `quarterly` (`nextReviewOn: 2027-03-30`), aligned with DOH licensing renewals and the December 31, 2026 RHU Birthing Center license date.
