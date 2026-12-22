# Directory review and national budget lines, December 2026

Research note, retrieved 2026-12-23. The published facts are the reviewed records in
`src/data/civic/`; this note only explains how they were reached.

## What the other LGU sites have

93 sites from the Better LGU Directory were opened and their sections counted: services 78,
budget 69, contact 47, hotlines 45, statistics 44, history 36, weather 35, news 32,
tourism 31, map 29, ordinances 27, projects 27, language switch 26, search 24.

This site already had most of them. The gaps, and what was done:

| Need | Done here |
| --- | --- |
| National budget lines for the town | `/budget#national`, checked against the printed law |
| Tourism | `/visit`, on the real map |
| Which office handles what | "Which hall do you go to?" on `/services`, from Republic Act No. 7160 |
| Readable for older residents | Larger text control |

Not built: a tick-off requirements checklist, because no current Citizen's Charter for Maddela
was found; and a flood hazard map, because it is safety information and needs direct
confirmation first.

## National budget lines

Method:

1. Lines naming Maddela were found with the People's Budget API v1 (`budget.bettergov.ph`,
   CC BY 4.0, by the People's Budget Coalition and BetterGov.PH).
2. Each line was then matched by name and amount to the printed General Appropriations Act on
   the DBM site. Scanned pages were read with OCR; where OCR dropped a number, the page image
   was read by eye.
3. The printed pages were also searched for the spellings Madella and Madela. That found only
   long national roads and lines for places in Bayombong and Aurora.

| Year | Lines | Pesos |
| --- | --- | --- |
| 2020 | 31 | 284,500,000 |
| 2021 | 11 | 263,446,000 |
| 2022 | 29 | 301,500,000 |
| 2023 | 29 | 382,000,000 |
| 2024 | 21 | 198,200,000 |
| 2025 | 23 | 407,080,000 |
| 2026 | 27 | 282,995,000 |

Left out: long national roads that carry Maddela only in their name, three lines for Barangay
Don Tomas Maddela in Bayombong, Nueva Vizcaya, and 2027 lines that were still pending.

Villa Norte and Villa Sur are not on the official barangay list, so those lines are not tied to
a barangay.

**Cabaruan or Cabua-an.** For one 2027 farm road, the President's and House lists print
Cabaruan. The Senate changed it to Cabua-an at the same map point, which is inside Cabua-an on
the site's boundary file. The API shows Cabua-an for the President's list too, which does not
match the printed page.

### Files used

| Source | Lines | SHA-256 |
| --- | --- | --- |
| `dbm-gaa-2025-sbdp-list` | draft | `e9580a64718df82a662c4d94898b15d97056f48dbe9290ca82f6ed44f8ba9f57` |
| `dbm-gaa-2020-dpwh-projects` | 28 | `0d0482cb1b32328d3495d71be62545abdc8482c6089b3327250b3dad617cdcf4` |
| `dbm-gaa-2020-farm-roads` | 1 | `3fc5e617ab74c7e380a40e8149fd4970ef50e2c8e45af98c77bf307166a9a57b` |
| `dbm-gaa-2020-qsu` | 2 | `1092b39c4fbdf1320cd474ab0e64cc98f50f5b3807092bf7b22c44f93e07d218` |
| `dbm-gaa-2021-dpwh-projects` | 11 | `8cf1d5a22f84a562eddd572f8fafe5810c1b71f0c042220d2dd82ec365c8677d` |
| `dbm-gaa-2022-dpwh-projects` | 26 | `06d8ac145a1b63ed3556d03b719ce9e1c50b4596812a711d604348acfdf280ed` |
| `dbm-gaa-2022-farm-roads` | 1 | `f60ffe2589fdd7f16e724e2e8a6e8f24f93b6dc24d69bbb55beca7939d14dc6f` |
| `dbm-gaa-2022-qsu` | 1 | `fb1deeafaa0fce2c296d02e674d0730da95944d8ee0e819e97346efafef324ae` |
| `dbm-gaa-2022-nia` | 1 | `239b6225f3b0795dd79f8b5e369fe64e0131e5ef88f066cf19293f3eba25eb37` |
| `dbm-gaa-2023-volume-1c` | 26 | `889e048f4231b1646c5c0d0fa9302fddbd20cbb9c0a989bac9346e81e760d26d` |
| `dbm-gaa-2023-farm-roads` | 3 | `11e29020a84aac2fd9159d26bf01b726a006d11894bbf9cd51c5b95dd91825d8` |
| `dbm-gaa-2024-dpwh-projects` | 19 | `36612704699fc42040b2924f1232ab9679d12a9b194da58ac05cddd4875a5741` |
| `dbm-gaa-2024-farm-roads` | 2 | `fccf974ee8a9005e6779bed2f40fb3ccd2a95f07d46a26d56fb00399737604fd` |
| `dbm-gaa-2025-volume-1c` | 21 | `41b1b4167e6e7ef8586b31b47414febbc1055e7304ca9683713babf555110c32` |
| `dbm-gaa-2025-farm-roads` | 1 | `70e431ecd94c8dd62d9a4da46481469608133d39484433e3ebca7b2265b03dc8` |
| `dbm-gaa-2025-qsu` | 1 | `6221dedb61d1d2fba4cbc33a3d9422a995d20470218ecb0aef7c9389898505d2` |
| `dbm-gaa-2026-volume-1c` | 27 | `35ac962d0cf0bc909b9d1faf77adef23816b8ac3455fa19e0920778f2a8729b1` |
| `nep-2027-farm-roads` | draft | `07355c115f45a84771b8a8ac22711992ea695ea28f0c9c1b2c71879d4a6dc4ba` |
| `senate-2027-annex-a1` | draft | `ae0813692feaf1168a8b24f74f2c13d236b27dce1c2525b55eed3ac8bc539321` |
| `house-bill-10858-2027-volume-1a` | draft | `79f56b8d577246342b59cc996afdd707523268f0bde10378e3c1b5ef844451fd` |

Next review: 2027-01-15 for the 2027 draft, or when the law is printed.
