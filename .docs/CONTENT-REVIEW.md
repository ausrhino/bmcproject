# Content Review — items requiring approval before publish

Generated 2026-07-04. Each item below appears on the live site and must be
confirmed (or removed) by BMC/client before go-live. Where an item lives in
code, the file is noted — most content is centralised in `src/data/`.

## Claims requiring evidence / sign-off

| # | Claim | Where used | Source | Status |
|---|-------|-----------|--------|--------|
| 1 | **99% on-time delivery** | Landing hero snapshot, proof bar, impact stats (`src/data/site.ts`) | Meeting notes (Improvments.md) — "subject to approval and evidence" | ⚠️ Needs approval |
| 2 | **16 apprentices / 3–4 per year** | Landing community teaser, /people, /careers, /community | Meeting notes | ⚠️ Confirm current numbers |
| 3 | **Excellent staff retention** wording | /people, /careers | Meeting notes | ⚠️ Confirm comfortable publishing |
| 4 | **Fabrication from ~$10,000** | NOT currently published (kept out per Improvments.md caution); SMP page says "from $10k works" in tagline | PromptAssistance.md §8 | ⚠️ Approve or reword SMP tagline (`src/data/capabilities.ts`) |
| 5 | **Data centre positioning** | Landing markets strip closing paragraph | PromptAssistance.md §10 (deliberately soft wording) | ⚠️ Review tone |

## Accreditation checks

| # | Item | Where used | Notes |
|---|------|-----------|-------|
| 6 | **ISO 9001:2015** | /how-we-work, footer BSI stamp | Confirmed in capability statement ✅ |
| 7 | **ISO 14003 vs ISO 14001** | Not published | Meeting raised "ISO 14003" — almost certainly ISO 14001. BSI stamp image shows 4801/9001/14001/45001. Verify certificate scope before claiming beyond 9001. |
| 8 | **BSI mark usage** | Footer, /contact | Confirm BMC (vs Monadelphous) is licensed to display this mark |

## Placeholders that MUST be replaced

All in `src/data/site.ts`:

- Phone: `+61 3 0000 0000`
- Email: `enquiries@bmcgroup.com.au` (assumed — verify)
- ABN: `ABN 00 000 000 000`
- Electrical licence: `REC No. 00000`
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
