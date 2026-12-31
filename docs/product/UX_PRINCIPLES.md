# BetterMaddela UX principles

How pages behave and why. `docs/product/DESIGN.md` holds the look: fonts, sizes, colours,
spacing and shared parts. `docs/content/VOCABULARY.md` holds the words. This document does
not change the data contract: civic facts publish only through
`docs/data/DATA_CONTRACT.md`.

These are the owner's rules in force, last agreed on 2026-12-31. They replace the dated
rounds this file used to hold, which are in its git history.

## What the site should feel like

1. **A serious public-record site that is clearly independent.** Restrained, clean and
   structured. Never a seal, a `.gov.ph` look or the words "Official Portal". The
   independent-project line stays at the top of every page.
2. **For people who glance.** A first-time visitor should understand a page in seconds.
   Reading more is always possible and never required.
3. **About a fifth of what we know is on show.** The rest is one tap away. Cut what does
   not earn its place.
4. **Real things.** Maps, satellite pictures and photos of the place named, sharp and
   credited. Never a stand-in from elsewhere, a placeholder face or a drawn scene.

## How a page is organised

1. The order of every page is in `DESIGN.md` under "Page pattern". One idea to a section.
2. **Extra parts wait in rows that open.** Each row says what is inside. A link to
   something in a closed row opens it. Printing opens every row.
3. **Sources stay one tap away.** "Sources and notes" at the end of a page links each
   record on `/sources`, its files and how it was worked out. Nothing about sources is
   stamped on cards. The exception: a fact past its check date says so beside the fact.
4. **Repeated records are rows, not cards.** The name comes first, the value or date last.
5. **Titles stand alone.** No small line above a title, no badges, no `01 / 02` numbering.
   Numbers are used only for steps or places that are really counted.
6. The five BetterLGU areas (officials, budget, projects, ordinances, contact) are always
   in the main menu.

## No dead ends, no "huh?" moments

1. Every unknown, limit or empty state names the next action: who to ask, where to look,
   what to download. Every page except the home and search pages ends with "Where to next".
2. A word a resident would not know is replaced, or explained once in the same place.
   Officials keep their official titles.
3. A number says what it counts and when, in the same place. Never "now".
4. A name is never cut with dots. It wraps.
5. An unpublished phone number, fee or schedule is said to be unpublished. No dummy data.

## Services

1. Name a service by what a person wants to do ("See a doctor or clinic").
2. Answer in order: where to go, what to bring and pay, then what is not confirmed yet.
3. Steps at a national office count when the town's own steps are not confirmed.

## Charts and maps

1. One question to a picture. Label parts directly; colour is never the only sign.
2. Bars start at zero. Missing years show as gaps. Counts out of 100 add up to 100.
3. Plans, money set aside, contracts and payments are never added together. A plan is
   titled as a limit, not as spending. A draft looks hollow and says "not final".
4. Say "none named", not ₱0, when a source names no place. Never print a person's name
   beside a peso total.
5. An unfinished work shows its percent and date.
6. If the subject is a place, show the map, and say what the map cannot show. Borders
   drawn from the words of a law are labelled approximate.
7. Charts are drawn once for a computer and once for a phone, not shrunk.
8. Do not use pictures of banknotes (BSP Circular No. 829, 2014).
9. **The home map is one picture.** It opens on the Philippines and flies to Maddela.
   Zooming never jumps to another spot. The pointer names the province, then the
   municipality, then the barangay, and a click opens the barangay. The wheel zooms only
   after a click or with Ctrl. On a touch screen the first tap names and the second opens.
   Zoom stops before the finest picture would blur.

## Movement

1. Motion shows change or order: lines draw, bars grow, numbers count up. It runs once.
2. Nothing moves for people who ask for less motion, and the finished picture is there
   without scripts.
3. Anything that plays by itself can be paused and ends on the answer.

## Everyone, on every device

1. The computer layout is the approved design. Phones are designed too: one column, large
   targets, no sideways scrolling, and the same content.
   The four most used places sit in a bar under the thumb, clear of the notch and the home
   bar. The words say "choose", not "click" or "point at".
2. Works from 280px wide (the outside of a folding phone), with text enlarged, in English and Filipino, by keyboard, by
   screen reader, in print and without scripts.
3. Links and buttons that stand alone are at least 44px high.
4. Anyone named here can find out how to ask for a change from the footer, the contact
   page and the privacy page.
5. Every change is looked at in a real browser at computer and phone width before it is
   handed over.

## Technology

- Movement uses GSAP and CSS. No other animation library.
- No Tailwind or component kit. The closed set of values in `DESIGN.md` does that job.
- Maps are pictures and outlines served from this site, so they load no third-party code.
  Google Street View and Google imagery are not used.
- Stylesheets: `system.css` for values and shared parts, `pages.css` for page layouts,
  `viz.css` for charts and maps, `print.css` for paper, `icons.css` made by `bun run icons`.
- Weather is a service, not a headline. It lives on the disaster preparedness page.
