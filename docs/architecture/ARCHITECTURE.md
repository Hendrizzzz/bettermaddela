# BetterMaddela current architecture

## Status

This document describes the application that exists now, not a planned platform.
BetterMaddela is a live static civic-information site. The upstream interface
and route compositions are intentionally preserved, while inherited municipal facts,
branding, links, integrations, caches, and unsupported assets are removed or replaced
with reviewed Maddela data and honest unavailable states.

## Active application

The repository contains one active web application:

- Next.js 16 App Router with React and TypeScript;
- application routes, static export route handlers under `src/app/data/` (curated CSV/JSON datasets and `/data/index.json`) and `/calendar/` (static calendar files), and the root layout under `src/app`;
- shared interface code under `src/components`;
- reviewed, repository-managed civic JSON under `src/data/civic`; and
- build-time validation under `scripts`.

Bun installs dependencies and runs repository scripts. `next.config.mjs` configures
Next.js with `output: 'export'`; a production build writes the static site to `out`,
including plain static files under `out/data/` and `out/calendar/`.
There is no service worker, runtime civic-data API, or required application server
after export.

## Trust boundaries

### Research and publication

External pages, documents, scraped material, AI output, and researcher submissions are
untrusted evidence inputs. They do not become application data automatically. A human
reviewer must verify each candidate record against
`docs/data/DATA_CONTRACT.md` before moving it into a production content file.

Production civic content is repository-controlled, bundled into the static build, and
publicly readable. Secrets, private correspondence, unnecessary personal data, and
unreviewed research do not belong in `src/data`. Only accepted records from the public
source registry may enter that directory.

### Build and browser

Repository source, the lockfile, and build configuration are inputs to the build
boundary. Only a successful verified build output should reach hosting. The generated
`out` directory contains public files and must never be treated as a private storage
boundary.

The browser executes the exported application. Fonts (Public Sans
and Source Serif 4) and the icons in use are served from this site. The
homepage requests a public model forecast from Open-Meteo. These are third-party
network boundaries and receive ordinary request metadata. Maps are satellite images and
SVG outlines served from this site. No third-party script is loaded into BetterMaddela's own document,
and the site uses no analytics or advertising.

Browser local storage contains the selected `en` or `fil` interface language, the
barangay and larger-text choices when a visitor makes them, and a short-lived
Open-Meteo response cache. The current forecast cache is reused for up to
30 minutes, with a six-hour degraded fallback when the provider is unavailable. It
contains forecast values, the technical forecast point, and a fetch time—not user
submissions or resident records. Linked source documents and the external providers
above remain separate trust boundaries.

### Deployment

This repository produces a host-agnostic static export. The GitHub repository is
connected to Vercel project `bettermaddela`; `main` deploys to
`https://bettermaddela.vercel.app`, while other branches and pull requests receive
preview deployments. A successful deployment alone does not establish that civic
content is accurate or that release checks passed; the accessibility release record
lives in `docs/ACCESSIBILITY.md` and the publication gates in `docs/data/DATA_CONTRACT.md`.

Vercel's Next.js framework defaults, the existing `package.json` build script, and
`next.config.mjs` build the site; no application environment variable is required.
`vercel.json` only adds response headers: a content security policy, privacy and safety
headers, and cache times for fonts and pictures. A new outside address, such as another
weather provider, must be added to that policy or browsers will block it. The policy
allows inline scripts because a static Next.js export writes its page data that way.
Files under `/assets/images` keep their names when they change, so a browser may show
the old one for a day.

`browserslist` in `package.json` sets the oldest browsers the scripts are built for.
Without it, Next.js writes code that stops every script on iOS 15 and on Chrome older
than 94. Deployment credentials remain outside the repository.
Server-side platform behavior must be verified against the actual deployment rather
than inferred from a local build.

## Explicit non-goals

The current architecture has no supported:

- backend application server or API;
- database or private data store;
- authentication, authorization, or secure administration;
- payments, bookings, applications, complaints, or other government transactions; or
- collection of resident records or other sensitive submissions.

Introducing any of these boundaries requires an explicit product decision, security
and privacy review, and an update to the canonical project documentation before
implementation.
