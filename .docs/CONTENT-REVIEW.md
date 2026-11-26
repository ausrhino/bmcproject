# Content Review — items requiring approval before publish

Generated 2026-07-04. Each item below appears on the live site and must be
confirmed (or removed) by BMC/client before go-live. Where an item lives in
code, the file is noted — most content is centralised in `src/data/`.

## Claims requiring evidence / sign-off

| # | Claim | Where used | Source | Status |
|---|-------|-----------|--------|--------|
| 1 | **99% on-time delivery** | Removed from the landing snapshot, proof bar and impact stats | Client withdrew it as unverifiable | ✅ Removed |
| 2 | **16 apprentices / 3–4 per year** | Landing community teaser, /people, /careers, /community | Meeting notes | ⚠️ Confirm current numbers |
| 3 | **Excellent staff retention** wording | /people, /careers | Meeting notes | ⚠️ Confirm comfortable publishing |
| 4 | **Fabrication from ~$10,000** | NOT currently published (kept out per Improvments.md caution); SMP page says "from $10k works" in tagline | PromptAssistance.md §8 | ⚠️ Approve or reword SMP tagline (`src/data/capabilities.ts`) |
| 5 | **Data centre positioning** | Landing markets strip closing paragraph | PromptAssistance.md §10 (deliberately soft wording) | ⚠️ Review tone |
| 6 | **180+ people** | Landing snapshot and impact stats, /about, /careers, /people | Decision register — client adjusted headcount | ✅ Approved; always labelled "people" |
| 7 | **Workshop facts: three workshops, 13-acre site, 6,900 m² undercover, 14,000 m² hardstand** | Landing workshop card, /contact, "How we work" step 03 | Supplied site records | ✅ Stored once in `src/data/claims.ts`; acreage and floor area kept separate |

## Accreditation checks

| # | Item | Where used | Notes |
|---|------|-----------|-------|
| 8 | **ISO 9001:2015, ISO 14001, ISO 45001** | /how-we-work, footer and /contact BSI stamp, ISO tile | ✅ All three are named together wherever certification is claimed, from the claim set |
| 9 | **ISO 14003 vs ISO 14001** | Resolved — ISO 14001 is the standard in the claim set | ✅ The BSI stamp and certificate scope use 14001 |
| 10 | **BSI mark usage** | Footer, /contact | Confirm BMC (vs Monadelphous) is licensed to display this mark |

## Placeholders that MUST be replaced

All contact and compliance details live in `src/data/contact.ts`. Links and
display text are derived from these stored values, so each one needs
confirming only once:

- Phone: stored as E.164 `+61351356211`. It displays as `(03) 5135 6211` and
  dials as `tel:+61351356211`. Confirm the number.
- Email (two inboxes): estimating `bmcestimators@monadel.com.au` (used site-wide
  today) and service centre `bmcservicecentre@monadel.com.au` (not yet linked;
  where it is used is decided in #17/#20). Confirm both.
- Legal entity: `BMC Holdings (Vic) Pty Ltd`, shown once in the footer and in
  the Organization JSON-LD. Confirm.
- ABN: `43 115 599 178` (the `ABN` label is added on render). Confirm.
- Electrical licence: `REC No. 21220`. Confirm.
- Careers URL: pending. The client still needs to supply it (`careersUrl` is
  empty; it gets wired in #22).
- Site URL in `.env.example` (assumed bmcgroup.com.au)

## Testimonials

All three quotes (`src/data/site.ts`) came from feedback forms / private
correspondence. Approval needed from **AGL**, **Zinfra/Jemena** and **Visy**
to publish with attribution. The AGL quote related to a specific employee —
confirm context is acceptable.

## Assets

- **Capability statement PDF is 27MB** (`public/downloads/`). Recommend the
  client supply a web-optimised (<5MB) version before launch.
- People headshots not yet supplied — /people uses initials avatars; swap in
  photos when professional shots are done (`src/app/people/page.tsx`).
- Customer logos displayed in the marquee: confirm permission for all 19
  (AGL, Alinta, Amplitude, APA, AusNet, EnergyAustralia, Esso, GB Energy,
  GranSolar, Jemena, Lochard, Origin, Potentia, Powercor, Snowy Hydro,
  Watersure, WPA, Zenviron, Zinfra).
- 2013 brand guideline was used for **colours only** (per instruction);
  messaging/logo rules from it were not reused.

## SEO questions from BMC_Website.md

- "Will Google pick up words in the capability statement?" — Only partially;
  PDFs are indexed but rank poorly vs pages. The site addresses this by
  putting project/capability copy in HTML (see /projects, capability pages).
- Improving Google hits: each page has unique titles/descriptions; consider
  adding sitemap.xml + Google Business Profile at launch.
