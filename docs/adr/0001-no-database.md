# ADR 0001: Lifts are files, not database rows

**Status:** Accepted, Dec 27, 2026, by the owner (approved with the PRD).

**Context.** The site is read-only for everyone but the owner, holds a few hundred entries, may sit unused for weeks and should cost nothing. The owner prefers to add lifts by asking Claude.

| Option | Monthly cost | Main drawback |
| --- | --- | --- |
| **Files in GitHub + Vercel** | $0 | Adding a lift republishes the site, so it is not instant |
| Supabase + Vercel | $0 | Free projects can [pause after a quiet week](https://supabase.com/kb/faqs/platform/free-project-pausing) |
| Cloudflare Workers + D1 | $0 within [free limits](https://developers.cloudflare.com/workers/platform/pricing/) | A new account, and a database the site doesn't need |

**Decision.** One JSON file per lift in `src/data/lifts/`. Vercel builds a static site (plain files with no server) on every push to main. [Vercel's free plan](https://vercel.com/docs/plans/hobby) includes 100 GB of traffic and 1,000,000 requests a month (checked Dec 27, 2026).

The repository is public. On Vercel's free plan, a private repository only publishes changes [written by the account owner](https://vercel.com/docs/deployments/troubleshoot-project-collaboration), and here Claude writes them.

**Consequences.** Anyone can read the code, but only the owner can change it. Nothing can pause, be hacked into or need backing up separately. Every change has a history and can be undone. Adding lifts from the website would need a small server function that saves a file to GitHub behind a sign-in.
