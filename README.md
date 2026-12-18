# BMC Website

Static marketing website for **BMC - A Monadelphous Business**, a Morwell-based maintenance and construction contractor serving major industry and utilities across Victoria.

It is a fully static Next.js App Router export: no CMS, no backend, no database and no runtime environment. Page copy lives in TypeScript data modules under `src/data/`, imagery and brand assets in `public/`, and every build is uploaded as a folder of files.

## Quick start

Requires Node.js 22.18 or newer (the `node:test` suites run on Node's built-in TypeScript type stripping) and npm.

```bash
npm install                      # also installs the pre-push hook
cp .env.example .env             # optional; see Configuration
npm run dev                      # http://localhost:3000
```

`npm run dev` starts one server per working copy and refuses to start a second one; Next would otherwise take the next free port and share this checkout's `.next` directory, which stops hot reloading from working. Stop the running server first, or pick a port deliberately: `npm run dev -- --port 3001`.

## Stack

- Next.js 16 (App Router) with React 19 and TypeScript
- Tailwind CSS v4, configured CSS-first in `src/app/globals.css`
- Radix UI primitives, lucide-react and react-icons
- Static export (`output: "export"`) with trailing slashes; Next's image optimiser is off because a static export has no server to run it
- One typeface: Instrument Sans via `next/font/google`
- Installable PWA metadata generated from `src/app/manifest.ts`; no service worker and no offline cache

## Pages

| Route | Page |
| --- | --- |
| `/` | Home |
| `/about/` | Company overview |
| `/capabilities/` | Capabilities landing |
| `/capabilities/[slug]/` | Eight published capability pages |
| `/how-we-work/` | Delivery approach and safety process |
| `/projects/` | Selected project work |
| `/community/` | Community and sponsorships |
| `/careers/` | Careers information |
| `/contact/` | Contact details, enquiries and the workshops |
| `/governance/` | Corporate governance and the integrity hotline |
| `/privacy/` | Privacy policy, with the site version and build stamp |

The build also emits `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml` and the IndexNow key file `/dbd99d47460e4abb8e22629ac05f5c48.txt`; an indexable build additionally writes `/llms.txt`, `/llms-full.txt` (every page companion in one file) and a markdown companion for every page (`/about.md`, `/index.md`, …).

The eight capabilities are Fabrication, Civil, Structural, Mechanical & Piping, Electrical & Instrumentation, High Voltage Plant Services, Testing and Commissioning Services, Access Solutions, and Plant & Equipment Servicing. Each is one entry in `src/data/capabilities.ts`: setting `published: true` is the whole edit, and the route, navigation, footer, sitemap, related cards and home grid all follow (ADR 0013). The exact names and short forms are fixed in [`GLOSSARY.md`](GLOSSARY.md).

## Project structure

- `src/app/` - routes, layout, global styles, and the generated metadata routes (`robots.ts`, `sitemap.ts`, `manifest.ts`)
- `src/components/` - shared components; `src/components/ui/` - shadcn primitives
- `src/data/` - page content and the data model: capabilities, claims, contact intents, people, projects, markets, nav, how we work, brand, image manifest
- `src/lib/` - build-time logic: metadata, indexing policy, images, structured data, robots, llms.txt, markdown companions, deploy and route helpers
- `scripts/` - Node scripts behind the npm scripts: dev guard, deploy, image manifest and warming, social card, llms.txt, release helpers
- `public/assets/` - photography, logos and brand assets; `public/icons/` - app icons for the manifest
- `public/_headers` and `public/_redirects` - static-host response rules and the legacy capability-statement redirect
- `docs/` - ADRs and agent conventions; `.docs/` - supplied source material and review notes (large originals in `.data/`, gitignored)
- `tests/` - a short note on the checks; the suites live beside the code in `src/**/*.test.ts`

No route page opens its own `<section>` or types a section's padding. Page bodies compose from `PageSection` (`src/components/page-section.tsx`), `ImageCard`, `HowWeWorkSteps` and `StatStrip` (ADR 0014).

## Content model

All published copy, figures and contact details come from `src/data/`:

- `src/data/capabilities.ts` - the eight capabilities, with services, markets, outcome, gallery and publication flag
- `src/data/claims.ts` - the approved statistics, certifications and workshop facts
- `src/data/site.ts` - company story, values, community content and shared site copy
- `src/data/people.ts` - leadership and team profiles
- `src/data/projects.ts` - project listings and case studies
- `src/data/contact.ts` - contact details and the three contact intents (`start`, `service`, `apply`)
- `src/data/nav.ts` - the one navigation model; the bar, menus and footer are projections of it (ADR 0010)
- `src/data/markets.ts`, `src/data/how-we-work.ts`, `src/data/brand.ts` - the markets band, delivery steps and brand assets

Anything that is published to crawlers is generated from this data, never typed: `robots.txt`, `llms.txt`, the markdown companions and the JSON-LD graph all read `src/data/`, and `src/lib/ai-discoverability.test.ts` fails if a phone number, address, ABN or capability name is written into a generator a second time. The same applies to the sitemap, which derives from the files rather than a hand-kept list.

Before publishing, check `.docs/CONTENT-REVIEW.md`. Several figures and all contact details (phone, both inboxes, ABN, electrical licence) are placeholders pending client approval. The 2013 brand guideline is valid for colours only. Capability wording is checked against the client's 2026 capability statement, transcribed verbatim at `.docs/content/BMC-Capability-Statement-2026.md` and cited as "statement p.12".

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server (one per working copy) |
| `npm run test` | `next typegen`, then `tsc --noEmit`, then the `node:test` suites in `src/**/*.test.ts`; no prior build needed |
| `npm run verify` | The pre-push gate: `test` then `build` |
| `npm run build` | Static export to `out/`, then the llms/markdown post-build step |
| `npm run serve` | Serve `out/` locally; run `npm run build` first |
| `npm run push` | Push the current branch to `origin` through the pre-push hook (refuses if the hook is not installed, and refuses `main`) |
| `npm run uat` | Fast-forward `uat` to `origin/dev` and push it; the push deploys `bmc-uat` |
| `npm run promote` | Fast-forward `main` to `origin/uat` and push it |
| `npm run release` | Check the version and tag are new, then promote; the push deploys production and the workflow tags the commit |
| `npm run deploy` | Manual production retry: release build, indexable, from a clean `main` level |
| `npm run deploy:main` | Pre-launch noindex build to the `bmc-prod` project (superseded by the workflow) |
| `npm run deploy:uat` / `deploy:dev` | Build and publish the UAT / dev preview |
| `npm run deploy:preview` | Build and publish a preview of the current branch |
| `npm run audit:crawl` | Live read-only crawl audit of the launch host (robots, sitemap, IndexNow key, llms.txt, pages, markdown, links, bots); takes an optional base URL |
| `npm run indexnow` | Compare the local export with the live site (or `--from <file>`), or `--all` to seed every current page; add `--dry-run` to print the URLs without posting |
| `npm run images:manifest` | Regenerate `src/data/image-manifest.ts` after changing anything under `public/assets` |
| `npm run images:warm` | Pre-render the image ladder on a deployed host |
| `npm run social-image` | Regenerate the 1200x630 share card from `public/assets/` |
| `npm run hooks:install` | Point git at `.githooks` (also run by `npm install`) |

`npm install` runs the `prepare` script, which sets `core.hooksPath` to `.githooks`. From then on every `git push` runs `npm run verify` and is blocked if it fails.

## Configuration

Configuration is read from `.env` and the shell **when the site is built**, on the machine or CI runner doing the build. The static export bakes the values in; nothing is read at runtime, and environment variables set on the Cloudflare Pages project have no effect.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical public URL for metadata, sitemap, robots and structured data. Unset: absolute URLs and indexing are suppressed. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Optional. `false` makes a deliberately non-indexable build (robots disallow, empty sitemap, noindex meta). Any value other than `true` or `false` fails the build. |
| `NEXT_PUBLIC_DOWNLOADS_BASE_URL` | Optional. Base URL for public documents in the R2 bucket. Defaults to `https://downloads.sentdata.pro`. |
| `NEXT_PUBLIC_IMAGE_BASE_URL` | Optional. Host serving Cloudflare-transformed images. Unset (default) composes same-origin `/cdn-cgi/image/` URLs for the preview hosts; release builds use `https://images.sentdata.pro`. |
| `NEXT_PUBLIC_IMAGE_TRANSFORMS` | Optional. `off` renders the committed files with no `srcset`; `.env.development` sets it because `next dev` has no transform endpoint. |
| `BMC_RELEASE` | Set to `true` by `npm run deploy`. Fails the build before output if the site URL is missing or indexing is `false`. |

Indexing is a build-time decision: a build with a site URL is indexable unless the flag says `false`. `deploy:dev`, `deploy:uat`, `deploy:main` and `deploy:preview` force `NEXT_PUBLIC_ALLOW_INDEXING=false`; `public/_headers` also sends `X-Robots-Tag: noindex` on preview hosts. `bmc-prod.pages.dev` and its deployment hosts additionally sit behind a Cloudflare Access application until launch. Only an indexable build writes `llms.txt` and the markdown companions.

## Branches and releases

| Branch | Role | Deploy |
| --- | --- | --- |
| `main` | Production. Moves only by fast-forward from `uat` | The push deploys `bmc-prod` (indexable release, tagged `v<version>`); `npm run deploy` retries |
| `uat` | Client acceptance. Moves only by fast-forward from `dev` | `npm run uat` → `bmc-uat.sentdata.pro` (noindex) |
| `dev` | Integration and internal review | Push → `bmc-dev.sentdata.pro` (noindex) |
| `feature/<n>-slug`, `fix/<n>-slug` | One ticket each, cut from `dev` | Optional `npm run deploy:preview` |

1. `git checkout -b feature/12-hero-copy origin/dev`, do the work, then `npm run push`.
2. Open a Gitea PR into `dev`, titled with the ticket (`Hero copy (#12)`). After review it is squash-merged, so each ticket lands as one commit.
3. A push to `dev` publishes `bmc-dev.sentdata.pro`.
4. When the change is ready for client acceptance, run `npm run uat`. The client signs off on that build.
5. Once signed off, run `npm run promote` (or `npm run release`). The push runs the deploy workflow, which publishes the indexable release and then creates the annotated `v<version>` tag on the commit it shipped. The workflow refuses to move an existing tag; the fix for a bad release is a new version.

`uat` and `promote` are fast-forward only, so UAT is always a commit `dev` already had and `main` is always the commit the client signed off. Hotfixes take the same path through `dev` and `uat`. The reasoning is in [ADR 0001](docs/adr/0001-branch-model.md). The version number lives in `package.json` alone and is printed, with the short commit, on the privacy page.

## Deployment

The export is published to **Cloudflare Pages** with wrangler. Deploys run from a workstation or from Gitea Actions (`.gitea/workflows/deploy.yml`), which installs, tests, builds and publishes on every push to `dev`, `uat` or `main`.

| Project | Branch | Host | Notes |
| --- | --- | --- | --- |
| `bmc-dev` | `dev` | `bmc-dev.sentdata.pro` | Internal preview. Noindex. |
| `bmc-uat` | `uat` | `bmc-uat.sentdata.pro` | Client acceptance. Noindex. |
| `bmc-prod` | `main` | `bmc.monadel.com.au` | The live launch project (17 Dec 2026). `bmc-prod.pages.dev` stays behind Cloudflare Access; the launch host is public. |

`scripts/deploy-config.mjs` is the one place deploy targets are named: the hosts, the image host, the Cloudflare account and the mode-to-branch map. `scripts/deploy.mjs`, the workflow, `src/lib/images.ts` and the tests all read it (ADR 0012).

In Gitea Actions the `CLOUDFLARE_API_TOKEN` repository secret must carry Pages:Edit, and the runner must be registered on the Gitea host. The workflow pushes the release tag with its built-in `GITEA_TOKEN`, which needs `contents: write`; a repository switched to restricted token permissions clamps that silently, so check the setting if a tag push fails with 403. On a workstation, `wrangler login` is enough and no token is needed.

The runner host has 4 vCPU and 6 GiB, so it runs **one job at a time**: `runner.capacity: 1`, `runner.fetch_timeout: 30s` and `runner.shutdown_timeout: 10m` in `/opt/gitea-runner/config.yaml`. Pushes queue in the runner's FIFO task queue and are not controlled with Gitea's `concurrency`, which cancels a run that is only waiting for a runner and can leave a run stuck in `cancelling`. A run whose branch tip has already moved exits after checkout without building or publishing. If a run does jam, `POST /api/v1/repos/cjdata/bmc/actions/runs/{id}/force-cancel` closes it; then re-dispatch the branch rather than re-running the old commit. The reasoning is in [ADR 0016](docs/adr/0016-the-runner-runs-one-job-at-a-time.md).

The capability statement ships inside the static export at `/downloads/BMC-Capability-Statement-2026.pdf` (`public/downloads/`). The reduced copy is 10.8 MiB, inside Pages' 25 MiB per-file limit; `src/lib/downloads.test.ts` fails the build if a replacement file is missing or over that limit. The R2 `bmc-downloads` bucket and `downloads.sentdata.pro` are no longer used by the site.

### IndexNow

The Bing-generated IndexNow key is hosted at `https://bmc.monadel.com.au/dbd99d47460e4abb8e22629ac05f5c48.txt` (`public/dbd99d47460e4abb8e22629ac05f5c48.txt`). It is a public ownership token, not a secret. To rotate it, replace the constant in `src/lib/indexnow.ts` and the file under `public/`; `src/lib/indexnow.test.ts` fails if the file name and contents disagree.

A production deploy notifies `https://api.indexnow.org/indexnow` (which shares the submission with Bing and other participating engines; Google does not take part) only about pages whose published copy changed. Before `wrangler pages deploy` it snapshots the live sitemap and each page's markdown companion, and after publishing it compares their hashes with the new export's: added and changed pages are submitted by their URLs, and removed routes by their old URLs so engines recrawl the redirect or 404. The companions come from `src/data/`, so build hashes, layout churn and version bumps do not submit anything. Only `production` deploys take part; dev, UAT, previews and pre-launch `main` never submit. Capture and submission failures are reported as warnings and never fail a deploy, and the script refuses any host but the launch origin. See [ADR 0017](docs/adr/0017-indexnow-notifies-production-content-changes.md).

After the key file is live, `npm run indexnow -- --all --dry-run` lists the current sitemap URLs and `npm run indexnow -- --all` submits them once as the launch seed. Do not run `--all` on every release; ordinary releases submit only changed pages.

## Backup

The repository is mirrored to **`ausrhino/bmcproject`** on GitHub by `.gitea/workflows/backup.yml`, which runs on every push and once a day. It copies every branch and tag with a mirror clone and `git push --prune --force`, so the copy is exact rather than an archive: a branch deleted in Gitea disappears there too, and a rewritten branch propagates.

The mirror is one-way and never read back. Issues, pull requests, the wiki and releases stay in Gitea alone, and `.data/` is untracked, so the raw supplied assets are not backed up by it either. Actions are disabled on the GitHub repository, so `.gitea/workflows/deploy.yml` travels as an inert file and nothing can build or deploy from the copy. Never commit to the GitHub repository: the next run overwrites it.

The token is the repository secret `BACKUP_TOKEN_GITHUB`, a fine-grained GitHub token scoped to that one repository with Contents read and write, plus Workflows read and write in case a `.github/workflows/` file is ever added. It expires; an expired token stops the backup without any other symptom, so note the date when it is replaced. The reasoning is in [ADR 0015](docs/adr/0015-github-is-a-backup-mirror.md).

## Images

Photographs are committed once, at up to 1920px on the longest edge. The browser is handed a small ladder and Cloudflare renders, caches and format-negotiates the rendition it picks. The ladder stops at 1280: past that too the edge falls back to a WebP larger than the source, so the source file is the widest `srcset` entry.

- `src/data/image-manifest.ts` is generated from `public/assets` and holds every source's intrinsic size. Adding, replacing or removing an asset means running `npm run images:manifest` in the same commit; the test suite fails if the manifest drifts from the files or a referenced image has no entry.
- `src/components/photo.tsx` is the only place a photo is rendered. It builds `srcset`/`sizes` from `src/lib/images.ts`, sets `width`/`height` from the manifest so nothing shifts while loading, and takes `priority` for the LCP image. A test fails if a raw `<img>` appears anywhere else.
- The transform URL asks for `fit=scale-down`, `quality=75`, `format=auto` and `onerror=redirect`, so a failed transform falls back to the original rather than a broken image.

Because `/cdn-cgi/image/` exists on a zone rather than a page, a locally served export has no photographs unless it is built with `NEXT_PUBLIC_IMAGE_TRANSFORMS=off`. Release builds point the image host at `images.sentdata.pro`, a custom domain on `bmc-prod` inside our own zone, because the launch domain's DNS sits with Monadelphous where the endpoint does not exist.

Each unique transform URL is rendered on its first request and takes about a second, so a cold gallery can briefly show blank tiles. `scripts/deploy.mjs` runs `npm run images:warm` against the host it just deployed; the warm requests carry Firefox's image `Accept` header so the format visitors receive is the one cached. A warm failure is reported but never fails a deploy, because the site is already live and a cold transform falls back to the committed file.

## Accessibility and design rules

The target is WCAG 2.2 AA: measure contrast and keyboard behaviour against it before shipping any interactive state.

- Semantic tokens only. Components use `bg-background`, `text-foreground`, `bg-primary`, `text-link`, `border-border` and so on; raw hex values live only in `src/app/globals.css`.
- Teal on white, white on deep teal, green on interaction, with three button tiers (primary, secondary, tertiary) routed through `ActionLink` (ADRs 0002-0007).
- One arrow (`→`), sentence-case copy, no numbering or ornament. Sections and cards open on their heading.
- Every interactive element uses `transition-all duration-300 ease-in-out`.

The full rules and their reasoning are in [`CLAUDE.md`](CLAUDE.md) and [`docs/adr/`](docs/adr/).

## Reference material

- [`CLAUDE.md`](CLAUDE.md) - repo conventions, hard rules and delivery process
- [`GLOSSARY.md`](GLOSSARY.md) - the vocabulary the site publishes, and where each term's data lives
- [`docs/adr/`](docs/adr/) - the architecture decisions, from the branch model to the page section module
- [`.docs/`](.docs/README.md) - supplied source material, the 2026 capability statement and `CONTENT-REVIEW.md`
- [The capability statement](/downloads/BMC-Capability-Statement-2026.pdf) - the client-facing PDF, shipped with the site
