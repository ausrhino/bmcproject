# BMC Website

Premium static marketing website for BMC (a Monadelphous business) — a Morwell-based maintenance & construction contractor serving major industry and utilities across Victoria.

## Stack

- Next.js 15 (App Router), TypeScript, static export (`output: 'export'` → `out/`)
- Tailwind CSS v4 (CSS-first config in `src/app/globals.css`), shadcn/ui (new-york), lucide-react
- 100% static: no CMS, no backend, no runtime env vars

## Commands

- `npm run dev` — dev server
- `npm run build` — static export to `out/`
- `npm run test` — type-check (`next typegen && tsc --noEmit`), then the `node:test` unit suites (`src/**/*.test.ts`); works on a clean clone, no prior build needed
- `npm run verify` — the pre-push gate: `test` then `build`. `npm install` installs the pre-push hook that runs it
- `npm run push` — push the current branch to `origin` through that hook (refuses if the hook is not installed, and refuses `main`)
- `npm run uat` — fast-forward `uat` to `origin/dev` and push it; the push deploys `bmc-uat`
- `npm run promote` — fast-forward `main` to `origin/uat` and push it
- `npm run release` — promote, deploy production, then tag the published commit `v<version>`
- `npm run serve` — serve the static export locally
- `npm run deploy:dev` — build and publish the `dev` branch to `bmc-dev.sentdata.pro`
- `npm run deploy:uat` — build and publish the `uat` branch to `bmc-uat.sentdata.pro`
- `npm run deploy:main` — build and publish the `main` branch to the `bmc-prod` project (no domain yet; noindex)
- `npm run deploy:preview` — build and publish a Cloudflare Pages preview for the current branch
- `npm run deploy` — release build and production publish (indexable, from `main` only)

## Delivery

- Work the milestones in order: `1 - Structural` before `2 - Design system` before `3 - Client content`. `0 - Enablement` runs alongside because it unblocks others.
- Branches (ADR 0001): `main` is production, `uat` is the client acceptance build, `dev` is integration, and each ticket gets a short-lived `feature/<n>-slug` or `fix/<n>-slug` cut from `dev`.
- Work one ticket at a time from the Gitea board. Open a Gitea PR into `dev`; it is squash-merged, so each ticket lands as one commit. Never commit or push to `main` directly.
- The repo owner reviews each ticket's PR before the next one starts, so keep a ticket small enough to review in one pass.
- Reference the ticket in the commit subject and PR title, e.g. `Fix tel: links (#4)`.
- Release: `npm run uat` fast-forwards `uat` to `origin/dev` for client sign-off. After sign-off, `npm run promote` fast-forwards `main` to `origin/uat`; the main push deploys the indexable release to `bmc-prod` and tags the commit through Gitea Actions. `npm run release` preflights the version and tag, then promotes. `npm run deploy` is the manual retry. The privacy page prints the site version and build commit; see README "Version and build stamp".
- Deploys run through Gitea Actions (`.gitea/workflows/deploy.yml`) because Cloudflare cannot read the self-hosted Gitea remote. Credentials and the workflow are in `README.md`.
- `.gitea/workflows/backup.yml` mirrors every branch and tag to GitHub as a one-way backup (ADR 0015). GitHub is never a source, never a deploy target, and `gh` is never the tracker.

## Hard rules

- **Semantic tokens only.** Never hardcode colors in components (`bg-background`, `text-foreground`, `bg-primary`, `bg-secondary`, `text-muted-foreground`, `border-border`, `bg-highlight`, …). Raw hex values are allowed ONLY in `src/app/globals.css`.
- **Teal on white, white on deep teal, green on interaction** (ADR 0002, colour clauses superseded by ADR 0003 and ADR 0005). The page is a faint teal-grey and cards are white. Brand palette: Teal `#00788A`, Green `#78A22F`, Moss `#A9C398`. Teal `#00788A` is the action on white surfaces with a white label, turning the statement green `#77A02E` on hover and press; inside `.dark` the action is white `#FFFFFF` carrying the palette ink `#231F20`, turning the same green with a white label. Moss `#A9C398` is the pressed market pill only (`--pill-active`), never an action. White on that green measures 3.06:1: a recorded exception (ADR 0005, extended to the capability outcome panel's white copy by ADR 0007), not a licence to put white on green anywhere else. Text and links use `text-link`, the darker teal at 4.5:1 or better. A light card inside a dark band uses the `--panel` set (`--panel`, `--panel-foreground`, `--panel-muted-foreground`, `--panel-link`), declared once in `:root` and never redefined in `.dark`, so the card stays a light island (ADR 0006). Dark sections use a `dark`-class wrapper, not a site-wide dark mode.
- **Three button tiers** (ADR 0004, amended by ADR 0005). Primary is the band's solid main action, secondary the accompanying outline, tertiary a text action with the one arrow. All three live in `src/components/ui/button.tsx` and are routed by `ActionLink`. Primary and secondary labels are semibold; tertiary keeps the body weight, since it is copy with an arrow rather than chrome. Hover fills are tokens (`--primary-hover`, `--secondary-hover`, `--secondary-hover-foreground`, `--secondary-hover-border`), never opacity modifiers, so one class resolves correctly on white, inside `.dark` blocks and over photography.
- **One sans-serif family.** Articulat CF if Monadelphous shares a web licence, otherwise Instrument Sans; see ADR 0002. Do not add a second family or a mono face. Copy is sentence case, never uppercase, with tight body leading.
- **One arrow.** `→` everywhere; links that open a new tab or download a file carry screen-reader text instead of a different arrow.
- **No numbering, no ornament.** Panel and section numbers are retired, including the How We Work steps, and nothing replaces them: cards open on their heading and every page and section opens straight on its heading, with no small label above it (#72). The logo's green curve is not used as an ornament; it belongs to the mark only (ADR 0002, amended in #50). The one exception is the full four-blade mark, at no less than 40px, closing the bottom-right of the capability cards (#140), the bottom-right of the project card photographs and the top-right of the enlarged photo in their lightbox, where the primary lockup also stands at the right of the section heading (#159, corners traded in #164), the top-right corner of the capability outcome panel (#161), and the bottom-right of the recent-works images on the capability pages (#162).
- **Accessibility target: WCAG 2.2 AA.** Measure contrast and keyboard behaviour against it before shipping an interactive state.
- Interactive elements use `transition-all duration-300 ease-in-out`.

## Layout

- `src/app/` — routes (landing, capabilities landing plus the 8 capability pages, about, people, how-we-work, projects, community, careers, contact, privacy, governance)
- `src/components/` — shared components; `src/components/ui/` — shadcn primitives. Page bodies compose from `page-section.tsx` (`PageSection`), `image-card.tsx` (`ImageCard`), `how-we-work-steps.tsx` and `stat-strip.tsx`; see ADR 0014. No route page opens its own `<section>` or types a section's padding.
- `src/data/` — page content data (capabilities, projects, people, testimonials)
- `public/assets/` — brand logos, customer logos, photography (WebP preferred)
- `.docs/` — source content, brand guideline, asset review, CONTENT-REVIEW.md (approval-needed items)
- `.data/` — raw supplied assets (gitignored; large originals)

## Content governance

Before publishing, check `.docs/CONTENT-REVIEW.md` — several stats ($10k fabrication threshold, apprentice counts) and all contact details (phone/email/ABN/licence) are placeholders pending client approval. The 2013 brand guideline is valid for **colours only** — do not reuse its messaging or old logo rules.

The client's 2026 capability statement is transcribed verbatim at `.docs/content/BMC-Capability-Statement-2026.md`, with a page marker on each section and a scope note separating BMC's Morwell capability from Monadelphous Group capability. Check capability wording against it and cite it as "statement p.12".

Anything published to crawlers is generated, never typed. `robots.txt`, `llms.txt`, the `.md` page companions and the JSON-LD graph all read `src/data/`; a phone number, address, ABN or capability name written into a generator is a second copy nothing keeps in step, and `src/lib/ai-discoverability.test.ts` fails it. None of it exists outside an indexable build: dev, UAT and preview get a disallow-all, no map and no markdown files.

## Agent skills

### Issue tracker

Issues live in Gitea at `cjdata/bmc`, reached through the `gitea` MCP server — not `gh`. See `docs/agents/issue-tracker.md`.

### Triage labels

The five canonical roles map one-to-one: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` at the root, ADRs in `docs/adr/`. See `docs/agents/domain.md`.
