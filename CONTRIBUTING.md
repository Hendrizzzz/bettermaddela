# Contributing to BetterMaddela

BetterMaddela is an independent BetterLGU civic-information project. It is not owned, operated, or endorsed by the Municipality of Maddela. Contributions should make verified public information easier to find without presenting the site as an official government service.

## Before you start

- Search existing issues and pull requests before opening a duplicate.
- Keep each change focused. Discuss broad redesigns, new data sources, or architecture changes in an issue first.
- Do not include local agent configuration, credentials, transcripts, research dumps, or machine-specific paths.
- Report security issues privately according to [SECURITY.md](SECURITY.md).

## Local setup

Install [Bun](https://bun.sh/) and Git, then run:

```bash
git clone https://github.com/Hendrizzzz/bettermaddela.git
cd bettermaddela
bun install --frozen-lockfile
bun run dev
```

## Branches, commits, and pull requests

Create a short-lived branch from the current target branch. Name branches
`type/topic` in kebab-case, matching the commit type — for example
`feat/barangay-directory`, `fix/service-source`, `docs/data-contract`,
`chore/dependency-bump`.

Write commit messages in [Conventional Commits](https://www.conventionalcommits.org)
style: `type: lowercase imperative summary`, about 72 characters or fewer, with an
optional scope when it helps (`feat(search): highlight verified matches`). Use `feat`,
`fix`, `docs`, `refactor`, `perf`, `test`, `build`, `ci`, or `chore`. Commits merged
before 2026-08-30 predate this convention; do not rewrite merged history to retrofit
it. Never force-push shared branches.

Title the pull request with the same conventional style. A pull request should:

- explain its scope and user impact;
- identify every civic-data addition, removal, or change;
- include screenshots for visible interface changes;
- report the checks actually run and their results;
- call out accessibility, privacy, security, licensing, and migration risks; and
- avoid unrelated formatting, generated-file, or dependency changes.

Only repository maintainers or reviewers authorized by the code owners may approve and merge changes. Approval is not guaranteed, and a maintainer may request that a large contribution be split.

## Civic data and content

See [Missing data and how you can help](docs/data/MISSING_DATA.md) for the current list
of missing local documents, withheld records, and public datasets ready for research.

Do not guess or infer officials, barangay officers, hotlines, contacts, fees, requirements, processing times, coordinates, ordinances, project status, or other changing facts.

For each factual change, provide enough evidence for a reviewer to verify it:

- source publisher and document or page title;
- direct source URL or repository evidence file;
- retrieval date and the fact's effective or “as of” date when known;
- the exact claim supported and its verification status; and
- conflicts, uncertainty, or expiry/freshness concerns.

Prefer authoritative public sources. Search snippets, social posts, AI output, and scraped aggregations are discovery aids, not sufficient publication evidence by themselves. Emergency information and other high-risk changing facts require direct confirmation. If evidence is incomplete or conflicting, leave the content unavailable and document the gap instead of publishing a best guess.

Do not submit private personal information. Public officeholder information must still be relevant, sourced, and limited to the civic purpose. Images, logos, maps, and documents require documented reuse permission or a compatible license; include attribution where required.

### People and corrections

A person named on the site may ask for a correction or removal.

- Private details, such as a personal phone number, an address, or a photo, come down first and are checked after.
- Facts about a public office, such as who won an election, stay up while they are checked against the source. Correct or remove them if they are wrong.

Keep private details out of issues, commits, and pull requests.

### Equal treatment and elections

- Officials who hold the same office get the same treatment: the same facts, the same order rule, and the same kind of photo when a usable one exists.
- From the first day of filing of candidacy until election day, add no new pictures of officials or candidates and no praise or criticism of them. Corrections, removals, sourced election results, and voter dates may still be published.
- This applies to national, local, and barangay elections.

## Engineering expectations

- Preserve the independent-project disclaimer and BetterAurora attribution.
- Do not expose a client-side route as a secure editor or add an unofficial transaction flow.
- Use semantic HTML, keyboard-accessible interactions, meaningful labels, sufficient contrast, and useful alternative text.
- Keep third-party code and services to the minimum needed for the feature.
- Update documentation when behavior or contributor expectations change.

Run the relevant checks available in the repository before requesting review:

```bash
bun install --frozen-lockfile
bun run verify
```

`bun run verify` includes the inherited-content audit, civic-data validation, static
build, checks of links, page weight and behavior, and automated accessibility checks. The
behavior checks need Chrome. See `docs/operations/SITE_HEALTH.md`. Never report a check as passing unless it
ran successfully on your current tree.

By contributing, you agree that your work may be distributed under the repository's license and that you have the right to submit it.

## If this project stops

An old copy that looks current can mislead people. If nobody can maintain the site:

1. Say on every page that the site is closed, and give the date of the last check.
2. Do not delete the hosting project or free its address. A stranger could take an address that residents trust.
3. Offer it for adoption in the BetterLGU directory and in an issue here. Hand over the hosting, not only the code.
