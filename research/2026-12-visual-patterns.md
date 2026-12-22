# Visual communication: critique, evidence and page plan

- Prepared: 2026-12-22, by a research sub-agent. Design advice only: no new civic facts, no candidate records.
- Reviewed: phone captures (390 px) of 18 pages in `scratchpad/after`, one desktop capture (statistics), and the static build in `out/` (2026-12-22 07:38) for word counts. Captures predate that build by up to 12 minutes.
- Civic figures come from `src/data/civic/records.json` or are computed from it, and are marked where computed.
- Screenshots and papers: `<scratch>/research/raw/visual/` (`shots`, `refs`, `pdf`).

## 1. What matters most

1. **The Statistics charts are broken on phones.** `public/assets/css/pages.css:238` forces every chart to 720 px
   inside a 350 px column. A resident sees about half of each chart. The 2024 population, the 2023 poverty point and
   the end of the longest bars are off screen, with no visible scroll cue. The headline says "fell to 6.99% in 2023"
   and the chart beneath shows only 2018.
2. **Budget has no chart.** It has four numbers, then 12 document rows. The data to draw where the money came from
   and went already exists and reconciles to the centavo (section 4.7).
3. **Projects is a filing cabinet.** 732 visible words and 8,594 px on a phone. Its top line, "8 entries tracked",
   hides the real story: 79 works listed for 2025 and 2026.
4. **The map cannot be tapped on a phone.** At 350 px wide, 22 of 32 barangays are under 24 px in width or height
   (computed from the boundary file). Poblacion Sur is about 13 by 3 px. San Dionisio I, with 625 people, is the
   largest shape. The map draws attention to land when the subject is people.
5. **Caveats are written as body text.** "Does not prove delivery or completion" and its variants appear on
   Projects, Budget and News. Say it once, next to the thing it qualifies.
6. **Freshness problem, outside design but blocking it.** 32 of the 59 records were past `nextReviewOn` on
   2026-12-22, including officials, news, contacts, hotlines, DPWH works and 2026 finance. `DATA_CONTRACT.md` says
   stale records leave current display. Re-review them before drawing bigger pictures of them.

## 2. Critique, page by page

"Visible" counts words inside `<main>` before any tap, including names and numbers. "Folded" is inside closed
`<details>`. Header and footer add 121 words to every page. One phone screen is 844 px. "Answered at" is my
judgement from the captures, not a user test.

| Page | Visible | Folded | Phone height | The one question | Answered at |
|---|---:|---:|---:|---|---|
| Home | 348 | 0 | 7,908 | Where do I go for what I need? | Screen 1 |
| Services | 132 | 0 | 2,934 | Where do I go and what do I bring? | Never |
| Certificates | 78 | 0 | 2,336 | How do I get a birth certificate? | Never |
| Government | 336 | 0 | 5,317 | Who is in charge? | Screen 1 |
| Municipal officials | 219 | 193 | 3,714 | Same as Government | Screen 1, partly |
| Barangay officials | 431 | 4,232 | 5,148 | Who is my captain? | Screen 1, by search |
| Barangays | 285 | 0 | 4,635 | Which one is mine, how big is it? | Screen 2 |
| Barangay Abbag | 252 | 0 | 4,206 | What is my barangay like, who runs it? | Screens 1 and 2 |
| Statistics | 298 | 317 | 4,402 | Is Maddela growing? Is life better? | Screen 2, chart cut off |
| Population | 88 | 0 | 2,444 | How many people? | Screen 1, as a sentence |
| Budget | 404 | 2,303 | 5,277 | Where does the money come from and go? | Never |
| Projects | 732 | 3,321 | 8,594 | What is being built near me? | Never |
| History | 642 | 610 | 6,097 | How did Maddela become a town? | Screen 3 |
| Ordinances | 212 | 0 | 3,334 | What local rules apply to me? | Screen 1: none published |
| News | 247 | 0 | 2,790 | What is happening now? | Not really: newest is Jul 20, 2026 |
| Contact | 355 | 0 | 4,611 | Who do I call? | Screen 1 |
| Sources | 836 | 5,011 | 8,770 | Can I trust this? | Screen 1, as a claim |
| FAQ | 63 | 177 | 2,189 | Is this official? | Screen 1 |

### Home
- Good: search first, map second, four tappable examples. This is the best page on the site.
- Then it repeats the whole site in seven more sections. Weather, three location rows, an aerial photo and a second map take almost two screens to say "Quirino, Luzon".
- Delete: second map, the Philippines/Quirino/Maddela rows, the history teaser, "Check it, or correct it".
- Turn into pictures: the four "at a glance" numbers become one population line and one money bar.

### Services and Certificates
- Ten rows of filler such as "Environmental permits and clearances, Waste-management information". Nobody searches in those words. The page then admits requirements and fees are not verified.
- Certificates lists three things it "covers" and gives no office, step or requirement. It is a dead end.
- Delete: all ten descriptions, the "Services" suffix repeated on eight names, the "All services" list on child pages.
- Icons are already there but small. They should be the page. Fix the agriculture icon: a pine tree is not farming.

### Government and Municipal officials
- The mayor is answered in one second. The stacked chart works on a phone.
- After that: generic office names with no people, four office heads, and 32 barangay names that belong elsewhere.
- Municipal officials repeats Government with less information and more hedging. Merge it.
- Initials in squares are not portraits and carry no information when the name is beside them.
- Delete: "Line offices" grid, the 32-name list, the small-print paragraph about Comelec tallies (fold it).

### Barangays
- The ranked bars are good: direct labels, one color, common baseline. They are also 32 rows, over two screens.
- The interactive map shows neighbours, zoom buttons and labels, and the tappable barangays are specks.
- The intro line "Share is each barangay's part of all Maddela residents" describes a share that the phone hides.
- Delete: rank numerals, the urban/rural tiles (the bar below them says it), the four-line boundary note (fold).

### Barangay profile
- The best data page. Number, rank, a position slider and a locator in one screen.
- The slider needs decoding: a dot, a tick, three labels. A strip of 32 dots with yours filled is clearer.
- All-capital names are slow to scan. The dots for terms are explained only at the bottom, after 20 people.
- "No verified projects" may be wrong for other barangays: the municipal works record names 20 of them.

### Statistics and Population
- Headlines are already sentences. Keep that. The charts under them fail on phones (see section 1).
- SVG text drawn for a 1,120 unit canvas at 720 px renders at about 64% of its set size. Labels look about 9 px.
- "Growth peaked at 1.48%" plots 2015-2020, 2020-2024 and 2015-2024 as equal neighbours. Those periods overlap. Few residents think in annual growth rates. Delete the chart and keep the table.
- The population axis starts at 30,000, so a 30% rise looks like a climb from almost nothing. Start at zero.
- ZIP code and income class are not statistics about people. Move them to Contact and Budget.
- Population is the same data as two tables. Merge it into Statistics.

### Budget
- "Operating income ₱508.6M" means nothing to someone who has never seen a municipal budget. No comparison, no parts, no per-person figure.
- The next 12 rows are document names. "Statement of Indebtedness Payments and Balances, Q4 CY 2025" is really "the loan for the public market", the most interesting money story in the data.
- ₱6,000,240 of rice appears seven times on Budget and again on Projects.
- Delete: document rows from the glance layer, centavos everywhere, the second "Selected purchases" disclaimer.

### Projects
- Eight unlike things in one list: single projects, bundles of 23 and 56 records, documents, and portal counts.
- "[sic]" in a headline is for editors, not residents.
- The four-step progress line is a good idea, but its labels collide at 390 px ("ImplementationTurnover").
- The four road photos are the best evidence on the site and appear after about five screens, with captions that open "Component P00937839LZ-CW1 of DPWH contract 25BK0004".
- Delete: "8 entries tracked", rice documents (move to Budget), "Older works, counted only", SHA-256 text.

### History
- Two screens of introduction before the first dated event. The first entry says nothing is documented.
- Paragraphs argue with the reader: "It does not itself prove an exact Pinappagan renaming date".
- Territory changed three times and there is no map. That is the whole story.
- Delete: the overview, the evidence key as prose, "The community today" (it repeats the last entry).

### News
- Four items, no pictures, newest five months old. Headline "APCAS Goes Live" is unreadable to residents.
- Every summary ends by saying what the source does not prove. Delete those sentences.

### Contact
- 911 and 143 as large blocks: excellent. Keep exactly that.
- The Red Cross and DSWD entries dump eight or more numbers each. Show one, fold the rest.
- Municipal contacts come from an April 2023 archive. Put that date on the group, once.

### Sources
- Correct, and unreadable: 59 rows of record titles. A resident wants proof that somebody checked.
- Nine lines per screen of "Checked Aug 17, 2026" is one chart: 59 marks on a time axis.

## 3. Evidence

### 3.1 Who we are designing for
- PSA's 2024 FLEMMS put functional literacy at **70.8%** of Filipinos aged 10 to 64, "about 7 out of 10". It defines this as reading, writing, computing and comprehending, including "integrating two or more pieces of information" [E1]. National figure. I did not establish a Quirino figure, and the regional chart did not extract reliably.
- In US and German national samples, about **one third** had both low graph literacy and low numeracy [E2].

Implication: one idea per picture, the answer in words, and never a chart that needs a key and an axis together.

### 3.2 What the research supports

| Finding | Evidence | Rule for us |
|---|---|---|
| Icon arrays raised accuracy for both low and high numeracy people | Two experiments, n = 59 and 112, medical risks [E3] | Use "7 in 100" people for poverty |
| Icon arrays draw attention to the whole, not only the count | Two studies, equally helpful to young and old [E4] | Always draw the unfilled units |
| Filled icons are judged more accurately in top, row or diagonal order than center, edge or random | Icon array experiment [E5] | Fill row by row from the top |
| Pictographs that are the data had no user cost; superfluous images distracted | CHI 2015 [E6] | A house may stand for households. No decorative art behind charts |
| Titles should state the message; redundancy helps | 393 visualizations, 33 eye-tracked viewers [E7] | Sentence headline, plus the same number in the chart |
| Users understand and remember a trend better when it is in the title | ONS guidance; 15 words or fewer [E8] | Headline of 12 words or fewer |
| Ratios, ranks and unit changes improved recall, estimation and error detection | Three experiments, over 3,200 people [E9] | Pair millions with "of every ₱100" or "per resident" |
| Matching legend and data order cut reading time and eye movement | Four eye-tracking experiments [E10] | Label on the mark. No separate legend |
| Simpler words alone did not raise comprehension; structure and infographics did | 3,849 UK adults; 65% correct in control, 69% in the best arms [E11] | Restructure the page. Do not just edit the copy |
| Lines suit trends, bars suit contrasts | Zacks and Tversky 1999, as cited in [E10] | Line for census years, bars for barangays |

### 3.3 The finding that argues against us
People with **low** graph literacy understood and recalled plain numbers better than graphics, while people with high
graph literacy did better with graphics. Both groups found graphics more attractive (n = 275) [E12]. So replacing all
text with charts would fail the residents we most want to reach. **Every visual needs one large plain number and one
plain sentence beside it.** The picture supports the sentence; it does not replace it.

Limits: most of this work is on health risk in the US and Europe. I found no test with Filipino municipal data. The
direct-label evidence is about legend placement, not a head-to-head test of labels against legends. Test with five
residents before trusting any of it.

### 3.4 Reference sites

Seen means I captured and looked at the page at 390 px on 2026-12-22.

| Site | Seen? | Take | Avoid |
|---|---|---|---|
| BBC UK election 2024 | Seen | Answer in the first 450 px: bars, party, seats, change. Then "Who won in my area?" | Party cards repeat five rows each |
| BetterGovPH building visualizations | Seen | "3 in 4" beside 100 house icons, one sentence, sources folded | Numbered eyebrows and pills; labels clipped at right |
| US Treasury Finance Guide | Seen | Headline is a full sentence with the number. Debt drawn as countable $1T blocks | Three-color legends, pill labels |
| US Treasury Federal Spending | Seen | Title is the resident's question, then one number | About 1,480 words follow |
| Ireland, Where Your Money Goes | Seen | One total, then icon, name and amount per sector | Slanted labels that collide on phones |
| Census Reporter | Seen | Every number has a comparison in words: "about 1.3 times the amount in..." | Donuts with separate keys |
| Data USA | Seen | Place photo with key numbers on it | 35,601 px tall; prose restating every chart |
| Stats NZ place summaries | Seen | Icon, number, date, and the national value under it | 25,194 words on one page |
| ABS QuickStats | Seen | Person, family and house icons grouping three totals beside a map | Tables clipped on phones |
| Our World in Data | Seen | Chart, map and table views of one dataset; named source | Cookie panel over the chart |
| BetterGov transparency dashboard | Seen | Seven labeled bars, no axis. Very clear on a phone | Eyebrow codes |
| BetterGov 2027 budget | Seen | Budget told as dated stages with the current one marked | Terms dialog of roughly 200 words first |
| BetterGov flood control map | Seen | Tabs for map, table and contractors | Whole-country polygons, no answer without a tap |
| Open Budget Oakland | Seen, home page only | Money in on the left, out on the right | Flow diagram is unreadable at phone size |
| SingStat | Seen, home page only | Number, arrow, period, link to table | Chat widgets over content |
| Datawrapper chart gallery | Seen | Title words colored to match the line, so no legend | Not a civic example |
| The Pudding | Seen, index only | One strong image and one line per story | Novelty forms are slow to decode |
| USAFacts | Seen, topic page only | Titles are questions people ask | The page is a list of articles |
| Boston budget | Seen | Nothing for us | Two paragraphs, then links |

Not seen: Where Does My Money Go (domain did not resolve), NZ election results, NYC capital projects, Seattle projects
and DPWH transparency (all refused automated access; I did not work around it), Guardian results (consent screen
covered it), Reuters Graphics (redirected to the news index), Singapore budget pages (404). OpenSpending not opened.

### 3.5 Patterns worth copying
1. The answer is a picture and a sentence in the first 450 px.
2. The second element is always "find mine".
3. Each number has a neighbour: a share, a rank, or an earlier year.
4. Blocks you can count beat areas you must judge.
5. The table and source are one tap below, never beside.

## 4. Plan for BetterMaddela

### 4.1 Rules for every page
- **Order:** sentence headline with the number, then the visual, then one line of context, then "See the numbers", then the sources line. Page title and visual both start inside the first 844 px.
- **Words:** each cap below counts visible words in `<main>`, excluding names in lists and labels inside charts.
- **SVG:** draw a phone version at a 350 unit viewBox and a wide version at 1,100. Swap with CSS. Never scale one into the other. Minimum chart text 13 px as rendered. Remove `min-width: 720px`.
- **Color:** gold `#f5b301` on white is 1.85:1 and the pale track is 1.34:1 (computed). Both miss 3:1 for meaningful graphics (WCAG 1.4.11). Put a `#8a5e0f` (5.69:1) edge on gold marks, or use ink for the key mark. Never use hue alone.
- **Targets:** 24 by 24 px at least (WCAG 2.5.8), and 44 px for anything primary.
- **Access:** `role="img"` with a one-sentence label on static charts; real links or buttons on interactive ones; the table stays in the page. Everything works without hover, and before scripts load.
- **Motion:** GSAP may grow bars or draw a line once, under 600 ms. Final state is in the HTML. Reduced motion gets the final state at once. No count-ups on money: people read the wrong number while it runs.
- **Numbers:** ₱508.6 million in the glance layer, exact centavos in the table.

### 4.2 Home
- **Question:** where do I go? **Cap: 90 words** (now 348).
- **Lead visual:** search, then a barangay picker made of 32 equal tiles. Shade by residents, darker is more.
- **Second row:** three small pictures that link onward: population line, 2025 money bar, works by stage.
- **Data:** exists: `barangay-dataset-2026q2`, `population-history-2000-2024`, `maddela-fdp-sre-cy2025`, works records.
- **Headline:** "Find what you need in Maddela". Each picture: "{Number} {people or pesos} {verb} in {year}".
- **Interaction:** tap a tile to open the barangay. No tooltip step.
- **Phone:** six columns, about 53 px per tile, short names at 12 to 13 px. Small true outline beside the heading as locator.
- **Keep:** mayor row, two news headlines, today's weather in one line.

Starting tile layout, computed from polygon centers. It keeps rough direction only, so a local person must correct it:

| | | | | | |
|---|---|---|---|---|---|
| | | San Salvador | Santo Tomas | Divisoria Norte | San Dionisio I |
| Balligui | Santa Maria | Villa Hermosa Norte | Cofcaville | Divisoria Sur | San Martin |
| Dumabato Sur | Dumabato Norte | Villa Hermosa Sur | San Bernabe | Villa Agullana | Villa Jose V Ylanan |
| Jose Ancheta | Buenavista | Poblacion Norte | Poblacion Sur | San Pedro | |
| Pedlisan | Diduyon | Lusod | Manglad | Cabua-an | |
| Cabaruan | Abbag | Dipintin | Santo Niño | Ysmael | Villa Gracia |

Label it "Not to scale". Evidence that tile maps beat true maps is mixed. The case here is tap size and equal
weight, which the measurements above support.

### 4.3 Services
- **Question:** where do I go and what do I bring? **Cap: 60 words** (now 132).
- **Lead visual:** a two-column grid of large icons with everyday names: "Birth, marriage, death", "Business permit", "Pay taxes", "Health", "Farming", "Help for families", "School", "Roads and buildings", "Safety", "Environment".
- **Data:** categories exist. Requirements, fees and times do **not**; the service gate needs a Citizen's Charter.
- **Headline:** "What do you need to do?"
- **Interaction:** tap opens a page with office, contact and one honest line. When charter data arrives, draw three fields: what to bring (document icons), how much (₱), how long (clock).
- **Phone:** two columns, icon 40 px, tile at least 88 px high. One warning at the top, not on every row.

### 4.4 Government
- **Question:** who is in charge? **Cap: 80 words** (now 336, plus 219 on the officials page).
- **Lead visual:** council picture. Mayor on top, vice mayor below, then seats in a half circle: eight elected filled, three ex-officio outlined and labeled "Community-reported, awaiting official confirmation", as the contract requires.
- **Data:** `maddela-officials-2025-term` (10 names) and the ex-officio report. That report says Councilor Carlos Cajoga Naboye has died and that Melchor Sad-en took the seat. The chart still lists Naboye as sitting, with only a small-print pointer. Resolve this before a larger picture repeats it. No licensed portraits: use names, not empty circles.
- **Headline:** "Mayor Rimel C. Tolentino leads Maddela", then "{n} people make the local laws".
- **Interaction:** tap a seat to show the name and evidence date. All names are also listed under the picture.
- **Phone:** seats in rows of four, not an arc.
- **Merge** Municipal officials into this page. Barangay officials keeps its search and one lead line.

### 4.5 Barangays
- **Question:** which one is mine and how does it compare? **Cap: 50 words** (now 285).
- **Lead visual:** the tile picker, then ranked bars. Show the top ten and "See all 32".
- **Data:** exists for all 32.
- **Headline:** "Ten barangays hold just over half of Maddela" (computed: 22,019 of 41,867, 52.6%).
- **Interaction:** search field filters tiles and bars together. True map moves behind "See the real map".
- **Phone:** name and number above a full-width bar, as now, without rank numerals.
- **Possible later:** "San Dionisio I is the largest in land, among the smallest in people." The boundary file gives 305.06 of 770.62 km² for 625 people. It is a simplified, non-survey dataset, so publish areas only after review.

### 4.6 Barangay profile
- **Question:** what is my barangay like and who runs it? **Cap: 70 words** plus names (now 252 with names).
- **Lead visual:** 32 dots on a line from 528 to 3,122 residents, this barangay large and dark, beside the locator.
- **Data:** population, polygon, officials (630). Works: the 2025 municipal record names 20 barangays, and many DPWH titles name one. This page can say "What was built here".
- **Headline:** "{Name} has {n} residents, number {rank} of 32".
- **Interaction:** none needed for the chart. Works open to their record.
- **Phone:** population, captain, works, council. SK and appointed officers fold. Title case is a display decision that can break names, so check it against the verbatim-name rule first.
- **Never** write that a barangay with no listed work "got nothing". Say "No works in the records we checked".
- **Caution:** the officials record covers 2023 to 2026 and notes an election reportedly set for November 2, 2026 from a secondary source. Resolve that before giving captains more prominence.

### 4.7 Budget
- **Question:** where does the money come from and go? **Cap: 110 words** (now 404).
- **Lead visual 1, money in:** one bar cut in two. Computed from 2025 operating income of ₱508,588,790.24: outside sources ₱464,713,824.95 (91.4%), local sources ₱43,874,965.29 (8.6%). On a phone draw 100 blocks, 91 and 9.
  - **Headline:** "₱91 of every ₱100 in operating income came from outside Maddela".
  - Context: ₱440,398,413 of it was the National Tax Allotment (86.6% of operating income).
- **Lead visual 2, cash through the year:** a vertical step chart. Start ₱47.0M, plus operating income ₱508.6M, plus loan ₱148.4M, minus running the town ₱380.2M, minus capital investment ₱174.0M, minus loan payments ₱12.2M, minus continuing appropriation ₱13.0M, end ₱124.7M. The unrounded figures sum to the reported end balance.
  - Label it "Reported by the municipality, unaudited". Get a finance reader to explain the ₱13.0M line first.
- **Lead visual 3, market loan:** one bar of ₱296 million: ₱231,984,500 released (78.4%), ₱64,015,500 not yet drawn.
  - **Headline:** "The town has drawn ₱232 million of a ₱296 million market loan", as of December 31, 2025.
  - Second line: "No principal had been repaid by then." The record shows zero principal and ₱13,890,499.15 interest.
- **Per person:** operating spending was about ₱9,080 per resident (computed, 2025 spending over the July 2024 census).
- **Not possible yet:** "how much for health, roads, schools". No accepted record breaks 2025 spending by sector. This is the top data request. The 2024 budget report splits staff, operations, capital and special purpose only.
- **Never** sum appropriations, procurement plans and spending. The contract forbids it.
- **Interaction:** a 2024/2025 switch as two real links or buttons. Documents fold under "See the documents".
- **Phone:** bars vertical or full width. No flow diagram: it failed on the phone at Open Budget Oakland.

### 4.8 Projects
- **Question:** what is being built near me? **Cap: 100 words** (now 732).
- **Lead visual:** 79 squares, one per listed work for 2025 and 2026, grouped by stage:

| Stage as listed | DPWH | Municipal | Total |
|---|---:|---:|---:|
| Completed | 22 | 22 | 44 |
| On-Going | 8 | 0 | 8 |
| For Procurement | 26 | 0 | 26 |
| Not Yet Started | 0 | 1 | 1 |

- **Headline:** "44 of 79 listed works are marked completed" with "As listed on August 28, 2026".
- **Second visual:** DPWH 2025 by type, as bars. My grouping from titles: flood control 6 contracts, ₱174.1M; roads and road safety 18, ₱254.9M; water 1, ₱48.8M; public buildings 2, ₱48.0M; classrooms 2, ₱9.5M. Total ₱535.2M is the portal's "budget" figure, not contract price. A reviewer must confirm the grouping.
- **Then:** four photos, large, with captions such as "Road to Kimmalugong Falls, October 2025".
- **Interaction:** pick a barangay to filter. Works on highway sections go under "Along the highway", never pinned to a guess.
- **Phone:** ten squares per row, 28 px, a label above each group. Tap opens the list, not a tooltip.
- **Data care:** three DPWH works read On-Going at 100%. Show both values, infer nothing. 2026 procurement rows have no amount, so never draw them as ₱0. Do not add DPWH and municipal pesos: they measure different things. I did not check the two lists for the same work listed twice; do that before publishing 79.
- **Move:** NIA and DAR projects into the same list; rice to Budget; portal counts to Sources.

### 4.9 Statistics (absorbs Population)
- **Question:** is Maddela growing, and are people better off? **Cap: 80 words** (now 298 plus 88).
- **Visual 1:** line from 32,236 (2000) to 41,867 (2024), zero baseline, true time spacing, five labeled points.
  - **Headline:** "Maddela has 9,631 more people than in 2000".
- **Visual 2:** 100 person icons, 7 filled. **Headline:** "About 7 in 100 residents were estimated to be poor in 2023".
  - Under it: "An estimate. The likely range is 5.5 to 8.5 in 100. In 2018 the estimate was 9.25."
  - The published interval is 90% and exists only for 2023, so do not claim a proven fall.
- **Visual 3:** one house with four people. "The average home has 4 people" (computed: 41,802 over 10,414).
- **Data:** all exist. Age, sex, schooling, jobs and farm output are not in the records; ask the people and economy topics.
- **Interaction:** "See the numbers" only.
- **Phone:** each visual fits one screen at 350 units with no sideways scroll. Label first and last points in bold, and put the three middle labels under the axis.

### 4.10 History
- **Question:** how did Maddela become a town? **Cap: 120 words** (now 642).
- **Lead visual:** a map that changes over four steps: 1950 in Nueva Vizcaya, 1966 subprovince, 1971 province law, 1983 Nagtipunan split.
- **Data:** seven laws exist, and the boundary file carries Quirino and its towns. It holds **today's** outlines only. Caption every step "Drawn on today's boundaries". The 1971 and 1983 laws required plebiscites whose results are not in the records, so say "a law provided for".
- **Headline:** "{Year}: {what changed} in eight words or fewer", for example "1983: a law splits off 13 barangays".
- **Interaction:** scrolling highlights each step. Next and Back buttons do the same. The law text folds.
- **Phone:** map stays at the top at about 200 px, one step beneath. With reduced motion, show four small maps stacked.
- **Evidence type:** solid marker for law, dashed marker for local tradition, one line of key.

### 4.11 News
- **Question:** what is happening now? **Cap: 80 words** (now 247).
- **Lead visual:** a dated list with a large day and month block. Photos only when rights are clear; none are today.
- **Data:** four items, newest July 20, 2026. This is too thin for a page. Fold it into Home until there is a monthly feed.
- **Headline:** rewrite in resident terms and link the original: "You can now correct birth records through a new system" is a candidate only if the PSA release supports it. Otherwise keep the source's title.
- **Interaction:** the whole row opens the source. **Phone:** date left, title right, publisher under it.
- **Honest state:** "Newest item: July 20, 2026" at the top.

### 4.12 Contact
- **Question:** who do I call? **Cap: 110 words** (now 355).
- **Lead visual:** 911 and 143 blocks as they are. Then rows of icon, office, one number, call button.
- **Data:** exists, but the hotline record was due for review on 2026-09-27 and the municipal list is a 2023 archive.
- **Headline:** "In an emergency, call 911".
- **Interaction:** 48 px call and email buttons with text labels. Extra lines fold.
- **Phone:** both hotlines above the fold. The local-numbers warning drops to one sentence: "Local police, fire and rescue numbers are not confirmed. Call 911."
- **Do not** add a map pin for the municipal hall until its location is reviewed.

### 4.13 Sources
- **Question:** can I trust this? **Cap: 70 words** (now 836).
- **Lead visual:** 59 squares grouped by topic. Filled means inside its review date; outlined means review is due.
- **Data:** exists: `lastVerified`, `nextReviewOn`, 85 sources with publishers. Today 27 filled, 32 outlined.
- **Headline:** "{n} of 59 records are within their review date". Publishing 27 of 59 is uncomfortable and honest, but it does not satisfy the contract, which wants stale records removed. Fix the records first.
- **Interaction:** search stays. Topic groups fold. **Phone:** ten squares per row, then the search field.

## 5. Ten changes ranked by gain in comprehension

My ranking weighs how many people hit the problem, how badly it blocks the answer, and whether data exists now.

1. **Make charts fit the phone.** Two viewBoxes, no 720 px minimum. Without it, every later chart fails too.
2. **Budget: draw ₱91 of every ₱100.** Turns the least readable page into one picture.
3. **Projects: 79 squares by stage, then filter by barangay.** Replaces about 700 words.
4. **Answer first on every page.** Sentence headline, number and picture in the first screen; caveat once.
5. **Tile picker instead of the true map as the main control.** All 32 become tappable.
6. **Works on each barangay profile.** The most personal question on the site, from data already held.
7. **Market loan bar.** One bar, one sentence, a ₱296 million story now hidden under a form name.
8. **Poverty as 7 of 100 people, with the range in words.** Strongest research support of any chart here.
9. **Services as large icons with everyday names.** Real gain waits on Citizen's Charter data.
10. **History as a four-step map.** Replaces about 500 words.

Do alongside: delete the growth-rate chart; merge Population and Municipal officials; fold News into Home; move all
document titles below the fold.

Check before release: show five residents each lead visual for five seconds on a phone, then ask "What did this tell
you?" If fewer than four give the headline idea, change it.

## 6. Source registry

All retrieved 2026-12-22. "Abstract" means I read only the abstract, through the OpenAlex index.

- **E1** PSA, "2024 FLEMMS Final Results", press release 2025-227, 30 June 2025, copy hosted by ABS-CBN. Read text. https://od2-image-api.abs-cbn.com/prod/20250801060852/2024%20FLEMMS%20Press%20Release%20Final%20Results_signed_0.pdf
- **E2** Galesic and Garcia-Retamero 2010, "Graph Literacy: A Cross-Cultural Comparison". Abstract. https://doi.org/10.1177/0272989X10373805
- **E3** Galesic, Garcia-Retamero and Gigerenzer 2009, "Using icon arrays to communicate medical risks". Abstract. https://doi.org/10.1037/a0014474
- **E4** Garcia-Retamero, Galesic and Gigerenzer 2010, "Do Icon Arrays Help Reduce Denominator Neglect?" Abstract. https://doi.org/10.1177/0272989X10369000
- **E5** "Investigating Perceptual Biases in Icon Arrays", CHI 2022. Abstract. https://doi.org/10.1145/3491102.3501874
- **E6** Haroz, Kosara and Franconeri 2015, "ISOTYPE Visualization". Abstract. https://doi.org/10.1145/2702123.2702275
- **E7** Borkin and others 2015, "Beyond Memorability". Abstract. https://doi.org/10.1109/TVCG.2015.2467732
- **E8** ONS Service Manual, "Chart text". Read page. https://service-manual.ons.gov.uk/data-visualisation/guidance/chart-text Also the 2019 ONS post advising 10 words or less. https://digitalblog.ons.gov.uk/2019/01/28/say-what-you-see-the-way-we-write-chart-titles-is-changing
- **E9** Barrio, Goldstein and Hofman 2016, "Improving Comprehension of Numbers in the News". Abstract. https://doi.org/10.1145/2858036.2858510
- **E10** Huestegge and Philipp 2011, spatial compatibility in graph comprehension. Read abstract and introduction. https://doi.org/10.3758/s13414-011-0155-1
- **E11** Behavioural Insights Team and ESCoE, Discussion Paper 2022-26. Read findings and Table 2. https://www.bi.team/wp-content/uploads/2022/11/ESCoE-DP-2022-26.pdf
- **E12** Gaissmaier and others 2012, "Numbers Can Be Worth a Thousand Pictures". Read abstract. https://doi.org/10.1037/a0024850

Main site pages seen: bbc.com/news/election/2024/uk/results, visualizations.bettergov.ph, transparency.bettergov.ph,
budget.bettergov.ph, bettergov.ph/flood-control-projects/map, fiscaldata.treasury.gov/americas-finance-guide,
whereyourmoneygoes.gov.ie, censusreporter.org, datausa.io, tools.summaries.stats.govt.nz, abs.gov.au,
ourworldindata.org, openbudgetoakland.org, singstat.gov.sg, datawrapper.de/charts, pudding.cool, usafacts.org, boston.gov.

## 7. Not verified

- No resident testing was done. "Answered at" and the ranking are expert judgement.
- Desktop layouts were not reviewed page by page.
- Whether 2024 or later records from the other December research topics change any figure above.
- The tile layout, the DPWH type grouping and the meaning of "continuing appropriation" need a human check.
- Legal and data-gate review of publishing barangay land areas.
