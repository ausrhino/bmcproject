# BMC Website

Static marketing website for **BMC - A Monadelphous Business**, a Morwell-based maintenance and construction contractor serving major industry and utilities across Victoria.

The site is built as a fully static Next.js App Router application with content driven from TypeScript data files and branded assets stored in `public/`.

## Overview

This project currently delivers BMC's:

- core capabilities across structural/mechanical/piping, civil, electrical/instrumentation, and fleet servicing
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
- `public/assets/` - images, logos, icons, and downloadable files
- `public/icons/` - installable app icons for the web manifest
- `public/_headers` - static-host response header rules
- `public/downloads/` - public documents such as the capability statement
- `tests/` - notes on the verification the repo runs; the suites themselves live beside the code in `src/`
- `docs/` - local project documentation index

## Pages

The application currently includes these routes:

- `/` - homepage
- `/about/` - company overview
- `/capabilities/[slug]/` - capability detail pages
- `/careers/` - careers information
- `/community/` - community and sponsorships
- `/contact/` - contact details and enquiry path
- `/governance/` - corporate governance and integrity hotline reporting
- `/how-we-work/` - delivery approach and safety process
- `/people/` - leadership and team profile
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

The site will run locally with Next.js development tooling.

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
| `main` | Production. Moves only by fast-forward from `staging` | `npm run deploy` |
| `staging` | Integration and client review | `npm run deploy:preview` → `staging.bmc-dfc.pages.dev` |
| `feature/<n>-slug`, `fix/<n>-slug` | One ticket each, cut from `staging` | optional `npm run deploy:preview` |

1. `git checkout -b feature/12-hero-copy origin/staging`, do the work, then `npm run push`.
2. Open a Gitea PR into `staging`, titled with the ticket (`Hero copy (#12)`). After review it is **squash-merged**, so the ticket lands as one commit.
3. Publish `staging` as the client preview: `git checkout staging && git pull && npm run deploy:preview`.
4. Once the client signs off, release:

```bash
npm run promote   # fast-forward main to origin/staging and push it
npm run deploy    # production build from main
```

`promote` is fast-forward only, so `main` is always a commit that `staging` already had. Hotfixes take the same path through `staging`. The reasoning is in [ADR 0001](docs/adr/0001-branch-model.md).

A plain `git push` targets `origin`, which is Gitea. Pushing never triggers a deploy — see [Deployment](#deployment).

## Scripts

- `npm run dev` - start the Next.js development server
- `npm run test` - generate Next types (`next typegen`), run the TypeScript no-emit check, then the `node:test` suites; no prior build needed
- `npm run verify` - the pre-push gate: `test` then `build`
- `npm run build` - create the static export
- `npm run start` - start the Next.js production server
- `npm run serve` - serve the exported static site from `out/`
- `npm run push` - push the current branch to `origin` through the pre-push hook (refuses if the hook is not installed, and refuses `main`)
- `npm run promote` - fast-forward `main` to `origin/staging` and push it
- `npm run deploy` - build and publish to production on Cloudflare Pages
- `npm run deploy:preview` - build and publish a preview for the current branch
- `npm run social-image` - regenerate the 1200x630 social share card from `public/assets/`
- `npm run hooks:install` - point git at the repo-managed hook directory (also run automatically by `npm install`)

## Build Notes

- The project is configured with `output: "export"` in `next.config.ts`
- Image optimization is disabled because the site is exported statically
- Routes use trailing slashes
- Pages should rely on assets in `public/` and content in `src/data/`
- The manifest and metadata routes are generated statically during build
- No service worker or offline cache is included; the PWA work is installability-only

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

- `npm run verify`, which runs `npm run test` (TypeScript no-emit check, then the `node:test` suites) and `npm run build` (static production build and export)
- a browser check of the affected pages, and a preview deploy when a change needs showing to someone

`tests/README.md` describes the same checks.

## Deployment

The site is a static export published to **Cloudflare Pages**, project `bmc`. Production is served from `bmc-dfc.pages.dev`, and `bmc-dev.sentdata.pro` is attached as the preview domain, serving the `staging` branch alias (`staging.bmc-dfc.pages.dev`).

Deploys are pushed by CLI from a workstation, not triggered by a Git integration: the repository lives on a self-hosted Gitea instance that Cloudflare cannot read. The Pages project still records a GitHub source from before that move. Pushing to Gitea never deploys anything on its own.

### Credentials

Two environment variables are required wherever a deploy runs:

- `CLOUDFLARE_ACCOUNT_ID` - `480eb51ece6047bbcd829dd5b60e8d8d`
- `CLOUDFLARE_API_TOKEN` - a Cloudflare API token carrying the Pages:Edit permission

`CLOUDFLARE_PAGES_PROJECT` overrides the project name (`bmc`) and `CLOUDFLARE_PAGES_PRODUCTION_BRANCH` overrides `main`.

### Production

```bash
npm run deploy
```

Runs a release build (`BMC_RELEASE=true`, see [Indexing](#indexing)), then publishes `out/` as a production deployment on `main`. Before it builds, it refuses to run unless you are on `main` with a clean working tree that is level with `origin/main`.

### Preview

```bash
npm run deploy:preview            # current branch
npm run deploy:preview staging    # explicit branch
```

wrangler prints the deployment URL when it finishes. Preview hosts are noindexed by `public/_headers`, so a preview is safe to share with a client.

### Indexing

Indexing is decided at **local build time**. `npm run deploy` builds on the workstation and uploads `out/` with wrangler, so the env of that build (shell plus `.env`) is baked into the export. Environment variables set on the Cloudflare Pages project have no effect on this site.

| Variable | Effect |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Canonical URL for metadata, sitemap and robots. Set: the build is indexable unless the flag below says `false`. Unset: no absolute URLs, and the build is noindex. |
| `NEXT_PUBLIC_ALLOW_INDEXING` | Optional. Unset or `true`: indexable. `false`: robots `Disallow: /`, an empty sitemap and noindex meta, chosen on purpose for a preview or pre-release build. Any other value fails the build. |
| `BMC_RELEASE` | Set to `true` by `npm run deploy`. The build fails before writing output if `NEXT_PUBLIC_SITE_URL` is missing or `NEXT_PUBLIC_ALLOW_INDEXING` is `false`. |

A release must therefore have `NEXT_PUBLIC_SITE_URL` set to the launch domain, and must not set `NEXT_PUBLIC_ALLOW_INDEXING=false`.

`npm run deploy:preview` builds with `NEXT_PUBLIC_ALLOW_INDEXING=false`, and `public/_headers` adds `X-Robots-Tag: noindex` on preview hosts as well, so previews are never indexed.

The sitemap is derived: every static `page.tsx` under `src/app/` is listed (route groups and `_private` folders are handled). Dynamic pages are expanded through the map in `src/app/sitemap.ts` (`/capabilities/[slug]/` from `src/data/capabilities`); a dynamic page with no entry there fails the build rather than going missing. A new static page reaches the sitemap without editing a list.

### Response headers

`public/_headers` is copied into the export and applied by Pages: revalidation for HTML, immutable caching for fingerprinted assets, security headers, and `X-Robots-Tag: noindex` on preview hosts.

## Reference Material

- `CLAUDE.md` - repo conventions and content rules
- `.docs/` - source documentation and review notes
- `public/downloads/BMC-Capability-Statement-2026.pdf` - downloadable capability statement
