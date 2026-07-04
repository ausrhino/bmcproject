# BMC Group Website

Static marketing website for **BMC - A Monadelphous Business**, a Morwell-based maintenance and construction contractor serving major industry and utilities across Victoria.

The site is built as a fast, fully static Next.js App Router application with content driven from TypeScript data files and assets stored in `public/`.

## Overview

This project presents BMC's:

- core capabilities across structural/mechanical/piping, civil, electrical/instrumentation, and fleet servicing
- company story, operating model, people, and community involvement
- projects, careers, and contact information
- downloadable capability statement

The site is intended to be deployed as a static export, with no CMS and no runtime backend.

## Tech Stack

- Next.js 15 with the App Router
- React 19
- TypeScript
- Tailwind CSS 4
- lucide-react icons
- Radix UI primitives
- Static export via `output: "export"`

## Project Structure

- `src/app/` - route pages, layout, and global styles
- `src/components/` - shared UI and layout components
- `src/components/ui/` - reusable design-system primitives
- `src/data/` - site content, capabilities, people, projects, and shared copy
- `public/assets/` - images, logos, icons, and downloadable files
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

## Content Model

Most of the site content is stored in `src/data/` and imported into the pages:

- `src/data/site.ts` - global site copy, navigation, stats, values, markets, and community content
- `src/data/capabilities.ts` - capability page content and gallery assets
- `src/data/people.ts` - team and leadership profiles
- `src/data/projects.ts` - project listings and case-study content

This keeps page components relatively thin and makes content updates easier to manage.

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

If you are deploying to a platform with a per-file static asset limit, set
`NEXT_PUBLIC_DOWNLOADS_BASE_URL` or `NEXT_PUBLIC_CAPABILITY_STATEMENT_URL`
before building. When either resolves to an absolute URL, the site will link to
that external document and omit the local capability statement PDF from `out/`.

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
3. `git push origin <current-branch>`
4. `git push gitea <current-branch>`

It stops immediately if the test or build step fails.

### Make `git push` run the same checks

```bash
npm run hooks:install
```

This sets `core.hooksPath` to `.githooks`, which enables the repo-managed `pre-push` hook. After that, any plain `git push` will run:

1. `npm run test`
2. `npm run build`

If either step fails, the push is blocked.

## Scripts

- `npm run dev` - start the Next.js development server
- `npm run test` - run the TypeScript no-emit check
- `npm run build` - create the static export
- `npm run start` - start the Next.js production server
- `npm run serve` - serve the exported static site from `out/`
- `npm run push` - validate, build, and push the current branch to `origin` and `gitea`
- `npm run hooks:install` - point git at the repo-managed hook directory

## Build Notes

- The project is configured with `output: "export"` in `next.config.ts`
- Image optimization is disabled because the site is exported statically
- Routes use trailing slashes
- Pages should rely on assets in `public/` and content in `src/data/`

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

There is no automated unit test suite in this repo. Visual verification is currently handled through Playwright screenshots, with guidance in `CLAUDE.md`.

## Deployment

Because the site is statically exported, it can be deployed to any static host that serves the generated `out/` directory.

Typical flow:

1. `npm run build`
2. Deploy the generated `out/` directory to your static hosting platform

### Cloudflare Pages / Workers

Cloudflare Pages rejects individual static files larger than 25 MiB. The local
capability statement PDF at `public/downloads/BMC-Capability-Statement-2026.pdf`
is larger than that limit, so Cloudflare deployments should set:

```bash
NEXT_PUBLIC_DOWNLOADS_BASE_URL=https://<your-r2-public-domain>/downloads
```

Then upload the file to this object key in R2:

```text
downloads/BMC-Capability-Statement-2026.pdf
```

With that variable set at build time, the generated site links to the R2-hosted
PDF and the local copy is removed from `out/` after `next build`.

## Reference Material

- `CLAUDE.md` - repo conventions and content rules
- `.docs/` - source documentation and review notes
- `public/downloads/BMC-Capability-Statement-2026.pdf` - downloadable capability statement
