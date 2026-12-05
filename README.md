# BMC Website

Static marketing website for **BMC - A Monadelphous Business**, a Morwell-based maintenance and construction contractor serving major industry and utilities across Victoria.

The site is built as a fully static Next.js App Router application with content driven from TypeScript data files and branded assets stored in `public/`.

## Overview

This project currently delivers BMC's:

- core capabilities across structural/mechanical/piping, civil, electrical/instrumentation, and plant and equipment servicing
- company story, operating model, people, and community involvement
- projects, careers, and contact information
- downloadable capability statement
- installable web-app support for mobile and desktop browsers
- SEO metadata, sitemap, robots rules, and structured data for production deploys

The site is intended to be deployed as a static export, with no CMS and no runtime backend.

## Tech Stack

- Next.js 15 with the App Router
- React 19
- TypeScript
- Tailwind CSS 4
- lucide-react icons
- Radix UI primitives
- Static export via `output: "export"`
- Installable PWA metadata via `manifest.ts`

## Current Implementation

The current build includes:

- a complete static marketing site across homepage, about, how-we-work, people, projects, community, careers, and contact pages
- four capability detail pages generated from structured data in `src/data/capabilities.ts`
- reusable page sections and shared UI primitives for headers, heroes, CTAs, stats, testimonials, cards, and navigation
- content-driven data modules for site copy, people, projects, and capabilities
- structured brand assets including logos, customer marks, value icons, service photography, project imagery, and a downloadable PDF capability statement
- PWA installability support through `src/app/manifest.ts`, `public/icons/`, and Apple web-app metadata in `src/app/layout.tsx`
- metadata routes for `robots.txt`, `sitemap.xml`, favicon assets, and manifest generation
- conditional indexing and canonical URL support controlled by environment variables
- static hosting headers via `public/_headers`

## Project Structure

- `src/app/` - route pages, layout, and global styles
- `src/components/` - shared UI and layout components
- `src/components/ui/` - reusable design-system primitives
- `src/data/` - site content, capabilities, people, projects, and shared copy
- `src/lib/` - metadata, URL, and utility helpers
- `public/assets/` - images, logos, icons, and brand assets
- `public/icons/` - installable app icons for the web manifest
- `public/_headers` - static-host response header rules
- `public/_redirects` - keeps the pre-R2 capability statement URL working
- `tests/` - notes on the verification the repo runs; the suites themselves live beside the code in `src/`
- `docs/` - local project documentation index

## Pages

The application currently includes these routes:

- `/` - homepage
- `/about/` - company overview
- `/capabilities/[slug]/` - capability detail pages
- `/careers/` - careers information
- `/community/` - community and sponsorships
- `/contact/` - contact details, leadership team and enquiry path
- `/governance/` - corporate governance and integrity hotline reporting
- `/how-we-work/` - delivery approach and safety process
- `/projects/` - selected project work

It also generates:

- `/manifest.webmanifest`
- `/robots.txt`
- `/sitemap.xml`

## Content Model

Most of the site content is stored in `src/data/` and imported into the pages:

- `src/data/claims.ts` - the single source of approved figures, certifications and workshop facts
- `src/data/site.ts` - global site copy, navigation, values, markets, and community content
- `src/data/capabilities.ts` - capability page content and gallery assets
- `src/data/people.ts` - team and leadership profiles
- `src/data/projects.ts` - project listings and case-study content

This keeps page components relatively thin and makes content updates easier to manage.

## Environment Configuration

Configuration is read from `.env` and the shell **when the site is built**, on the machine running the build. The static export bakes the values in; nothing is read at runtime, and Cloudflare Pages env vars never reach it.

- `NEXT_PUBLIC_SITE_URL` - canonical public site URL used for metadata, sitemap, robots, and structured data. With it set, a build is indexable by default.
- `NEXT_PUBLIC_ALLOW_INDEXING` - optional. Set to `false` to make a build deliberately non-indexable; any value other than `true` or `false` fails the build.
- `NEXT_PUBLIC_DOWNLOADS_BASE_URL` - optional. Base URL for public documents served from the R2 downloads bucket. Defaults to `https://downloads.sentdata.pro`, so a build works without it.
- `NEXT_PUBLIC_IMAGE_BASE_URL` - optional. Host that serves Cloudflare-transformed images. Unset (the default) composes same-origin `/cdn-cgi/image/` URLs, which suits the preview host; release builds point at `https://images.sentdata.pro`. See [Images](#images).
- `NEXT_PUBLIC_IMAGE_TRANSFORMS` - optional. `off` renders the committed files with no `srcset`. `.env.development` sets it, because `next dev` has no transform endpoint.

If `NEXT_PUBLIC_SITE_URL` is not set, absolute metadata URLs and indexing are suppressed. See [Indexing](#indexing) for the release rules.

## Local Development

### Prerequisites

- Node.js 22.18 or newer (`engines` in `package.json`): the `node:test` suites run on Node's built-in TypeScript type stripping
- npm

### Install

```bash
npm install
```

### Run the dev server

```bash
npm run dev
```

The site will run locally with Next.js development tooling, at
<http://localhost:3000>.

`npm run dev` starts one server per working copy and refuses to start a second
one. Next would otherwise take the next free port and share this checkout's
`.next` directory between two servers, which stops hot reloading from working
(the newest server cannot finish a compile). If a server is already running,
stop it first, or pick a port deliberately:
`npm run dev -- --port 3001`.

### Build the static site

```bash
npm run build
```

This produces a static export in `out/`.

### Serve the exported site

```bash
npm run serve
```

This serves the contents of `out/` locally for a production-style preview.

The export points its images at `/cdn-cgi/image/...`, which only exists on the
Cloudflare zone, so a locally served export has no photographs. Build it with
transforms off when you need to look at the real files:

```bash
NEXT_PUBLIC_IMAGE_TRANSFORMS=off npm run build && npm run serve
```

### Validate and push

```bash
npm run verify
```

This is the gate: `npm run test` (generates Next's route/env types with `next typegen`, runs `tsc --noEmit`, then the `node:test` suites) followed by `npm run build`. It works on a clean clone with no `.next/` or `out/` present.

`npm install` installs the repo-managed `pre-push` hook automatically (it sets `core.hooksPath` to `.githooks`; `npm run hooks:install` does the same by hand). With the hook active, every `git push` runs `npm run verify` and is blocked if it fails.

```bash
npm run push
```

This pushes the current branch to `origin`. It does not run the checks itself and never passes `--no-verify`: the pre-push hook runs them. If the hook is not installed, the script refuses to push and tells you to run `npm run hooks:install`. It also refuses to push `main`, which only moves by promotion (below).

### Branches

| Branch | Role | Deploy |
| --- | --- | --- |
| `main` | Production. Moves only by fast-forward from `uat` | The main push deploys through Gitea Actions (indexable release, tagged); `npm run deploy` retries |
| `uat` | Client acceptance. Moves only by fast-forward from `dev` | `npm run deploy:uat` → `bmc-uat.sentdata.pro` (noindex) |
| `dev` | Integration and internal review | `npm run deploy:dev` → `bmc-dev.sentdata.pro` (noindex) |
| `feature/<n>-slug`, `fix/<n>-slug` | One ticket each, cut from `dev` | optional `npm run deploy:preview` |

1. `git checkout -b feature/12-hero-copy origin/dev`, do the work, then `npm run push`.
2. Open a Gitea PR into `dev`, titled with the ticket (`Hero copy (#12)`). After review it is **squash-merged**, so the ticket lands as one commit.
3. A push to `dev` runs the deploy workflow, which publishes `bmc-dev.sentdata.pro`.
4. When the change is ready for client acceptance, promote it to UAT:

```bash
npm run uat   # fast-forward uat to origin/dev and push it
```

The push deploys `bmc-uat.sentdata.pro`. The client signs off on that build.

5. Once the client signs off, release the tested commit:

```bash
npm run promote   # fast-forward main to origin/uat and push it
```

The push runs the deploy workflow, which publishes the indexable release to `bmc-prod` and then creates the `v<version>` tag on the commit it shipped. `npm run release` does the version and tag preflight and the promotion in one step.

`npm run deploy` is the manual retry: it builds and publishes production from a clean `main` level with `origin/main`, and does not create a tag.

A push to `dev`, `uat` or `main` runs the deploy workflow. `dev` and `uat` publish their preview builds, and `main` publishes production. Feature branches do not deploy unless the workflow is run by hand.

`uat` and `promote` are fast-forward only, so UAT is always a commit `dev` already had and `main` is always the commit the client signed off. Hotfixes take the same path through `dev` and `uat`. The reasoning is in [ADR 0001](docs/adr/0001-branch-model.md).

A plain `git push` targets `origin`, which is Gitea. Pushing `dev`, `uat` or `main` triggers the deploy workflow; see [Deployment](#deployment).

## Scripts

- `npm run dev` - start the Next.js development server
- `npm run test` - generate Next types (`next typegen`), run the TypeScript no-emit check, then the `node:test` suites; no prior build needed
- `npm run verify` - the pre-push gate: `test` then `build`
- `npm run build` - create the static export
- `npm run serve` - serve the built static export from `out/`; run `npm run build` first
- `npm run push` - push the current branch to `origin` through the pre-push hook (refuses if the hook is not installed, and refuses `main`)
- `npm run uat` - fast-forward `uat` to `origin/dev` and push it; the push deploys `bmc-uat`
- `npm run promote` - fast-forward `main` to `origin/uat` and push it
- `npm run release` - check the version and tag are new, then promote `main` to `origin/uat`; the push deploys production and the workflow tags the commit (see [Version and build stamp](#version-and-build-stamp))
- `npm run deploy` - manual retry: release build and production publish (indexable; refuses a noindex build)
- `npm run deploy:main` - build and publish the `main` branch to the `bmc-prod` project as a noindex pre-launch build (superseded by the workflow for releases)
- `npm run deploy:uat` - build and publish the `uat` branch to `bmc-uat` at `bmc-uat.sentdata.pro`
- `npm run deploy:dev` - build and publish the `dev` branch to `bmc-dev` at `bmc-dev.sentdata.pro`
- `npm run deploy:preview` - build and publish a preview for the current branch
- `npm run social-image` - regenerate the 1200x630 social share card from `public/assets/`
- `npm run images:manifest` - regenerate `src/data/image-manifest.ts` after adding, replacing or re-encoding anything under `public/assets`; commit the result alongside the asset
- `npm run hooks:install` - point git at the repo-managed hook directory (also run automatically by `npm install`)

## Build Notes

- The project is configured with `output: "export"` in `next.config.ts`
- Next's own image optimiser is off (`images.unoptimized`) because a static export has no server to run it. Photos are resized at the Cloudflare edge instead; see [Images](#images)
- Routes use trailing slashes
- Pages should rely on assets in `public/` and content in `src/data/`
- The manifest and metadata routes are generated statically during build
- No service worker or offline cache is included; the PWA work is installability-only
- `package.json` sets `"type": "module"` so the `node:test` suites load as ES modules without a type-detection warning; see [Testing](#testing)

## Content Review

Some values in the content files are placeholders or approval-dependent claims. Before publishing, review the notes in `.docs/CONTENT-REVIEW.md` and the comments in `src/data/site.ts`.

Common review items include:

- phone number
- email address
- ABN
- electrical licence number
- selected performance stats and attribution-sensitive testimonials

## Brand and UI Notes

The repo follows a fixed visual system:

- use semantic Tailwind tokens rather than hardcoded colours in components
- keep raw hex colours in `src/app/globals.css` only
- use Archivo for headings, Instrument Sans for body copy, and IBM Plex Mono for labels/stats
- preserve the existing motion pattern and transition timing used throughout the site

## Testing

Pure logic modules have `node:test` suites next to them (`src/**/*.test.ts`), run by Node's built-in type stripping with no extra dependencies. Current verification is:

`package.json` declares `"type": "module"` because of those suites. Without it Node treats every `.ts` test as ambiguous, parses it twice looking for CommonJS, and warns once per file. Do not remove it to "restore" CommonJS: every script here is already `.mjs`, and the field only tells Node what it would otherwise have to guess.

- `npm run verify`, which runs `npm run test` (TypeScript no-emit check, then the `node:test` suites) and `npm run build` (static production build and export)
- a browser check of the affected pages, and a preview deploy when a change needs showing to someone

`tests/README.md` describes the same checks.

## Deployment

The site is a static export published to **Cloudflare Pages**. The review environments are listed below; production is not live yet:

| Project | Branch | Custom domain | Notes |
| --- | --- | --- | --- |
| `bmc-dev` | `dev` | `bmc-dev.sentdata.pro` | The internal client preview. Noindex. |
| `bmc-uat` | `uat` | `bmc-uat.sentdata.pro` | The client acceptance build. Noindex. Its custom domain is live, so its photos resize on the same zone rather than through the image host. |
| `bmc-prod` | `main` | `bmc.monadel.com.au` and `www` (DNS pending) | The launch project. The first noindex deployment is live on `bmc-prod.pages.dev`, behind a Cloudflare Access login wall until launch, and `images.sentdata.pro` has moved here. |

`bmc-prod.pages.dev` is the production project's own host. `bmc.pages.dev` already belongs to another project, and a Pages subdomain cannot be renamed after creation, so production is a separate project from the old `bmc` one, which was deleted on 29 November 2026. `bmc-uat` and `bmc-dev` keep their own hosts. Deploys are pushed by wrangler, from a workstation or from Gitea Actions.

### Gitea Actions

`.gitea/workflows/deploy.yml` is the Git integration. A push to `dev`, `uat` or `main` installs, tests, builds and deploys through `scripts/deploy.mjs`. `main` publishes the indexable release to `bmc-prod` and then tags the commit `v<version>`. Feature branches do not deploy unless the workflow is run by hand. The runner must be registered on the Gitea host, and the `CLOUDFLARE_API_TOKEN` repository secret must carry Pages:Edit. The workflow pushes the tag with its built-in `GITEA_TOKEN`, which needs `contents: write`; a repository switched to restricted token permissions clamps that silently, so check the setting if a tag push fails with 403.

### Credentials

A deploy authenticates to Cloudflare in one of two ways:

- **On a workstation**, `wrangler login` is enough. The stored session already carries the account, so with neither variable set `scripts/deploy.mjs` notes the fallback and lets wrangler publish. When a token is set without an account, the deploy uses the account named in `scripts/deploy-config.mjs`.
- **In Gitea Actions there is no login**, so the token is required and a missing one fails before the build runs. The account ID comes from `scripts/deploy-config.mjs`, not from a workflow variable:

  - `CLOUDFLARE_API_TOKEN` - a Cloudflare API token carrying the Pages:Edit permission

Setting a token without an account is fine on either path; setting an account that is not `bf9b89ccc40e8c076e8056916c3339e7` (the one `scripts/deploy-config.mjs` names) fails, because a valid token pointed at the wrong account still reports a healthy-looking deployment. Both values are trimmed before use, so a secret pasted with a trailing newline no longer produces an unparsable `Authorization` header and a misleading `6003/6111` from Cloudflare.

`scripts/deploy-config.mjs` is the one place the deploy targets are named: the launch, dev and UAT hosts, the image host, the Cloudflare account and the mode-to-branch map. `scripts/deploy.mjs`, the workflow and `src/lib/images.ts` read it, and the tests import it rather than matching a copy in another file.

`CLOUDFLARE_PAGES_PROJECT` overrides the main project name (`bmc-prod`), `CLOUDFLARE_PAGES_UAT_PROJECT` overrides the UAT project (`bmc-uat`), `CLOUDFLARE_PAGES_DEV_PROJECT` overrides the preview project (`bmc-dev`), and `CLOUDFLARE_PAGES_PRODUCTION_BRANCH` overrides `main`.

### Branches

```bash
npm run deploy:dev     # dev build, noindex, bmc-dev.sentdata.pro
npm run deploy:uat     # uat build, noindex, bmc-uat.sentdata.pro
npm run deploy:main    # main build, noindex, the bmc-prod project (pre-launch only)
npm run deploy         # release build (indexable), the manual production retry
```

`deploy:dev`, `deploy:uat` and `deploy:main` set their own canonical URL and force `NEXT_PUBLIC_ALLOW_INDEXING=false`, so none can be indexed by accident. `npm run deploy` keeps the release guard: it refuses a noindex build and refuses anything but a clean `main` level with `origin/main`. The production and `main` modes take the launch domain from `scripts/deploy-config.mjs` (`BMC_LAUNCH_SITE_URL` overrides it), not from whatever `NEXT_PUBLIC_SITE_URL` the shell happens to carry. `deploy:main` predates the release workflow: it publishes a noindex build to the same project, so it is for the pre-launch state only.

### Preview

```bash
npm run deploy:preview            # current branch
npm run deploy:preview fix/12-hero # explicit branch
```

wrangler prints the deployment URL when it finishes. Preview hosts are noindexed by `public/_headers`, so a preview is safe to share with a client.

### Documents

Public documents are served from R2, not from the Pages export: the combined capability statement is 26.4 MiB, over Pages' 25 MiB per-file limit. The bucket is `bmc-downloads` and its custom domain is `downloads.sentdata.pro`; the site builds the link from `NEXT_PUBLIC_DOWNLOADS_BASE_URL`. `public/_redirects` 301s the old `/downloads/BMC-Capability-Statement-2026.pdf` path to the R2 object so existing links keep working.

### Images

Photographs are committed once, at up to 1920px on the longest edge. The browser is handed a small ladder and Cloudflare renders, caches and format-negotiates the rendition it picks; the committed file is the last rung. Nothing generates a variant set into `public/`.

The ladder stops at 1280 because of what the edge actually does. Measured on `bmc-dev.sentdata.pro`: transforms up to 1280 come back as AVIF at 24–208 KB, but past 1280 Cloudflare decides the AVIF encode is too slow and silently serves WebP instead, and that WebP runs 460–816 KB — larger than the source it was made from. Above 1280 the honest answer is the source file, so the source is the widest `srcset` entry.

- `src/data/image-manifest.ts` is generated from `public/assets` by `npm run images:manifest` and holds every source's intrinsic size. `imageAsset(path)` reads it, so a photograph cannot be described two ways; `npm test` fails if the manifest drifts from the files or if a referenced image has no entry. Adding, replacing or removing a file under `public/assets` is therefore only half the change: regenerate the manifest in the same commit, or the pre-push gate will stop the push and every deploy after it will fail before it builds.
- `src/components/photo.tsx` is the only place a photo is rendered. It composes `srcset`/`sizes` from the candidates in `src/lib/images.ts`, sets `width`/`height` from the manifest (so nothing shifts while loading), and takes `priority` for the LCP image. A test fails the suite if a raw `<img>` appears anywhere else.
- `src/lib/images.ts` builds the transform URL: `width`, `fit=scale-down`, `quality=75`, `format=auto` and `onerror=redirect`, the last so a failed transform falls back to the original rather than a broken image.

The transform endpoint lives on a zone, not on a page. Release builds therefore point `NEXT_PUBLIC_IMAGE_BASE_URL` at `https://images.sentdata.pro`, a custom domain on the `bmc-prod` Pages project inside our own zone: the launch page is served from `bmc.monadel.com.au`, whose DNS sits in Monadelphous' Netregistry estate, where `/cdn-cgi/image/` does not exist. The dev preview leaves the variable unset and uses relative URLs, which work on `bmc-dev.sentdata.pro` because that host is in the same zone.

One-time setup on the Sentinel Data Solutions account (`bf9b89...`):

1. Zone `sentdata.pro` > Images > Transformations: on. URL-based transforms are available on every plan; the free allowance is 5,000 unique transformations a month, and 84 photographs across three widths is roughly 250. `format` and `quality` do not count towards uniqueness.
2. Pages project `bmc-prod` > Custom domains: add `images.sentdata.pro`, with the proxied in-zone CNAME `images` → `bmc-prod.pages.dev`. The domain is active: the host serves the export and its transforms, and `public/_headers` keeps its HTML out of the index.
3. `public/_headers` marks that host `noindex`: it serves the same export, and only its `/assets/` are meant to be used.

A photo replaced at the same path can stay stale at the edge for up to the source's `Cache-Control` (one day on `/assets/*`). Purging the original URL purges its transformed copies; `/cdn-cgi/` URLs cannot be purged directly.

#### Warming the edge

Each unique `/cdn-cgi/image/` URL is rendered on its first request, and that render takes about a second — measured at 941–1021 ms on `bmc-dev.sentdata.pro`. A cold project gallery asks for a dozen at once, so a visitor can meet a blank tile until they refresh or the render finishes. Firefox never retries an image it gave up on, which is why the failure looks permanent in that browser.

The warm step closes that gap. `scripts/warm-images.mjs` requests every rung of every photograph in the manifest, plus the committed sources, with six requests in flight:

```
npm run images:warm -- --base https://bmc-dev.sentdata.pro
```

`scripts/deploy.mjs` runs it automatically after the wrangler publish, against the host just deployed (`warmBase` in `DEPLOY_MODES`). It runs after the publish on purpose: warming before it would cache renditions for the previous export. A warm failure is reported but never fails the deploy, because the site is already live and a cold transform falls back to the committed file. `preview` mode skips it, since wrangler prints the deployment host rather than returning it.

Requests carry Firefox's image `Accept` header. Cloudflare negotiates the format from it and caches the result, so an `Accept: */*` warm would store the JPEG rendition nobody requests while leaving the AVIF that visitors do receive still cold.

Warming only reaches the Cloudflare PoPs the script talks to. A visitor routed to an unwarmed region can still meet a cold render, which is what the retry in `Photo` (#193) is for.

The warm step prints its URL count and then nothing until the final summary, so on a healthy run it looks idle for several seconds. A run that stalls there has not usually hit an unreachable image: the request timeout is 30s, so a dead host reports as failed URLs rather than a silent wait. A warm that never returns, and the job with it, has more often lost the runner than met a bad image.

### Indexing

Indexing is decided at **build time**. The build runs on the workstation or in Gitea Actions and uploads `out/` with wrangler, so the env of that build is baked into the export. Environment variables set on the Cloudflare Pages project have no effect on this site.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and robots. Set: the build is indexable unless the flag below says `false`. Unset: no absolute URLs, and the build is noindex. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Optional. Unset or `true`: indexable. `false`: robots `Disallow: /`, an empty sitemap and noindex meta, chosen on purpose for a preview or pre-release build. Any other value fails the build. |
| `BMC_RELEASE` | Set to `true` by `npm run deploy`. The build fails before writing output if `NEXT_PUBLIC_SITE_URL` is missing or `NEXT_PUBLIC_ALLOW_INDEXING` is `false`. |

A release must therefore have `NEXT_PUBLIC_SITE_URL` set to the launch domain, and must not set `NEXT_PUBLIC_ALLOW_INDEXING=false`.

`deploy:main`, `deploy:dev` and `deploy:preview` all build with `NEXT_PUBLIC_ALLOW_INDEXING=false`, and `public/_headers` adds `X-Robots-Tag: noindex` on preview hosts as well, so neither environment is indexed before launch.

`bmc-prod.pages.dev` and its deployment hosts also sit behind a Cloudflare Access application (`bmc-prod - Cloudflare Pages`), so the pre-launch production build cannot be read by anyone who guesses the URL. `noindex` hides a site from search engines; the access wall hides it from people. The application covers `bmc-prod.pages.dev` and `*.bmc-prod.pages.dev` with 24-hour sessions, allowing `code@cjdata.pro` and `@monadel.com.au` addresses by one-time PIN. It is scoped to those hosts only: `bmc-uat`, `bmc-dev` and `images.sentdata.pro` are unaffected.

The launch hosts are different. `bmc.monadel.com.au` and `www.bmc.monadel.com.au` are attached to `bmc-prod` before DNS exists, so the certificate issues as soon as Monadelphous adds the records (#123), and both hosts are added to the same Access application until launch. That is deliberate: while the gate is up, the exact release build can be inspected on the real host, and it is not publicly readable. Lifting the gate on the launch hosts is a launch step (#113), not a code change. From that moment the launch host is the only host that serves a crawlable build; `bmc-prod.pages.dev` stays live behind Access until the project URL is turned off at launch, and `bmc-uat`, `bmc-dev` and `images.sentdata.pro` are never crawlable. The team domain is `bmc-prod-pages.cloudflareaccess.com`.

The sitemap is derived: every static `page.tsx` under `src/app/` is listed (route groups and `_private` folders are handled). Dynamic pages are expanded through the map in `src/app/sitemap.ts` (`/capabilities/[slug]/` from `src/data/capabilities`); a dynamic page with no entry there fails the build rather than going missing. A new static page reaches the sitemap without editing a list. It carries no `lastModified`: the only date a static export can stamp is the build's clock, which would report all nineteen pages changed on every deploy, so an honest absence beats a misleading value.

### AI discoverability

The launch build is meant to be read by agents as well as people. Three things make it so, all generated from the data model, none hand-maintained.

**`robots.txt`** (`src/lib/robots.ts`) is one switch with two faces. An indexable build allows everything and adds a named group for each AI crawler — OpenAI's, Anthropic's, Perplexity's, Google's and Apple's search and training tokens, Meta, Amazon, Microsoft, Common Crawl, DuckDuckGo, Mistral and You.com — so a vendor that later defaults to "ask" still sees an unambiguous allow. A noindex build disallows `*` and every one of those agents by name, because a named group replaces the wildcard group under RFC 9309, and a wildcard alone cannot contain an agent with its own default. Retired tokens (`Claude-Web`, `anthropic-ai`) are deliberately absent.

**`llms.txt`** (`src/lib/llms.ts`) follows the llmstxt.org v2.1 proposal: the site name, a summary, the contact facts, a `Base URL:` line, then the published capability pages, every service line, the sectors, the flat pages, the capability statement and the contact page. Every link in its file lists points at a markdown companion, which is what the proposal asks a file list to contain. It is written into `out/` by `scripts/generate-llms-txt.mjs` after the build — `npm run build` runs it as `postbuild`, and `scripts/deploy.mjs` runs it directly because it calls `next build` itself. A noindex build writes no file. This is not a search-engine lever: Google says outright that Search ignores `llms.txt`. It helps agents that fetch the site directly.

**Markdown companions** (`src/lib/markdown.ts`) are the same proposal's other half. Every page gets a clean text version at its own path with `.md` appended — `/about/` becomes `/about.md`, the home page becomes `/index.md` — so an agent can read the content without parsing HTML, navigation and inline scripts. The pages advertise theirs with `<link rel="alternate" type="text/markdown">`, emitted by `buildPageMetadata` on the same condition as the canonical. The files carry the capability's intro, every service line, its markets and outcome, and a footer with the phone, both inboxes, the address and the ABN, then a link back to the HTML page. They are written by the same post-build step as `llms.txt` and, like it, exist only on an indexable build.

**Structured data** (`src/lib/structured-data.ts`) is one `@graph` per page: Organization, WebSite and a ProfessionalService that carries the office address, phone, both inboxes, ABN, legal name, certifications, workshops, the sectors served and `sameAs`. A capability page adds its own Service with the service lines as an `OfferCatalog`. Every value is read from `src/data/`, so the markup cannot drift from the page, and a noindex build emits none of it.

`src/lib/ai-discoverability.test.ts` is the guard: it fails if any of the three drifts from the published data, if a noindex build would still serve a map, or if a contact fact is retyped into a generator.

Before launch: build with `BMC_RELEASE=true` and check `out/robots.txt`, `out/llms.txt`, `out/about.md` and the JSON-LD on a capability page. After launch (#113): `robots.txt` allows the agents on the launch host, `llms.txt` and the `.md` files resolve there, and `www` redirects to the bare host. Search Console's generative-AI opt-in is set on the launch host at the same time.

### Response headers

`public/_headers` is copied into the export and applied by Pages: revalidation for HTML, immutable caching for fingerprinted assets, security headers, and `X-Robots-Tag: noindex` on preview hosts. `llms.txt` is noindexed on the two review hosts as a second signal, independent of the file's absence.

### Version and build stamp

`package.json` holds the one version number. `next.config.ts` reads it, along with the short commit and whether the tree was dirty, and inlines the three values as `NEXT_PUBLIC_BUILD_VERSION`, `NEXT_PUBLIC_BUILD_COMMIT` and `NEXT_PUBLIC_BUILD_DIRTY`. The privacy page renders them under its last-updated line:

```
Site version 0.8.3 · 680d801
```

The stamp is baked at build time, so it names the commit that deployment was built from. `-dirty` is appended when the tree had uncommitted changes, and the revision is dropped entirely when git is unavailable, rather than printing a guess. The deploy workflow records `BMC_BUILD_DIRTY` from `git status --porcelain` immediately after checkout, because `npm test` later lets `next typegen` rewrite `tsconfig.json` and the build must not stamp itself dirty for the toolchain's own edit; the explicit verdict wins over the config's auto-detection, which stays the default for local builds. It is labelled "Site version" because the number tracks the site, not a revision of the policy text.

Releases are tagged `v<version>`. A push to `main` deploys, then the workflow creates the annotated tag on the commit that shipped and pushes it. It fails before deploying if the tag already exists, because a tag is never moved — the fix for a bad release is a new version, not a rewritten tag. `npm run release` runs the same version and tag check locally and promotes; `npm run deploy` does not create a tag.

## Reference Material

- `CLAUDE.md` - repo conventions and content rules
- `.docs/` - source documentation and review notes
- `https://downloads.sentdata.pro/BMC-Combined-Capability-Statement-2026.pdf` - downloadable capability statement, served from R2
