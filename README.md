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

### Validate and push to both remotes

```bash
npm run push
```

This script runs:

1. `npm run test`
2. `npm run build`
3. `git push --no-verify origin <current-branch>`

It stops immediately if the test or build step fails. The local git config is set so `origin` pushes to GitHub first and Gitea second. The `--no-verify` flag avoids re-running the repo `pre-push` hook after the script has already completed the checks.

### Make `git push` run the same checks

```bash
npm run hooks:install
```

This sets `core.hooksPath` to `.githooks`, which enables the repo-managed `pre-push` hook. After that, any plain `git push` will run:

1. `npm run test`
2. `npm run build`

If either step fails, the push is blocked.

On this repo's current `dev` setup, a plain `git push` targets `origin`, and `origin` is configured with two push URLs:

1. GitHub
2. Gitea

That means one validation pass, one build, then one sequential push fan-out to both remotes.

## Scripts

- `npm run dev` - start the Next.js development server
- `npm run test` - run the TypeScript no-emit check
- `npm run build` - create the static export
- `npm run start` - start the Next.js production server
- `npm run serve` - serve the exported static site from `out/`
- `npm run push` - validate, build, and push the current branch once to `origin`
- `npm run hooks:install` - point git at the repo-managed hook directory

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

- `npm run test` for the TypeScript no-emit check
- `npm run build` for the static production build and export
- visual verification through Playwright screenshots, with guidance in `CLAUDE.md`

## Deployment

Because the site is statically exported, it can be deployed to any static host that serves the generated `out/` directory.

Typical flow:

1. `npm run build`
2. Deploy the generated `out/` directory to your static hosting platform

When deploying to production, set `NEXT_PUBLIC_SITE_URL` and `NEXT_PUBLIC_ALLOW_INDEXING=true` so canonical metadata, sitemap entries, robots rules, and structured data resolve correctly.

## Reference Material

- `CLAUDE.md` - repo conventions and content rules
- `.docs/` - source documentation and review notes
- `public/downloads/BMC-Capability-Statement-2026.pdf` - downloadable capability statement
