# Glossary

The vocabulary this site uses in navigation, page copy, metadata, the sitemap and the content export. When a term is defined here, use it exactly; don't drift to a synonym.

## Capabilities

The eight capability names the site publishes. Seven are the client's own wording; Plant & Equipment Servicing deliberately departs from the client's web brief, which called the page Fleet Servicing (`CONTENT-REVIEW.md` row 25 in `.docs/`). `src/data/capabilities.ts` is the single source, and every surface that lists capabilities derives from it.

- **Fabrication** — workshop fabrication, welding and skid assembly.
- **Civil** — earthworks, concrete, roads and site remediation.
- **Structural, Mechanical & Piping** — fabrication, welding, piping and mechanical services (short form: SMP). One capability, not two.
- **Electrical & Instrumentation** — HV/LV installation, maintenance and testing (short form: E&I).
- **High Voltage Plant Services** — transformer and high voltage plant maintenance (short form: HV Plant).
- **Testing and Commissioning Services** — testing, commissioning and test result reporting (short form: T&C).
- **Access Solutions** — rope access for inspection, maintenance and repair.
- **Plant & Equipment Servicing** — heavy equipment and vehicle servicing in Morwell.

The full name is the label in navigation, page titles and metadata. A short form is for tables and tight spaces only. "Capability" means one of these eight; "published capability" means one with a page built today, so navigation and the sitemap never link an unpublished one.

Each entry in `src/data/capabilities.ts` carries `published`, a `featured` band for the home grid (`core` takes a photograph card; `supporting` takes a compact tile in the band beneath) and one `menu`, either the flat `list` or the grouped `groups` shape. Publishing a capability is that one edit; the route, navigation, footer, sitemap, related cards and home grid all follow (ADR 0013).

The client's own wording for these capabilities is transcribed from the 2026 capability statement at `.docs/content/BMC-Capability-Statement-2026.md`, with a page marker on each section and a scope note separating BMC's Morwell work from Monadelphous Group capability. Cite it as "statement p.12" when checking copy.

## Names

- **BMC** — the name in copy, navigation, titles and metadata. Use **BMC Holdings (Vic) Pty Ltd** only where a legal name is required: the footer compliance line, Organization structured data, the governance statement's first mention, and contracts. The saved contact card the QR on the contact page encodes is **BMC Holdings**, at the client's request. "BMC Group" is the old display form; don't introduce it in new copy.
- **Monadelphous** — the parent in copy, as in "a Monadelphous business" or "backed by Monadelphous". Use **Monadelphous Group Limited** only as the parent's legal name.

## Inboxes

Both addresses are placeholders pending client approval — see `.docs/CONTENT-REVIEW.md`.

- **Estimating inbox** (`bmcestimators@monadel.com.au`) — for enquiries about new work, tender packages and scoped proposals. It is the site-wide contact address today; where each inbox is linked is settled in #17/#20.
- **Service centre inbox** (`bmcservicecentre@monadel.com.au`) — for service work on existing plant and fleet, including Plant & Equipment Servicing. Linked from the Plant & Equipment Servicing call to action and the contact page servicing callout; #20 decides the rest.

Never swap one for the other, and never send fleet or maintenance traffic to the estimating inbox.

Call sites do not choose an inbox. They ask `src/data/contact.ts` for a **contact intent** - `start` (new work, opens the contact page), `service` (existing plant and fleet, addressed to the service centre inbox) or `apply` (Monadelphous Careers) - and take its href and label. A capability page's call to action is derived from its intent, so Plant & Equipment Servicing and Access Solutions go to the service centre and every other capability opens the project conversation. `src/data/contact.test.ts` fails if a page hard-codes `/contact/` or picks an inbox itself (ADR 0009).

## Other terms

- **Markets band** — the seven-sector strip on the home page. `src/data/markets.ts` holds the sectors, the summary and the backdrop, and derives each sector's **proof** (`marketProof`): the first three projects filed under it, linked to their cards, as `marketSectors`. The band's rules — hover **preview**, press **pin**, leave, Escape and the photograph cross-fade — are `marketReducer` in `src/lib/market-selection.ts`, fed events and tested without a browser; `MarketSelector` only dispatches (ADR 0011).
- **Nav model** — `src/data/nav.ts`. Each page is named once (`label`, `href`, `bar` position, `column` membership) and the orders the site shows are projections: `bar()` for the desktop bar, `capabilitiesMenu()` and `companyMenu()` for the two disclosures, `column()` for the Company column in the footer, the drawer and the 404. `NavLink` renders every row. `desktop-menu.ts` is the state side of the header; the nav model is the content side (ADR 0010).
- **Page section** — the band a page body is made of, rendered by `PageSection` in `src/components/page-section.tsx`. A page picks a **tone** (page surface, white card, muted or the `dark` band), a **spacing** step from `PAD_SCALES`, and optionally a heading with its one action. Pages do not open their own `<section>` or type a padding (ADR 0014). The cards inside it are **hover cards**, drawn by `ImageCard`; the How We Work grid is `HowWeWorkSteps` and the divided figure row is `StatStrip`.
- **How We Work** — the five-step delivery story on `/how-we-work`, rendered by `HowWeWorkSteps`. Steps open on their heading, never a number.
- **Workshops** — the Morwell fabrication and staging facilities. The **service centre** is the Morwell base for fleet and equipment servicing, not a synonym for the workshops.
- **Claim set** — the approved statistics and certifications in `src/data/claims.ts`. Anything outside it is unverified until the client signs it off.
