# 0010 - The site's navigation is one model, rendered by one row

- Status: accepted
- Date: 2026-12-05
- Tickets: #214

## Context

A nav item's label, its order in the bar, its order in the footer column and
its route lived in different places. The header built the same list three ways
— the bar, the two desktop panels and the mobile drawer — from
`data/site.ts`'s `navigation` and `companyNavigation` and
`data/capabilities.ts`'s `capabilityNavigation`. The footer re-sorted the
capability list inside its render so two-line entries paired up, and the 404
mapped the company list into a third shape of its own. A label was `title` in
one list and a `label` in the next, and a page could be linked from one surface
and forgotten on another.

## Decision

1. **One model.** `src/data/nav.ts` names each page once — `NavPage` carries its
   `label`, its `href`, where it sits in the bar and whether it joins the
   Company column — and projects the orders the site shows: `bar()`, `capabilitiesMenu()` (the published capabilities, alphabetical),
   `companyMenu()` (the bar's Company disclosure, alphabetical and tailed by
   the privacy page), and `column()` (the Company column in the footer, the
   drawer and the 404). The capability entries are projected from
   `publishedCapabilities`; the rest are the entries in the module.
2. **One row.** `NavLink` renders a page as a navigation link and marks the
   current one. The bar, the dropdown panels, the drawer and the footer column
   all use it; a disclosure trigger composes the same `linkVariants({ variant:
   "nav" })` classes itself, because it also has to carry `aria-expanded`. The
   row reads `usePathname`, so it is a client module
   (`components/nav-link.tsx`) re-exported from `components/ui/link.tsx`,
   where call sites look for the one link treatment.
3. **`desktop-menu.ts` is untouched.** It is the state side of the header
   (which disclosure is open and what opened it); `nav.ts` is the content side.
   They are separate modules with separate suites.
4. **The old lists are gone.** `data/site.ts` no longer exports `navigation` or
   `companyNavigation`, and `data/capabilities.ts` no longer exports
   `capabilityNavigation`. `src/data/nav.test.ts` checks the bar and column
   orders, and `src/lib/shell.test.ts` fails if the header or footer assembles
   a list of its own instead of projecting the model.

## Consequences

- Adding a page is one entry in `nav.ts`; it appears wherever its `bar` and
  `column` say, with one label and one route.
- The bar and the column are the two orders the site shows; the mobile drawer
  and the 404 share the column, so they cannot drift from the footer.
- The footer's capability column is alphabetical, like every other capability
  list. The footer-only swap of Fabrication and Plant & Equipment Servicing
  went with the local re-sort: it was a pair of two-line entries in one
  breakpoint's column, and keeping it would have been a third order for one
  list in one surface.
- The 404's destination cards read the column too, so they gain the two flat
  pages (Projects and Careers) that the footer column carries and the old
  flatter company list did not.
- A future surface that needs a new order adds a projection to `nav.ts`, not a
  list to a component.
