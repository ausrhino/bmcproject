# BMC Group Website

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
- `tests/` - visual verification notes
- `docs/` - local project documentation index

## Pages

The application currently includes these routes:

- `/` - homepage
- `/about/` - company overview
- `/capabilities/[slug]/` - capability detail pages
- `/careers/` - careers information
- `/community/` - community and sponsorships
- `/contact/` - contact details and enquiry path
- `/how-we-work/` - delivery approach and safety process
- `/people/` - leadership and team profile
- `/projects/` - selected project work

It also generates:

- `/manifest.webmanifest`
- `/robots.txt`
- `/sitemap.xml`

## Content Model

Most of the site content is stored in `src/data/` and imported into the pages:

- `src/data/site.ts` - global site copy, navigation, stats, values, markets, and community content
- `src/data/capabilities.ts` - capability page content and gallery assets
- `src/data/people.ts` - team and leadership profiles
- `src/data/projects.ts` - project listings and case-study content

This keeps page components relatively thin and makes content updates easier to manage.

## Environment Configuration

The site supports optional production metadata configuration through `.env`:

- `NEXT_PUBLIC_SITE_URL` - canonical public site URL used for metadata, sitemap, robots, and structured data
- `NEXT_PUBLIC_ALLOW_INDEXING` - set to `true` to emit indexable metadata and canonical URLs; otherwise pages emit no-index metadata

If `NEXT_PUBLIC_SITE_URL` is not set, absolute metadata URLs and production indexing features are intentionally suppressed.

## Local Development

### Prerequisites

- Node.js 18+ recommended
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

This is the gate: `npm run test` (generates Next's route/env types with `next typegen`, then runs `tsc --noEmit`) followed by `npm run build`. It works on a clean clone with no `.next/` or `out/` present.

`npm install` installs the repo-managed `pre-push` hook automatically (it sets `core.hooksPath` to `.githooks`; `npm run hooks:install` does the same by hand). With the hook active, every `git push` runs `npm run verify` and is blocked if it fails.

```bash
npm run push
```

This pushes the current branch to `origin`. It does not run the checks itself and never passes `--no-verify`: the pre-push hook runs them. If the hook is not installed, the script refuses to push and tells you to run `npm run hooks:install`.

A plain `git push` targets `origin`, which is Gitea. Pushing never triggers a deploy — see [Deployment](#deployment).

## Scripts

- `npm run dev` - start the Next.js development server
- `npm run test` - generate Next types (`next typegen`) and run the TypeScript no-emit check; no prior build needed
- `npm run verify` - the pre-push gate: `test` then `build`
- `npm run build` - create the static export
- `npm run start` - start the Next.js production server
- `npm run serve` - serve the exported static site from `out/`
- `npm run push` - push the current branch to `origin` through the pre-push hook (refuses if the hook is not installed)
- `npm run deploy` - build and publish to production on Cloudflare Pages
- `npm run deploy:preview` - build and publish a preview for the current branch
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

There is no automated unit test suite in this repo. Current verification is:

- `npm run verify`, which runs `npm run test` (TypeScript no-emit check) and `npm run build` (static production build and export)
- a browser check of the affected pages, and a preview deploy when a change needs showing to someone

`tests/README.md` says the same thing and no more — there is no Playwright suite in this repo.

## Deployment

The site is a static export published to **Cloudflare Pages**, project `bmc`. Production is served from `bmc-dfc.pages.dev`, and `bmc-dev.sentdata.pro` is attached as the preview domain.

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

Builds, then publishes `out/` as a production deployment on `main`.

### Preview

```bash
npm run deploy:preview            # current branch
npm run deploy:preview dev        # explicit branch
```

wrangler prints the deployment URL when it finishes. Preview hosts are noindexed by `public/_headers`, so a preview is safe to share with a client.

### Indexing

Production indexing is controlled by Cloudflare Pages environment variables, not by the committed `.env`:

- `NEXT_PUBLIC_SITE_URL` - canonical URL used for metadata, sitemap and robots
- `NEXT_PUBLIC_ALLOW_INDEXING` - must be `true` for the site to be indexable

Both are currently set for a pre-launch state (dev URL, indexing off), so a production deploy stays invisible to search until they are changed at launch.

### Response headers

`public/_headers` is copied into the export and applied by Pages: revalidation for HTML, immutable caching for fingerprinted assets, security headers, and `X-Robots-Tag: noindex` on preview hosts.

## Reference Material

- `CLAUDE.md` - repo conventions and content rules
- `.docs/` - source documentation and review notes
- `public/downloads/BMC-Capability-Statement-2026.pdf` - downloadable capability statement
