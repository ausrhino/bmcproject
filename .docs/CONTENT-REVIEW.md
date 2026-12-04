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
| 4 | **Fabrication from ~$10,000** | NOT currently published; the SMP tagline claim is removed (#17), so no $10k threshold appears on the site | PromptAssistance.md §8 | ✅ Removed; the replacement SMP tagline still needs approval (row 14) |
| 5 | **Data centre positioning** | Landing markets paragraph now carries the client-supplied replacement wording, which drops the data centre, fitout and transformer positioning | #19 review; PromptAssistance.md §10 | ⚠️ Confirm dropping it is intended |
| 6 | **180+ people** | Landing snapshot and impact stats, /about, /careers, /people | Decision register — client adjusted headcount | ✅ Approved; always labelled "people" |
| 7 | **Workshop facts: three workshops, 13-acre site, 6,900 m² undercover, 14,000 m² hardstand** | Landing workshop card, /contact, "How we work" step 03 | Supplied site records | ✅ Stored once in `src/data/claims.ts`; acreage and floor area kept separate |
| 13 | **The four new capability pages are switched on** | Fabrication, High Voltage Plant Services, Testing and Commissioning Services and Access Solutions now have pages, and appear in navigation, footer, home grid and sitemap (#27) | All capability copy is now client-supplied (Fabrication, Civil, SMP, E&I, HV Plant, T&C and Access); tags, service lists and markets are drawn from that copy | ⚠️ Client sign-off still needed on service lists, outcomes and market badges. Keep "NATA-accredited" (Fabrication), "BMC's Testing Group" (Testing and Commissioning) and "registered electrical contractor" (E&I) verbatim for the tender writer |
| 14 | **Capabilities landing intro and the SMP/E&I taglines** | `/capabilities/`, plus the SMP and E&I tags on the home grid and capability pages (#17) | Drafted for approval (Q-23) | ⚠️ Client to approve or correct; marked `[REVIEW]` in `src/data/capabilities.ts` |
| 15 | **Re-aligned capability service lists** | Fabrication, Civil, Structural Mechanical & Piping, Access Solutions and Plant & Equipment Servicing pages (`src/data/capabilities.ts`). Intros, taglines, outcomes, nav descriptions and markets are unchanged | Capability statement pp.6–10 and p.13, transcribed in `.docs/content/BMC-Capability-Statement-2026.md` | ⚠️ Client to sign off the service lists; they now follow the statement's wording, with the group-only offshore and marine work left out |
| 16 | **Protective coatings split by venue** | Fabrication carries workshop surface preparation and coating application; SMP carries site corrosion repair and protective coatings, so neither repeats the other (#116) | Statement pp.7 and 14; the coatings section still has no page of its own | ⚠️ Client to confirm the venue split, which stands in for the coatings page while #119 decides it. Coatings content beyond these two lines is not published |
| 17 | **In-service welding named on SMP** | SMP service list: hot tapping, Type B repair sleeves, PetroSleeve and golden welds | Statement p.7 (PetroSleeves) and the supplied mechanical copy | ⚠️ Client to confirm the combined line can be published |
| 18 | **Fabric maintenance carried on SMP** | SMP service list: passive fire protection, insulation and cladding | Statement p.6, where fabric maintenance is listed as a maintenance capability | ⚠️ Client to sign off the line, which has no page of its own |
| 19 | **Civil continuous pour and the IRATA membership** | Civil reads `740 m³` from `civil.largestPour`; Access reads the membership number `4021/OT` from `ropeAccess` (`src/data/claims.ts`) | Statement p.10 and p.13 | ⚠️ Client to confirm the pour volume is current and that the IRATA certificate belongs to the Monadelphous Group, not BMC — both claims marked `[REVIEW]` |
| 20 | **Leadership accountability summaries** | The seven one-line summaries under each leader on /contact/ (#166); the full bios also live on /contact/ and are already client-supplied | Condensed from the approved bios in `src/data/people.ts` | ⚠️ Client to sign off the one-liners, which are new copy rather than a quote from the bios |
| 21 | **Careers role groups** | The five role cards on /careers/, with every job title listed under one group; the "See the work" capability link is new copy | Statement pp.3, 8, 9, 11–16 and 24, plus the Monadelphous careers trades and site management pages (`src/data/careers.ts`) | ⚠️ Client to confirm the role titles and the group split. Project management and project controls are inferred from the statement's branch and operations managers (p.23), not named in the statement |

## Market panel lines (#19)

The landing markets strip names seven sectors; choosing one shows a single
sentence in `src/data/markets.ts`. Each needs sign-off before launch. The two
without supporting evidence are flagged in the list below.

| Market | Line | Evidence in the repo | Status |
|---|---|---|---|
| Renewable Energy | Civil, substation HV and overhead transmission scopes on solar and battery storage projects. | Wooreen BESS, Fulham Solar Farm | ⚠️ Confirm |
| Power | Maintenance, shutdowns and capital works across coal and gas generation, with HV testing and transformer refurbishment. | AGL, Alinta, Snowy Hydro (Valley Power), EnergyAustralia, Origin | ⚠️ Confirm |
| Water | Fabrication, construction and ongoing mechanical and electrical maintenance at water and desalination plants. | Watersure desalination plant | ⚠️ Confirm "water plants" beyond the desalination plant |
| Petrochemical | Fabrication, mechanical and electrical scopes for processing and petrochemical facilities. | **None** — no project or capability in the repo | ⚠️ Confirm BMC serves this market at all |
| Oil & Gas | Pipeline welding and in-service repairs, gas plant maintenance, shutdowns and expansion works. | Jemena EGP, Lochard Iona, APA | ⚠️ Confirm |
| Infrastructure | Pipeline relocation and diversion, civil earthworks and underground utility works. | APA T16 relocation, civil capability | ⚠️ Confirm |
| Pulp & Paper | Mechanical maintenance, shutdowns and workshop fabrication support for paper and packaging plants. | Only the mechanical capability and the Visy testimonial | ⚠️ Confirm |

## Accreditation checks

| # | Item | Where used | Notes |
|---|------|-----------|-------|
| 8 | **ISO 9001:2015, ISO 14001, ISO 45001** | /how-we-work, footer and /contact BSI stamp, ISO tile | ✅ All three are named together wherever certification is claimed, from the claim set |
| 9 | **ISO 14003 vs ISO 14001** | Resolved — ISO 14001 is the standard in the claim set | ✅ The BSI stamp and certificate scope use 14001 |
| 10 | **BSI mark usage** | Footer, /contact | Confirm BMC (vs Monadelphous) is licensed to display this mark |
| 11 | **ISO/IEC 17025 hydrostatic testing** | /how-we-work quality bullets | ⚠️ Client to name the laboratory and confirm its 17025 scope. The standard accredits the laboratory, not BMC, and the copy is written that way — do not reword it into a BMC accreditation |
| 12 | **24/7 response** | Removed from the How We Work tiles and the E&I tagline (#17); the emergency-response service line stays | ✅ Not published anywhere. If the client confirms civil, mechanical and electrical 24/7 coverage, it can be reworded and restored |

## Placeholders that MUST be replaced

All contact and compliance details live in `src/data/contact.ts`. Links and
display text are derived from these stored values, so each one needs
confirming only once:

- Phone: stored as E.164 `+61351356211`. It displays as `(03) 5135 6211` and
  dials as `tel:+61351356211`. Confirm the number.
- Email (two inboxes): estimating `bmcestimators@monadel.com.au` (used site-wide
  today) and service centre `bmcservicecentre@monadel.com.au` (linked from the
  Plant & Equipment Servicing call to action in #17; #20 decides the rest).
  Confirm both.
- Legal entity: `BMC Holdings (Vic) Pty Ltd`, shown in the footer, the
  Organization JSON-LD and the governance statement's first mention. ✅
  Confirmed (#18).
- ABN: `43 115 599 178` (the `ABN` label is added on render). Confirm.
- Electrical licence: `REC No. 21220`. Confirm.
- Careers URL: supplied by the client and wired in #22. All application calls
  to action on /careers/ point at Monadelphous Careers
  (`careersUrl` in `src/data/contact.ts`).
- Site URL in `.env.example`: `https://bmc.monadel.com.au`, the launch host the
  deploy script now bakes into every release build. The host itself is still
  pending confirmation on #123 - this records the baked value, not an approval.

## Acknowledgement of Country

The footer names the **Gunaikurnai** and **Bunurong** peoples, per client review
item 5. Gunaikurnai (Gunaikurnai Land and Waters Aboriginal Corporation) is the
Registered Aboriginal Party for most of Gippsland, including the Morwell base;
Bunurong (Bunurong Land Council) covers the Mornington Peninsula, Western Port
and part of south-west Gippsland. The copy therefore says "across Gippsland"
rather than attributing the Morwell site to both. Confirm the wording and that
scope with the client. The copy lives once in `src/data/site.ts`
(`acknowledgementOfCountry`) and is guarded in `src/lib/shell.test.ts`.

## Testimonials

All three quotes (`src/data/site.ts`) came from feedback forms / private
correspondence. Approval needed from **AGL**, **Zinfra/Jemena** and **Visy**
to publish with attribution. The AGL quote related to a specific employee —
confirm context is acceptable.

## Assets

- **Capability statement PDF is 27MB** (`public/downloads/`). Recommend the
  client supply a web-optimised (<5MB) version before launch.
- People headshots not yet supplied — /people and the /contact leadership
  summary use initials avatars; swap in photos when professional shots are done
  (`src/components/person-avatar.tsx`).
- Customer logos displayed in the marquee: confirm permission for all 18
  (AGL, Alinta, Amplitude, APA, AusNet, EnergyAustralia, Esso,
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

## Capability alignment with the 2026 statement (#115–#118)

The electrical capabilities now carry the service sets the client publishes in
its April 2026 capability statement, transcribed at
`.docs/content/BMC-Capability-Statement-2026.md`. Figures introduced by this
work sit in `src/data/claims.ts` marked `[REVIEW]`; the rows below record what
still needs the client's word.

| # | Claim | Where used | Source | Status |
|---|-------|-----------|--------|--------|
| 20 | **Electrical service sets re-aligned with the statement** | High Voltage Plant Services, Testing and Commissioning Services and Electrical & Instrumentation service lists (#117) | Capability statement pp.11–12 | ⚠️ Client to sign off the service wording |
| 21 | **Transformer range, test facility and stator winding test voltage** — workshop 5 kVA pole mount to 80 MVA, on-site work to 600 MVA, 100 kV test compound, stator winding tested up to 25 kV AC | High Voltage Plant Services and Testing and Commissioning service lists, read from `src/data/claims.ts` | Capability statement p.12 for the ranges and the stator winding voltage, p.5 for the test compound | ⚠️ Client to confirm the figures and that the 100 kV facility is current |
| 22 | **Grouped testing menu** — power transformers, high voltage cables, rotating machines, switchboard and apparatus, secondary systems and protection | `/capabilities/testing-commissioning/`, grouped by asset class | Capability statement p.12 | ⚠️ Client to sign off the grouping and the full test list |
| 23 | **E&I contractor approvals** — registered electrical contractor, approved High Voltage Distribution Networks contractor, VicRoads Assets contractor | Electrical & Instrumentation, as the closing line of the page's service list; the REC No. 21220 renders in the footer compliance line | Capability statement p.11 | ⚠️ Client to confirm each approval is current and correctly named |
| 24 | **The capability statement is the single source for this copy** | `.docs/content/BMC-Capability-Statement-2026.md`, cited as "statement p.12" | Capability statement, April 2026 | ✅ In the repository; keep it in step with any later statement |
| 25 | **Fleet Servicing renamed Plant & Equipment Servicing** — a deliberate departure from the client's web brief, which called the page Fleet Servicing, following the statement's "Plant & Equipment Mechanical Servicing" heading | Capability name, navigation, call to action and `/capabilities/plant-equipment-servicing/`; the old `/capabilities/fleet-servicing/` URL 301s in both slash forms | Capability statement p.8 | ⚠️ Client to confirm the name; links and bookmarks to the old address keep working |
| 26 | **Two lead paragraphs added to Testing and Commissioning** — the asset classes tested and where testing happens, then how work follows the asset through acceptance, diagnostic and post-repair testing, with recent scopes named | `/capabilities/testing-commissioning/`, paragraphs two and three of "What we deliver"; the client's opening paragraph stays first and unmoved | Capability statement p.12 for the primary plant and secondary systems coverage and the p.5 test compound; the project records for Basslink, Jeeralang and Origin | ⚠️ Our copy, not the client's — client to read and sign off, and to confirm the 100 kV facility is still current |

The client-supplied intros are published byte-for-byte, so the transformer
ranges, the test facility and the E&I contractor approvals sit in the service
lists rather than in the opening paragraphs. Confirm that reads as intended.
Testing and Commissioning is the one page that carries copy of ours after the
client's paragraph, because its test menu runs long enough to leave the column
beside it empty; row 26 covers it.
