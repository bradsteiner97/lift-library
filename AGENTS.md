# AGENTS.md

Context for any AI coding agent working on this repository.

## The owner
The owner directs, reviews and tests; agents write the code. Explain changes in plain language and define a term the first time it appears.

## What this is
A public, read-only reference library of gym lifts. Read `docs/PRD.md` first, then `docs/adr/`.

## Decisions already made (do not reopen without a new ADR)
- ADR 0001: no database. Each lift is a JSON file in `src/data/lifts/`; the site is static (plain files, no server) and is meant for Vercel's free plan.
- ADR 0002: drawings are made by code from two poses. No image files, photos or AI-generated pictures.
- Cards show the motion path (start faded, finish solid, an arrow along the path). The owner chose this over side-by-side drawings.
- Look: light pages, navy as the main colour and one bold red accent (chosen by the owner from mockups). The colours live in `src/figure/style.ts`; `src/styles/site.css` holds the layout. Show mockups before changing the look.
- Reference only: no logging, workouts, favorites or accounts.
- Only the owner adds or edits lifts, by asking Claude. A web form is a possible later step.
- Installable from the browser (Add to Home Screen), not an App Store app.
- This repository is public, because Vercel's free plan only publishes a private repository's changes when the account owner wrote them. The site's name, Brad Lifts, is the owner's choice. Keep all other personal details about the owner out of every file and commit message.
- Budget: $0 a month. Ask the owner before adding anything that costs money.

## Adding or changing a lift
Follow `docs/adding-a-lift.md`. Always look at the drawing before you commit: passing tests do not mean that it looks right.

## Stack
Astro 7 (static output), TypeScript, Vitest. No UI framework. `src/figure/` runs both at build time and in the browser, so keep it free of Node-only code.

## Rules
- Plain, short instructions. No jargon, no medical claims.
- No secrets are needed. Never commit any.
- `npm run check`, `npm test` and `npm run build` must pass before a push to main, which is what publishes the site.
- If you rename a lift, its web address changes. Avoid it.

## Keeping the record
After each work session, update `CHANGELOG.md` and `docs/roadmap.md`. Add a step to `docs/build-journal.md` for a meaningful milestone. Adding a single lift needs only a changelog line. A new architectural decision gets a file in `docs/adr/`.
