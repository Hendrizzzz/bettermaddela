# BetterMaddela design rules

The one place that says how the site looks: fonts, sizes, weights, colours, spacing and
shared parts. `docs/product/UX_PRINCIPLES.md` says how pages behave and why.

**How it is kept.** The values live once in `:root` of `public/assets/css/system.css`.
`bun run check:design` reads the tables below and fails when a value here and in the CSS
differ, when a style uses a value that is not listed, or when a listed value is unused.
To change the look, change the table and the CSS together. Do not add a value because one
page wants it: use the nearest step.

## Fonts

| Token | Font | Used for |
| --- | --- | --- |
| `--font-display` | Public Sans | Page titles, section titles and panel titles only (`h1` to `h4`) |
| `--font-main` | Public Sans | Everything else: text, buttons, menus, labels, tables and **every number** |

A heading that only labels a row or a small list uses Public Sans at weight 600. Numbers
that sit in columns or change use `tabular-nums`. Both fonts are served from this site.

## Text sizes

Ten steps and nothing between them. Sizes are in `rem`, so they grow with the reader's
own browser setting and with the "Larger text" button (120%).

| Token | Value | Pixels | Used for |
| --- | --- | --- | --- |
| `--text-small` | `0.9375rem` | 15 | The smallest text: captions, dates, keys, labels, footers, supporting lines |
| `--text-body` | `1rem` | 16 | Reading text, buttons, menus, table cells |
| `--text-lead` | `1.125rem` | 18 | The line under a page title, names of rows and tasks |
| `--text-title` | `1.25rem` | 20 | A small title inside a panel, the site name |
| `--text-large` | `1.5rem` | 24 | A title of a column or side part |
| `--text-figure` | `1.75rem` | 28 | A number in a row of figures |
| `--text-big` | `2.25rem` | 36 | The one number a panel is about |
| `--text-panel` | `clamp(1.375rem, 1.2rem + 0.75vw, 1.75rem)` | 22 to 28 | A panel title, "Where to next" |
| `--text-h2` | `clamp(1.625rem, 1.35rem + 1.1vw, 2.125rem)` | 26 to 34 | A section title |
| `--text-h1` | `clamp(2.125rem, 1.5rem + 2.6vw, 3.25rem)` | 34 to 52 | The page title, one to a page, and the 911 number |

Words drawn inside a chart scale with it. They show at 13px or more on every screen.

## Weights

| Weight | Used for |
| --- | --- |
| `400` | Text |
| `500` | The main menu, the site name, a set of filter buttons, lists of people's names |
| `600` | Labels, links that stand alone, buttons, row titles |
| `700` | Serif titles and important numbers |

## Line height and letter spacing

| Line height | Used for |
| --- | --- |
| `1` | A number on its own line, icons |
| `1.1` | Page title |
| `1.2` | Titles |
| `1.35` | Names, labels and captions that may wrap |
| `1.5` | Small text |
| `1.6` | Reading text |

Letter spacing is `-0.01em` on titles and large numbers and `0` everywhere else. No
capital-letter labels. A line of reading text is at most 60 characters wide.

## Colours

Text and surfaces:

| Token | Value | Used for |
| --- | --- | --- |
| `--color-text` | `#12201c` | Text |
| `--color-text-soft` | `#33443f` | Secondary text |
| `--color-text-light` | `#5d6d68` | Supporting lines, dates, captions. The lightest text allowed |
| `--color-white` | `#ffffff` | Page and panels |
| `--color-wash` | `#f5f7f6` | A row under the pointer |
| `--color-track` | `#edf1f0` | The empty part of a bar, a quiet note |
| `--color-line` | `#dbe2e0` | Hairlines and panel borders |
| `--color-line-strong` | `#c6d0cd` | Borders of fields and white buttons |

Brand and accent:

| Token | Value | Used for |
| --- | --- | --- |
| `--color-brand-900` | `#0f241f` | Top bar, footer, titles |
| `--color-brand-800` | `#163a32` | A green button under the pointer |
| `--color-primary` | `#1f4d43` | Buttons, links, the main colour of a chart |
| `--color-brand-600` | `#2a6a5d` | A second green beside the main one |
| `--color-brand-light` | `#9cc7bb` | Green text and marks on dark surfaces |
| `--color-brand-pale` | `#dfeae6` | A highlighted choice |
| `--color-rust` | `#a8480f` | The one accent: roles, the thing to notice, the second group in a chart |
| `--color-rust-dark` | `#8a3a0b` | Rust for small text |
| `--color-peach` | `#f0b38c` | Rust on dark surfaces and on satellite pictures |
| `--color-danger` | `#b42318` | Emergency numbers only |

Charts and maps:

| Token | Value | Used for |
| --- | --- | --- |
| `--shade-1` | `#dfeae6` | Shaded maps and stacked bars, least |
| `--shade-2` | `#b3cfc6` | |
| `--shade-3` | `#7fae9f` | |
| `--shade-4` | `#4a8574` | |
| `--shade-5` | `#1f4d43` | Shaded maps and stacked bars, most |
| `--chart-quiet` | `#b9c6c2` | Bars beside the one that matters |
| `--work-road` | `#d99a1e` | Roads |
| `--work-building` | `#3f6f8f` | Buildings |
| `--work-water` | `#36a3c9` | Water and drainage |
| `--work-bridge` | `#b5483a` | Bridges |
| `--land-built` | `#8a7f74` | Built-up land |
| `--land-crop` | `#d9b46a` | Cropland |
| `--land-trees` | `#2f6b47` | Trees |
| `--land-water` | `#3d8fb8` | River and water |
| `--land-grass` | `#a7c47a` | Grass and bare soil |
| `--map-sea` | `#020619` | The sea in the NASA picture, home map only |

Shades and see-through layers are white or `rgba(12, 32, 28, …)`. A kind keeps its colour
on every page, and colour is never the only sign: there is always a word, a number or a
shape beside it.

## Shape, space and movement

| Token | Value | Used for |
| --- | --- | --- |
| `--radius-sm` | `4px` | Bars, map labels, small controls |
| `--radius` | `6px` | Buttons and fields |
| `--radius-lg` | `10px` | Panels and pictures |
| `--max-width` | `1200px` | Width of a page |
| `--gutter` | `24px` | Space at the sides and between panels |
| `--section` | `clamp(48px, 6vw, 72px)` | Space above and below a section |
| `--shadow` | `0 1px 2px rgba(12, 32, 28, 0.06), 0 8px 24px rgba(12, 32, 28, 0.06)` | Things that float: menus, map tips |
| `--focus-ring` | `3px solid var(--color-primary)` | The outline for keyboard users |
| `--motion-fast` | `160ms` | Hover and press |
| `--ease-out-soft` | `cubic-bezier(0.23, 1, 0.32, 1)` | Things that move into place |

Gaps, margins and padding are 2px or a multiple of 4px. Under a
section title: 32px.

## Page pattern

The home page leads with a photo of Maddela and the search, then services as tasks, the
barangay finder and its map. Public money comes next: one plain sentence, then finished
public works as photos with their cost. News, officials and hotlines close it. It has no charts, no icon tiles and no row of figures.

Every other page is built in this order, and nothing else goes at page level:

1. Page header: breadcrumbs, title, and the answer in one to three plain sentences. No
   row of figures. A real photo of the place beside it, where there is one.
2. Two to four sections with a line between them, what people came for first. Each has one
   title, at most one line, and **one** picture, chart, map, list or pair of parts.
3. The main comparisons stay in view; this is a record people check, not a
   directory. Anything more goes in rows that open
   (`Folds`), one line each.
4. "Where to next": three links.
5. "Sources and notes" (`SourceNotes`), closed. Downloads, methods and dates go here. A
   fact that is overdue for a check says so beside the fact instead.

## Shared parts

| Part | Rule |
| --- | --- |
| Green button | One to a section: the main thing to do. 46px high |
| White button | The other choices. 46px high, or 40px inside a panel |
| Text link | Green, weight 600, with an arrow. The arrow points up and right when it leaves the site. Underlined only inside a sentence |
| Panel | No box. A part with its own title starts under a 2px dark line. Only a person, a place on a list, a hotline or a warning has a thin border |
| Warning | White box, 1px line, a rust circle icon, and what to do next |
| Icon | One colour, no tile behind it, beside a word that says the same |
| Photo | Real, credited on or under the picture, and never wider than its own pixels (`page-photo`) |
| Phone bar | Home, Services, Barangays, Contact, at the bottom of a phone screen. The full menu and search stay at the top. Hidden when the screen is lower than 480px |
| Press | Whatever is tapped turns grey, or darker, at once |
| Tap target | 44px high or more when it stands alone |
