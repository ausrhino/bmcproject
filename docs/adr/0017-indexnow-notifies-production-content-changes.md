# 0017 - IndexNow submits only content changes from production

- Status: accepted
- Date: 2026-12-18
- Tickets: #272

## Context

BMC publishes a new static export through `.gitea/workflows/deploy.yml` on each
promotion. Search engines find the pages through the sitemap, and after launch
Bing and Google were both given verification files. Bing also generated an
IndexNow key so production releases can notify search engines when a page is
added, changed or removed.

IndexNow's own guidance is to submit only changed URLs: every submitted URL
counts against crawl quota, and submitting the whole sitemap on each deploy
would be noise. The site is a static export with no runtime or database, and
its markdown companions (`/about.md`, `/index.md`, ...) are already generated
from `src/data/` for every sitemap route. The build also changes things no
visitor asked to change - Next chunk hashes, the build stamp on the privacy
page, a version bump - so fingerprinting raw HTML would submit pages after
every deploy.

## Decision

1. **Fingerprint the markdown companions.** A production deploy records the
   hash of the live sitemap's URLs and each page's `.md` companion before
   publishing, then compares them with the new export's companions after
   build. Added and changed pages are submitted by their URL, removed routes
   by their old URL so engines recrawl the redirect or 404. The live site is
   the only baseline; no state file is committed or kept in CI. If the live
   baseline cannot be read, the deploy skips submission instead of guessing.
2. **Production only, launch host only.** `scripts/deploy.mjs` runs the
   capture and submit steps only for `production` mode, which the workflow
   invokes only on `main`. The script independently refuses any site URL whose
   origin differs from the launch host, filters submitted URLs to that origin,
   deduplicates them and batches at the protocol limit of 10,000. Dev, UAT,
   previews and pre-launch `main` never submit.
3. **Never fail a live deploy.** Both steps are best-effort after publishing,
   like the image warm. A capture failure skips the submission; a failed POST
   is logged and the deploy still succeeds. The sitemap remains the full
   inventory, and a 429 is retried once after its `Retry-After` delay.
4. **Key file in `public/`.** `public/dbd99d47460e4abb8e22629ac05f5c48.txt`
   holds the exact key at the site root on every host; the key is a public
   ownership token, not a secret. The constants and pure payload/diff helpers
   live in `src/lib/indexnow.ts`; a test fails if the file name and contents
   disagree, and another fails if a sitemap route loses its markdown companion.
5. **The shared global endpoint.** One POST to
   `https://api.indexnow.org/indexnow` reaches Bing and the other participating
   engines. Google does not use IndexNow, so the sitemap and Search Console
   remain Google's path. The `--all` flag exists only for a deliberate
   one-time launch seed; ordinary releases use the change diff.

## Consequences

- A release that changes no page content submits nothing, and a release that
  edits one page submits only that page.
- A page whose visible HTML changes without its markdown companion changing
  is not announced; that matches the site's content rule that published copy
  lives in `src/data/`, and the sitemap test keeps every route covered.
- No new secret or environment variable is needed. The crawl audit checks that
  the launch host serves the key as `text/plain` with the expected body.
- Rotating the key is a two-file edit (`src/lib/indexnow.ts` and `public/`),
  protected by the key-file test.
