# BetterMaddela UX principles

Owner-approved product direction (2026-08-26). This document governs interface and
presentation decisions. It does not change the data contract: civic facts still
publish only through `docs/data/DATA_CONTRACT.md`.

## The glance-first contract

The primary user is a **visual learner who glances**. Every public surface must
deliver its core meaning visually — structure, graphics, motion, and labels — so a
first-time visitor understands the page in seconds. Reading is optional depth, never
the price of understanding.

1. **Glance first, read second.** Each section leads with one dominant visual or
   big-number statement. Full detail stays available (expanders, tables, sources)
   but is never the entry point.
2. **Graphics before tables.** Numbers become charts, bars, timelines, maps, and org
   charts. The complete table still exists for verification and accessibility.
3. **Story structure.** Explanatory surfaces (history, government structure,
   location) read as a narrative a high-school student can follow: what came before,
   what changed, what exists now.
4. **Mobile-first.** Every visual must work as a vertical, touch-friendly layout.
5. **Honest empties.** A dataset that has not passed verification is shown as a
   designed, quiet "not yet published — here's why and what it takes" state. No
   dummy data, ever.
6. **Provenance survives polish.** Sources, review dates, and computed-figure labels
   remain visible or one click away on every surface.
7. **A bit fancy.** Restrained premium motion in the manner of modern premium
   websites — orchestrated reveals, count-ups, scroll-triggered timelines. Never
   decorative noise; never a barrier to information.

## Hard interface rules (owner-mandated 2026-08-26, round 2 — amended 2026-08-28; round 4 override below supersedes conflicting items)

1. ~~**Pills allowed**~~ **Pills banned (round 4).** Rounded chip/badge shapes are no longer used anywhere. Reputation and status render as quiet text: the amber role label, date-only meta, and section-level source rows. The green "Checked" stamp was also removed by the owner (round 4).
2. **Babysitting text allowed in the glance layer.** The glance layer may include a one-sentence orienting line (≤20 words) that names the civic role, data scope, or next step — e.g. "Municipal Mayor — presides over the Sangguniang Bayan." GSAP structure still carries the primary meaning.
3. **Cut text relaxed.** A card may carry a name, a number, one-line description, and a status line. Full evidence still lives one click away (expanders, tables, sources).
4. **More GSAP, orchestrated.** Premium modern motion: drawn connectors, staggered cascades, count-ups on money/numbers, scroll-scrubbed progress. Always reduced-motion-safe.

## Owner design brief (ratified 2026-08-26, round 3; amended 2026-08-28; items 1, 2, 4 (boxed-chip clause), 5, and 7 superseded by round 4). These are the current laws.

### Adopt these (as amended)

1. ~~**Double labels.**~~ **Single labels (round 4).** Sections and components are title + body. No eyebrow/kicker line above a title; the title carries the meaning once. A subordinate classification line (e.g. barangay urban/rural class) is allowed only when it adds data, never as decoration.
2. ~~**Numbered markers.**~~ **No deck numbering (round 4).** Ordered narrative steps use layout and arrows, not `01 / 02 / 03` markers, dot leaders, or forms like `02 · Benches` / `01 — Philippines`.
3. **Data re-statement.** A fact may appear twice per surface when it aids glance recognition — e.g. the hero stat and the same number inside its detail section, or mayor name in the chart and again in the leadership grid. Round 4: per-instance provenance sublabels were removed; provenance lives in the section-level sources row instead. This is different from the banned role+office echo on one card (see not-likes).
4. **Hairline divider lines.** Hairlines are the primary section and card structure: `1px solid var(--line)` row separators, header underlines, meta-bar borders, and `border: 1px solid var(--line)` card containment.
5. ~~**Em dashes.**~~ **Commas and stacks (round 4).** Em dashes and dash-like rules are banned in rendered UI, and the middot `·` separator is banned everywhere rendered. Inline meta uses commas ("PSA dataset, 2020 census") or stacked lines (value / label / source). En dashes in date ranges (2010–2019) remain legitimate.
6. **Template flow (FOL: hero, features grid, cards, repeat).** Sections follow the proven BetterAllen/Better LGU template rhythm: hero → features/services grid → stats band → location/map story → history/timeline → updates/projects → government → contact. Each section is a `py-12` contained band with alternating `bg-white` / `bg-alt` and a clear header. Overlap/stick/scale/bleed is an effect *inside* a section, not a mandate to dissolve section boundaries.
7. ~~**Data repetition for reputation.**~~ **Superseded (round 4).** Category badges, per-card `asOf`/evidence lines, and per-value source sublabels were removed by the owner: "just make it simple, nothing complicated." Structured provenance remains in section-level source rows and the sources directory (see always-do 10). Emergency/contact duplication across header strip + page grid stays intentional once verified.

### Owner likes and not-likes (2026-08-28, round 4 — binding)

The owner reviewed round-2/3 surfaces live and recorded these reactions. They apply
to every rendered surface, including the header, hero, stats, cards, charts, and meta.

**Not-likes — never render these again:**

1. Em dashes and dash-like separator rules (the gold dash before kickers included).
2. The middot `·` used as a separator anywhere rendered ("Independent · not the LGU").
3. Kicker/eyebrow lines above titles; a section is title + body, nothing above the title.
4. The same role and office stacked on one official card ("Municipal Civil Registrar" over "Municipal Civil Registry Office") — show the designation once.
5. Dead whitespace in stretched cards — short content inside a tall grid cell must center itself (the Vice Mayor chart node).
6. Primary nav overlapping or crowding the EN/FIL buttons at any width.
7. Pills, badges, and rounded chips.
8. Deck-style numbering and dot-leader meta (`02 · Benches`).
9. Green "Checked <date>" stamps on cards (round 4: "remove these") — provenance is not stamped on individual cards.
10. Boxed/badge category labels above card titles, including news cards ("■ PROJECTS AND MONITORING", "■ CIVIL REGISTRATION") — a card is a title and a date, not a classified filing (round 4: "I hate these box styles… probably totally remove that").
11. Filler provenance sentences under card bodies ("Observed as of 2026-08-18, Listed on the official House of Representatives member profile for the 20th Congress.") — evidence stays in the data files, the sources page, and section source rows, not retyped onto cards (round 4).
12. Per-value source sublabels under big numbers ("2024 census count", "Official administrative units", "Official municipal classification") — a stat tile is value + label, nothing more (round 4: "just make it simple").
13. Chart annotations that collide with plotted lines — keep annotations short ("+924 since 2020") and clear of data.

**Likes — keep and reuse:**

1. Title + body hierarchy with generous whitespace.
2. Hairlines as the structural device.
3. Date-only card meta: a quiet published/observed date line, nothing stamped or boxed around it (round 4 replaced the "Checked" stamp like).
4. Amber (`#8a5e0f`) accents used sparingly for role/type labels — in sentence case, never long uppercase strings.
5. Value + label stat tiles with the sources row directly beneath the grid, one click from full provenance (round 4 simplified "value / label / source" stacks).
6. Overall premium restraint: the page should feel quiet, confident, and expensive.

### Still never do these
1. **AI slop.** No glassmorphism, random gradients, meaningless glows, gradient text, sparkles, Awwwards imitation with bad usability. Identical rounded card grids are now *allowed* when they are the template flow — slop is unconsidered use, not the grid itself.
2. **Janky motion.** No sudden shifts, snaps, or zaps when sections lock or release. One smoothing layer only. Animations must end exactly at handoff points. Reduced-motion always respected.
3. **Unverified imagery or layout in-betweens.** Images either bleed fully to the edge or are fully rounded cards, never both. Nothing clips or collides during motion. Every navigation click path must work.
4. **Filler that repeats without hierarchy.** Eyebrow/heading/pill that say byte-identical text with no added scope is still banned; double labels must refine (category → instance → badge), not echo.

### Always do these
1. **20 percent rule.** A focused experience using about a fifth of the available information, chosen with judgment, beats exposing everything. Cut what does not earn its place.
2. **Strong art direction.** Composition, typography, rhythm, motion. The wow comes from these, never from noise. Portfolio-grade, premium, intentional.
3. **Signature interactions** that belong specifically to BetterMaddela.
4. **Real storytelling as you scroll**, within a page. The site stays multi-page with the same persistent header — continuous experience applies inside each page via BetterAllen-style section rhythm, never by merging the site into one page. Headers persist across routes (copied from BetterAllen `Navbar` → `SiteHeader`).
5. **Usability above all**, and mobile must feel designed, not like a collapsed desktop site.
6. **Inspect the rendered result.** Every change gets real browser screenshots at desktop and mobile widths, critiqued and iterated, before handoff. Never judge from source code alone.
7. **Work quietly, take ownership.** Make strong creative decisions; do not ask the owner to choose directions.
8. **Technology only when it earns its place** (GSAP, Lenis, plain CSS).
9. **BetterLGU compliance is the floor, not the ceiling.** The directory's five core areas (officials, budget, projects, ordinances/resolutions, contact) must stay present and prominent; art direction never hides them. Title/description/og:image must be Maddela-specific per `crawl-lgu-meta.js:122` boilerplate gate, under 400 KB, and robots must allow `BetterLGUDirectoryBot`.
10. **Data reputation is structured, not stamped.** Provenance lives in the section-level sources row (`Sources: population, barangays, …`), the `/sources` directory, and the data files — never as per-card stamps, badges, or sublabels (round 4). Emergency contacts duplicate intentionally across the header strip + contact grid once verified. No pills.

## Round 5 redesign (2026-12-22)

The owner asked for a polished, clean, quick to read, uncluttered, premium interface.
Round 4 likes and not-likes still bind. Where an older section describes a different
layout, this section describes what the site now does.

1. **One canvas.** White surface, ink type, hairlines, 12px corners. Gold is the one
   signal color. Warm paper is reserved for a few supporting bands.
2. **One header.** A slim ink bar carries the independent-project line, emergency
   numbers and language. Below it, a sticky white header carries the primary nav and a
   search button. The earlier hotline and civic-info strips are gone.
3. **Search and map open the home page.** The hero is a search box beside an interactive
   map of the 32 barangays. The same search opens from the header on every page.
4. **Rows, not card grids.** Repeated records are hairline rows, left aligned, with the
   name first and the value or date at the end.
5. **Long lists fold.** Lists that run past a screen collapse into native `<details>`,
   so everything stays on the page without making it long.
6. **Sources stay one click away.** Each section ends with a quiet sources line that
   links to the exact record on `/sources`.
7. **Two stylesheets.** `public/assets/css/system.css` holds tokens, chrome and shared
   components. `public/assets/css/pages.css` holds page layouts. `atlas.css` styles the
   map only. New styles go in one of these.

## Round 6: pictures first (2026-12-22)

The owner found round 5 still too wordy and rejected its logo and gold theme. This
section replaces round 5 items 1, 3 and 7. Everything else above still binds.

1. **The headline is the answer.** Each block opens with a short sentence that states
   the finding ("7 in 10 homes had concrete walls in 2020"), then one chart, map or photo,
   then one line of context. Tables, laws and lists sit one tap below.
2. **One idea per figure.** Use the shared parts in `src/components/viz`. Label parts
   directly, never by color alone. Chart text stays at 13px or more, and phone charts
   are drawn at phone size, not shrunk.
3. **Charts must not mislead.** Bars start at zero and keep true proportions. Missing
   years show as gaps. Plans, commitments and payments are never added together.
4. **River palette.** Ink, river teal and forest green on white, with coral for the one
   thing to notice. The colors come from the river and forest around the town, not from
   the municipal seal. The gold theme is gone.
5. **The name rides in the river boat.** The logo is the word BetterMaddela sitting in
   the long wooden boat of Governor's Rapids, with the boatman standing at the back.
   The tab icon is the boatman and boat alone. It must not resemble the municipal seal.
6. **Real pictures only.** Use satellite images and photos with a documented reuse
   basis. Crop out camera stamps and record the change in the attribution file.
7. **Three stylesheets.** `system.css` holds tokens, chrome and shared parts,
   `pages.css` page layouts, `viz.css` charts and maps.
8. **Plain task names.** Services are named by what a person wants to do ("See a doctor
   or clinic"), not by department.

## Round 7: from the resident's side (2026-12-22)

The owner liked round 6 and asked for pictures that are easier still, less basic, and
seen from a resident's point of view. These rules add to round 6.

1. **Start from a question a resident would ask.** "What does ₱500 buy?" comes before
   "food price index". The home page opens five of these as slides, each with one
   answer and one picture.
2. **Use units people can count or hold.** One hundred neighbours, ₱100, a kilo of rice,
   one school building, one week. Avoid bare percentages in headlines.
3. **Keep the same objects between answers.** The 100 people or homes walk to new groups
   when the question changes, so the reader never has to learn a new chart.
4. **Let people try it.** The light bill slider, the food picker and the project
   time-lapse answer "what about me?". Each works by keyboard, and the main answer is
   on the page before anything is touched.
5. **A comparison needs its limits beside it.** Say the years, the place and what is a
   model or an estimate. Counts out of 100 are rounded so they always add up to 100.
6. **Slides scroll sideways natively.** They snap, swipe and work without scripts. The
   buttons are shortcuts, and part of the next slide always shows.
7. **Motion explains.** It moves marks between groups or years, and it is skipped for
   people who ask for less motion.

## Round 8: the real place first (2026-12-22)

The owner asked for real maps and photos in place of abstract shapes, on every screen.
These rules add to round 7 and replace its land tiles.

1. **If the subject is a place, show the map.** History, storms, land use and barangay
   rankings are drawn on the satellite picture or on real borders, never as boxes.
2. **Choosing a barangay shows where it is.** The map lights that barangay, dims the
   rest, and opens a card with a photo and its main numbers. Its own page opens with the
   same place on the town map.
3. **A photo must be of the thing named.** Use a photo of that project or that barangay.
   With none, use the satellite crop and say so. Never use a stand-in from elsewhere.
   A photo of an official needs a caption that names them and a second source. A close-up
   also needs permission. Leave the picture out rather than show a placeholder face.
4. **Say what a map cannot show.** A project lights its whole barangay, not a spot.
   The 1950 border is drawn from the words of the law, so it is labeled as approximate.
5. **Keep the abstract picture when it explains better.** The ₱100 river stays. It shows
   parts of a whole, which no photo can. Do not use pictures of real banknotes: BSP
   Circular No. 829 (2014) bars reproducing them without permission.

## Round 10: must-haves and one type scale (2026-12-23)

The owner asked what other LGU sites have that this one lacks, without copying their
design, and whether the fonts and sizes were sound. Evidence is in
`research/2026-12-directory-and-budget.md`.

1. **Borrow the need, not the layout.** Added: national budget lines for Maddela, a places
   page, "Which hall do you go to?", a remembered barangay and larger text.
2. **Eleven text sizes, three weights, five corners.** They are the `--text-*` and
   `--radius*` tokens in `system.css`. `check:design` rejects anything else. Body text is
   16px. The smallest is 14px, for captions and sources only.
3. **Lines stay under about 60 characters wide** in `ch` units, and body line height is 1.6.
4. **Anything you tap alone is at least 44px high.** Links inside a sentence are exempt.
5. **Count money in coins.** One coin stands for a fixed amount, so years compare by eye.
   Money set aside, contracts and the town's own budget are never added together.
6. **A draft looks like a draft.** The 2027 budget is drawn as hollow coins and labeled
   "not final" until the law is printed.
7. **Say when a picture is not the place.** The places page captions its road photos as
   roads, and shows the barangay from space when we have no photo we may use.

## Round 11: things that move by themselves (2026-12-23)

The owner asked for slides that follow the page's scroll, storms that pass by with their
names, and a better picture of who leads a barangay.

1. **Scrolling is enough.** On a computer the home slides hold still while the page
   scrolls, and scrolling down moves them to the right. The questions beside them still
   jump to a slide. Phones swipe. Arrow buttons appear only where neither works: short
   windows with a mouse, and readers who asked for less motion.
2. **A held slide must fit.** Every slide fits a window 620px high. `StoryDeck.tsx` and
   `pages.css` share one media query, so change both together.
3. **A moving picture ends on the answer.** The storm map loads finished, plays once when
   it comes on screen, and returns to the finished picture. "Pause" and "Show all" are
   always one tap away. Each storm carries its name and year, and drops into its month.
4. **Storm names people remember.** From 2006 the name is PAGASA's where a document we
   hold gives one. Otherwise it is the international name, or "Unnamed". See
   `research/2026-12-storm-names.md`.
5. **Do not draw what nobody recorded.** A council drawn as a table with chairs was tried
   and dropped: the seats were ours, and readers had to work out what each shape meant. A
   barangay's people are now names, with the captain's on the real place seen from space.
6. **The test for any mark.** It is a real place or thing, something to count, or a size to
   measure. If its color or position means nothing, take it out or say so. One kind of work
   keeps one color family on every page: roads blue, buildings green.

## Round 12: solid from every side (2026-12-23)

Fourteen independent reviews checked features, facts, code, residents' needs, watchdogs,
freshness, upkeep and blind spots. These rules came out of the fixes.

1. **A service page answers in order.** Who to see first, then what to bring and pay, then
   the map, then one line on what is not known. National office steps count when the town's
   own steps are not confirmed.
2. **A number that can change carries its month or year in the same sentence.** Never "now".
3. **An unfinished work always shows its percent and date.** 100 percent is not called
   complete until the source says so. A project names its office only where a billboard or
   form does.
4. **Say "none named", not ₱0,** when a source does not name a place. Never print a person's
   name beside a peso total. A plan is titled as a limit, not as spending.
5. **Old facts say so.** Overdue facts stay on the page with the day we last checked them;
   ended facts change their words by date (`Until`).
6. **Sources sit in topics that open.** A record link opens its topic and record, and lands
   below the header. Internal notes are never shown.
7. **Three stylesheets, plus icons and paper.** `icons.css` is made by `bun run icons`;
   `print.css` holds only print rules.
8. **Slides hold only when every slide fits.** That means at least 1200px wide and 620px high,
   at normal text size. Otherwise they swipe. Search highlights a guess but never opens it.
9. **Anyone named here can find out how to ask for a change** from the footer, the contact
   page and the privacy page.

## Round 13: a public-record site, not an explainer (2026-12-31)

The owner rejected the earlier look as childish and approved a redesign on a Claude
Design canvas (round 3, 19 screens: home, phone home, brand, services, one service,
government, officials, Sangguniang Bayan ordinances, barangays, one barangay, budget,
projects, statistics, history, news, open data, search, contact, page not found). These
rules supersede earlier rounds where they conflict.

1. **Look like a serious public-record site, yet stay independent.** Restrained layout,
   hairline rules, Public Sans for text and Source Serif 4 for headings, one brand green
   (`#1f4d43`) and one rust accent (`#a8480f`). Never a seal, a `.gov.ph` look or the
   words "Official Portal"; the independent-project line stays at the top of every page.
2. **Official titles.** Write Sangguniang Bayan, Punong Barangay, Sangguniang Barangay and
   SK Chairperson, each explained once in a short line (`docs/content/VOCABULARY.md`).
3. **No tinted filler.** No coloured icon squares, no pale tinted section backgrounds, no
   decorative blobs or emoji. Structure comes from type, white space and hairlines.
4. **Real pictures only, sharp at every size.** Photos and satellite images must be real,
   credited and sharp at the size shown. No illustrations standing in for a real place.
   A picture whose reuse basis is not recorded is not used (Google Street View is not).
5. **No dead ends and no "huh?" moments.** Every unknown, limit or empty state names the
   next action (who to ask, where to look, what to download). Every page ends with a
   "Where to next" row of links. A label a resident would not understand is replaced or
   explained in the same place; a number never appears without what it counts and when.
6. **Fewer words, more moving pictures.** Lead with one figure, chart or map; words are a
   caption. Motion (rise, draw, grow, count-up) explains change and order, runs once on
   scroll, and is off for reduced motion.
7. **One continuous map.** The home map is a single satellite view from the whole
   Philippines down to the town centre: it opens on the Philippines and flies to Maddela,
   zoom and pan never jump to a different spot, and the satellite look holds at every
   level. Hover names the province, then the municipality, then the barangay with its
   population; a barangay click opens its page. Scroll zooms only after a click or with
   Ctrl, so the page still scrolls. Plus and minus buttons zoom for everyone else. On a
   touch screen the first tap names a barangay and the second opens it. Zoom stops where the finest picture would blur. Every
   picture layer is credited on the map.

8. **Readable at every size.** Chart words are drawn at 11px or more on every screen. Names
   wrap; they are never cut with dots. A caption on a photo stands on a dark shade.
9. **Kinds differ without colour.** Roads are rust and buildings green on every page, and
   buildings are also squares in the budget piles.

## Technology decisions (owner-approved 2026-08-26)

- **Motion: GSAP only.** The repo already ships GSAP. All
  new motion uses GSAP and CSS, honors `prefers-reduced-motion`, and adds no new
  animation dependencies.
- **No shadcn/ui / Tailwind.** Adopting them would discard the closed-token CSS
  system (enforced by `check:design`). The token system stays; its colors changed in round 6.
- **Maps: drawn in the page (round 6).** Satellite pictures and SVG outlines are served
  from this site, so a map loads no third-party code. Barangay pages link out to Google
  Maps. If an embed ever returns, the privacy page must disclose it.
- **Weather: kept but demoted.** Weather is resident utility, not transparency; it
  must not dominate the homepage or outrank the transparency spine.

## Round 1 surfaces (approved 2026-08-26)

1. **Location story** — "Where is Maddela?": Philippines → Quirino → Maddela context
   with a Google Maps embed; weather demoted within the section.
2. **Government structure explainer** — visual org chart of a Philippine municipal
   LGU (RA 7160 roles, responsibilities, reporting lines) with verified incumbents
   where reviewed records exist and designed withheld states where they do not.
3. **History timeline story** — visual narrative from early settlements (Bugkalot/
   Ilongot presence, Pinappagan associations) through the documented legal
   milestones, each node labeled by evidence type; undocumented periods stay
   honestly empty.
4. **Projects board** — procurement and project records as glanceable cards
   (what/amount/stage/timeline) with detail on demand.

## Research-gated content roadmap

These surfaces are designed but blocked on evidence collection (tracked via the
data contract; research lives in `research/`):

- Barangay captains and barangay officials (per-barangay profile enrichment)
- Sangguniang Bayan ordinances after July 2020, and resolutions of any year
- Infrastructure/projects dataset beyond procurement items
- Municipal contact directory and emergency contacts (highest evidence bar)
- Complete Sangguniang Bayan roster
