# 0013 - Publishing a capability is one edit in one list

- Status: accepted
- Date: 2026-12-05
- Tickets: #218

## Context

`src/data/capabilities.ts` claims that every surface derives from its list, and
that publishing a capability is one edit. Two things broke that claim.

The service menu had two shapes, a flat `services` array and a `serviceGroups`
array of named groups, and the rule that a capability sets exactly one of them
was enforced only by a test walking every entry. The type allowed both or
neither, so the compiler could not catch a malformed menu; it only failed later,
in a suite nobody runs while editing data.

The home grid also kept its own list. `src/app/page.tsx` named the two
supporting services in `supportingCapabilitySlugs` and filtered the published
list by it, so publishing a capability meant editing the data and remembering the
page. Three test suites pinned the capability names and slugs as literal lists,
so a new capability failed tests that had nothing to do with it, and the
"exactly one of services / serviceGroups" test only restated a copy of names.

## Decision

1. **One tagged menu union.** `ServiceMenu` is
   `{ kind: "list"; services: string[] } | { kind: "groups"; groups: ServiceGroup[] }`.
   Every entry carries exactly one `menu`, so "both" and "neither" are
   unrepresentable and the page switches on `menu.kind`.
2. **The home grid reads the data.** `featured: "core" | "supporting"` sits on
   each capability, beside `published`. The home page filters on it and keeps no
   slug list of its own. `core` takes a photograph card; `supporting` takes a
   compact tile in the band beneath.
3. **Tests check properties.** The suites assert that names and slugs are
   distinct and well formed, that the published list is the filtered list in
   client order, that each menu shape is non-empty and repeats nothing, that the
   related cards are the next three in list order, and that every capability is
   placed on a band. They no longer copy the names or the "eight capabilities"
   count, so adding or retiring a capability updates the tests by itself.
4. **The regression has a guard.** `market-band.test.ts` fails if `page.tsx`
   reintroduces a page-local slug list or stops filtering on `featured`.
   Restating the menu rule as a test is gone: the union makes it unrepresentable,
   and the suite checks the menu *is* well formed instead.

## Consequences

- Adding a capability is one object in `capabilities.ts`: set `published`, give
  it a `featured` band and one `menu`. The route, navigation, footer, sitemap,
  related cards and home grid follow.
- The compiler rejects a capability that carries both menu shapes or none,
  before any test runs.
- The glossary remains the one place the eight names are written out, and
  `documentation.test.ts` keeps it honest against the data, so adding or
  renaming a capability still edits the glossary — but nothing else outside
  `capabilities.ts`.
