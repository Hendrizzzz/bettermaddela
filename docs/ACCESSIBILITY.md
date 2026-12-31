# BetterMaddela accessibility review record

This is the release-check record required by the accessibility acceptance section of
`docs/PROJECT_SCOPE.md`: the routes, browsers, tools, results, and justified exceptions
for accessibility review of the public site. Re-run the commands below after UI changes
and update this record in the same change that alters public behavior.

## Commands

```text
bun install --frozen-lockfile
bun run test:accessibility         # axe scan, every route, 390x844
bun run test:accessibility-manual  # scripted manual checks, representative routes
```

Both must pass with zero findings for a release. Each command prints every finding, or how
many routes, widths and keyboard stops it covered. Those numbers change with the site, so
read them there and do not copy them into the sections below. The versions of the tools are
in `bun.lock`.

## Tools and environment

- axe-core via `@axe-core/playwright` (WCAG-oriented rules, color contrast included)
- `playwright-core` driving Chrome (headless, `channel: "chrome"`)
- Static export served locally from `out/` by the check scripts
- Latest review: the last entry under Results

## Coverage

`check-accessibility.mjs` axe-scans **every generated route** at 390x844 and accepts no
findings. It also fails when a page has a script error.

`check-a11y-manual.mjs` adds scripted manual checks on representative routes, one or
more for every shared layout and interaction:

| Route | Layout / interaction represented |
| --- | --- |
| `/` | Home: search, one satellite map with view and zoom buttons, services, officials, news, budget, hotlines, weather |
| `/services` | Services index: task tiles, the three places to go, a barangay choice and voter dates |
| `/services/certificates` | Service category layout (every category shares it): where to go, street map with directions, barangay choice |
| `/government` | Mayor, vice mayor and council, with vote charts |
| `/government/officials` | Council votes and name checks |
| `/government/barangays/dipintin` | Barangay detail layout with locator and land maps (every barangay shares it) |
| `/barangays` | Map shaded by population, picker, and every barangay as a link |
| `/statistics`, `/population` | Glance-first numeric and chart layouts |
| `/budget`, `/projects` | Money charts and coin piles; public works map with filters |
| `/legislative`, `/news`, `/legal-history`, `/visit` | Feed layouts; border history on a map |
| `/contact`, `/sources` | Contact/corrections (with the municipal hall street map) and source directory |
| `/faq` | Accordion layout |
| `/search`, `/open-data` | Search results with a way on when nothing matches; table downloads |
| `/privacy`, `/accessibility` | Policy page layout (shared by `/terms`, `/security`) |
| `/_not-found` | Error-state layout |

Checks run on each representative route:

- **Automated scan at three widths** (320, 390, 1280) with axe: no serious or critical
  findings; color contrast covered at all three widths.
- **Heading structure**: exactly one `h1` per page, no skipped heading levels, no empty
  headings.
- **Accessible names**: every `img` has an `alt`; inline SVGs are `aria-hidden`,
  presented, or labelled. Charts carry one text label that states their numbers.
- **Scripted keyboard traversal**: the skip link is the first tab
  stop on every route and jumps to `#main-content`; every focusable element reached by
  `Tab` has a visible focus indicator (outline, box shadow, or underline via computed
  styles); focus cycles normally to the end of each page.
- **Mobile menu keyboard operation** at 390px: `Enter` opens the disclosure nav with
  `aria-expanded="true"`, `Escape` closes it and returns focus to the toggle, and the
  Services dropdown expands by keyboard.
- **Search form**: the input has a programmatic label; `Enter` with a query navigates
  to the matched category; an empty submission stays on the page.
- **Reflow at 320px**: no horizontal overflow (WCAG 1.4.10).
- **`prefers-reduced-motion: reduce`** emulation: no content is left hidden
  (GSAP components set final states; CSS media queries in `public/assets/css` neutralize
  CSS animation).

## Results

- 2026-08-30: first full manual release review. One defect found and fixed in the same
  change: the inactive language-toggle button (`EN`/`FIL`) used `opacity: 0.7`, which
  composited `--color-primary` text on white to roughly 3.1:1 and failed contrast at
  desktop width. Replaced with the `--color-text-light` token (about 5.9:1). All checks
  now pass: 20 representative routes, 3 widths each, 646 keyboard stops, mobile menu,
  search form, reflow, reduced motion.
- 2026-12-22: re-run after the round 5 redesign (new header, search dialog, home map,
  row layouts, folded lists). Both commands pass: 66 routes in the axe scan, 20
  representative routes at 3 widths, 734 keyboard stops. The review was automated; no
  person tested it with a screen reader or on a physical phone.
- 2026-12-22: re-run after the round 6 redesign (charts, satellite maps, new colors).
  One defect found and fixed: the home population chart was exposed as an image with no
  name; the headline states the same number, so the chart is now hidden from assistive
  technology. Both commands pass: 66 routes, 20 representative routes at 3 widths, 654
  keyboard stops. Again automated only.
- 2026-12-22: re-run after round 7 (story slides, the 100 people, food picker, light bill
  slider, project time-lapse). The first run found 20px of sideways overflow on /projects
  at 320px; it was fixed. Both commands then pass: 66 routes, 20 representative routes at
  3 widths, 682 keyboard stops. Automated only: no screen reader and no physical phone.
- 2026-12-22: re-run after round 8 (real maps and photos). The first run found the barangay
  locator map exposed as one image while holding links (nested-interactive, 32 routes); its
  name is now plain hidden text and the links stay pointer shortcuts to pages the picker
  also opens. Both commands then pass: 66 routes, 20 representative routes at 3 widths, 708
  keyboard stops. Automated only: no screen reader and no physical phone.
- 2026-12-22: re-run after round 9 (river boat logo, compact menu below 1248px, mayor's
  photo). Both commands pass: 66 routes, 20 representative routes at 3 widths, 709 keyboard
  stops. Automated only: no screen reader and no physical phone.
- 2026-12-23: re-run after round 11 (home slides that follow the page's scroll, moving
  storm map, barangay leaders). Both commands pass: 67 routes, 21
  representative routes at 3 widths, 801 keyboard stops. Automated only: no screen reader and no
  physical phone.

- 2026-12-23: re-run after round 12 (fixes from fourteen reviews, newer axe). The newer axe
  found that the two language buttons were named without the letters they show; they now
  begin with "EN" and "FIL". Both commands then pass. Also new: Escape closes the Services
  menu, the page behind the phone menu cannot be reached, keyboard users can skip the
  slides, service and contact pages switch fully to Filipino and are marked with their
  language, and pictures stay visible in contrast themes. Automated only: no screen reader
  and no physical phone.

- 2026-12-27: re-run after adding data downloads, calendar files and the 2027 budget comparison.
  Both commands pass: 67 routes, 21 representative routes at 3 widths, 908 keyboard stops.
  The comparison table scrolls sideways on narrow screens inside a named region that takes
  keyboard focus, and a missing amount is written as words, not left blank. Each CSV and JSON
  link also names its table for screen readers. Automated only: no screen reader and no
  physical phone.

- 2026-12-31: re-run after round 13 (the redesign). It found the two logo links named without
  their visible words, no focus outline on the home map, and a search page that took focus
  past the skip link. All three are fixed. Both scans now read pages in their finished
  state, because axe read half-faded text as low contrast. Both commands then pass: 23
  representative routes at 3 widths, 1146 keyboard stops. A separate one-off sweep of 39
  routes at ten sizes from 320 to 2560px, with larger text and Filipino, found and led to
  fixes for sideways scrolling, cut names and chart text under 11px. Automated only: no
  screen reader, no physical phone and no residents took part.

### Things that move (round 11, updated in round 13)

- The storm map starts by itself, so it can be stopped at any moment with "Pause" or
  "Show all" (WCAG 2.2.2). It does not start when reduced motion is on, and it waits
  while it is off screen. The names it shows are also in the text beside the map, which
  is announced only when the picture is not running.
- Parts that rise, draw or count up do so once as they come on screen. With reduced
  motion, without scripts and on paper they are simply finished.

### Places and maps

- The home map can be used without dragging, pinching or scrolling: four buttons go to a
  place, two zoom, and the arrow, plus, minus and 0 keys work while it has focus. On a
  touch screen the first tap names a barangay and the second opens it. Every barangay is
  also a link on the Barangays page, and the map's name says so.

- A street map picture names the place in its alternative text and opens directions. It is
  left out of the tab order because the "Get directions" button beside it does the same.
- On the health page, the "What do you need?" buttons say which one is pressed and the
  number of places shown is announced. The address can choose the need
  (`/services/health#dental-care`), so search can open the list already narrowed. Without
  scripts the buttons are hidden and every place is listed.
- On the places page, each name on the map is a link to that place's card, with a 44px hit
  area. Barangay pages link each place to the same card.
- On the projects page, the barangay list above the map has a spoken label and narrows the
  map, the counts and the list. Without scripts it is hidden.
- Pages that are still in English show one Filipino line under the title when Filipino is
  chosen.
- Links that leave the site from the footer carry an arrow and hidden "opens in a new tab"
  text.
- Rows that open are native `<details>`. The automated scan opens every row first, so nothing
  in a closed row goes unchecked.
- Words are 15px or larger, and words inside charts show at 13px or more, from 320px wide.
- The barangay list has a visible label. Choosing one adds a link and never moves the page
  by itself.

## Justified exceptions and limitations

- **No human assistive-technology walkthrough.** The keyboard review is a scripted
  traversal with computed-style focus verification, not a human screen-reader session.
  A sighted or screen-reader user walkthrough remains recommended before any future
  redesign; it is not a regression gate for routine changes.
- **Focus-visibility salience is mechanical.** The script verifies that a focus
  indicator exists (outline, shadow, or underline), not that a human judges it salient
  in every context. The closed token palette keeps indicator styles centralized in
  `public/assets/css`.
- **Dynamic third-party embeds** (Open-Meteo weather data) are reviewed via
  their containers and disclosures; their internal DOM is outside this repository's
  control.
- **Translation completeness is out of scope.** The EN/FIL toggle switches shipped
  copy; the accessibility review does not assess translation quality.
