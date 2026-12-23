# Weekly data check

Every Monday morning a GitHub job looks at the sources behind our records and keeps
one issue up to date: "Facts on the site that need a look". It never changes a record,
opens a pull request, or publishes anything. `docs/data/DATA_CONTRACT.md` still decides
what may be published, and only a reviewer sets the acceptance fields.

## What to do with the issue

- Each line says what changed and what to do. A new line also sends one comment.
- Tick a line to stop hearing about it. It leaves by itself once the record is right.
- For new PSA food prices, run
  `bun run freshness --only=food --write=src/data/civic/records.json`. It fills in the
  numbers and leaves the review fields to you.
- Open "What was checked" now and then. "Not checked" or "could not tell" means the site
  refused, was down, or asks robots to stay away. That never becomes a line. Run
  `bun run freshness` on your own computer, or open the site by hand on the review date.

## Turn it back on

GitHub pauses the schedule after 60 days without activity in the repository: open
Actions, choose "Data freshness", press "Enable workflow", then "Run workflow".

## Check by hand each quarter

- DILG SubayBAYAN asks robots to stay away. Open the Maddela list and every work our
  records do not show as completed.
- BLGF, the DPWH contract portal, and psa.gov.ph refuse automatic visits.
- News has no free feed we can rely on. Search for Maddela yourself.

## Keep it small

Checks live in `scripts/freshness/watch.mjs`. When a site changes and a check no longer
fits, the issue says so after three weeks: repair the check or delete it. Follow
robots.txt, never work around a refusal, and add no secret or paid service. Tests run
offline with `bun run test:freshness`.
