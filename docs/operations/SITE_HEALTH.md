# Checks on the site and its packages

Two things keep the site working. The gate stops a broken change before it is merged. The
site watch looks at the live site every day. Facts and their sources have their own weekly
check: `docs/operations/DATA_FRESHNESS.md`.

## The gate

`bun run verify` runs on every pull request, and `main` accepts nothing without it. After
the build it reads and uses the finished site:

- `bun run test:output` finds dead links inside the site, missing files, pages and pictures
  that are too heavy, and photos that still say where they were taken. It also checks that
  every indexable page has a real Maddela title and description, a matching canonical link,
  and an `og:image` file of 400 KB or less; that `sitemap.xml` matches the exact set of
  indexable pages; that `robots.txt` names the sitemap and allows `*` and
  `BetterLGUDirectoryBot`; and that the declared SVG icon is 1.2 MB or less with no scripts
  or external links. The limits are at the top of `scripts/check-output.mjs`. Raise one
  only on purpose.
- `bun run test:behavior` visits the site in Chrome the way a person does: it searches,
  taps the maps, prints a page, changes the language, opens a source, and comes back on
  January 1 and long after the facts were last checked.
- `bun run test:accessibility` scans every page. See `docs/ACCESSIBILITY.md`.

The stories look for roles, addresses and numbers. When a story fails after a change of
design, first ask if a visitor can still do that thing. Change the story only if they can.

### iPhone browser (information only)

Every browser on an iPhone is WebKit, and Chrome does not find its bugs. A second job runs
the same stories there. A red result is worth a look and never stops a merge. To run it on
your computer:

```text
bunx playwright-core install webkit
BROWSER=webkit bun run test:behavior    # or BROWSER=firefox, after installing it
```

## The site watch

Every morning, and after each deployment, a GitHub job opens the live site and checks that
the pages answer, their scripts and styles load, the safety headers from `vercel.json`
arrive, the independence notice is there, and the newest commit is live. It probes the home
page with the `BetterLGUDirectoryBot` user agent, fetches the advertised `og:image` URL
with its query string to verify it returns an image of 400 KB or less, checks that
`robots.txt` lists `sitemap.xml` and allows `*` and `BetterLGUDirectoryBot`, verifies that
a missing address returns 404 with BetterMaddela's own not-found page, and checks that
`/budget/` includes the national budget section. It also asks `bun audit` for high and
critical security holes. It reads and writes issues, nothing else.

It keeps at most two issues, "The live site has a problem" and "Packages with a serious
security hole". Each one says what is wrong, comments only on something new, and closes
itself. If you close one by hand, it stays closed until something changes. Run
`bun run site-watch` to see the same list on your own computer.

- **A page does not answer, or an old version is live.** Open the project in Vercel and
  look at the last deployment. Promote the one before it if the new one is broken.
- **A header is missing.** Compare `vercel.json` with what the site sends.
- **Directory or link-preview check fails.** Check that `robots.txt` lists `sitemap.xml`
  and allows `*` and `BetterLGUDirectoryBot`, that the advertised `og:image` is an image
  of 400 KB or less, and that Vercel firewall rules are not blocking
  `BetterLGUDirectoryBot`.
- **"The page does not name its commit"** in the job's log. In Vercel, open Settings,
  Environment Variables, and turn on the system variables. Then deploy again.
- **A package has a hole.** Merge the open Dependabot pull request, or run
  `bun update <name>`. If only a package inside another one is affected, add the fixed
  version to `overrides` in `package.json`. This site is plain files, so a hole in server
  code usually cannot be reached, but update it anyway.

## Package updates

Dependabot opens at most two pull requests a month for packages and one for GitHub
Actions. A person merges them after the gate passes. It skips big version steps, which are
planned work. It cannot warn about security holes in a Bun project, so the site watch does.

## Turn it back on

GitHub pauses the schedule after 60 days without activity in the repository. Open Actions,
choose "Site watch", press "Enable workflow", then "Run workflow". Do the same for "Data
freshness".

## Reports from visitors

There is a form for a wrong fact and a form to have personal details removed. Anyone can
read an issue. If someone pastes a phone number or an address, edit it out, delete that
version from the edit history, and only then answer.
