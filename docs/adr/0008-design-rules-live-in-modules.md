# 0008 — Design rules live in modules, the suites are a backstop

- Status: accepted
- Date: 2026-12-05
- Tickets: #211, #227

## Context

The design system's rules — one transition, the logo scale, the drawer rhythm,
"no colour literals", one arrow, one link treatment — were upheld by test suites
that read the component source as text and matched class strings. The same class
string was typed at more than twenty call sites, the mobile-menu type size was a
literal pinned by regex, and a tidy-up that preserved behaviour failed the build.

`CLAUDE.md` still attributes the proof of ADR 0004 and ADR 0005 to those suites.

## Decision

1. **Shared values are modules.** `src/lib/motion.ts` holds `MOTION`, the one
   transition. `src/lib/shell-policy.ts` holds the header logo scale, the menu
   type size, the drawer row and the sticky-header clearance. Components import
   them; a second `transition-all duration-…` beside the import fails
   `src/lib/design-rules.test.ts`.
2. **The colour rule is checked against the palette.** `src/lib/tokens.ts` names
   the palette, and `src/lib/colour-rule.test.ts` reads the stylesheet's
   `@theme`, then classifies every colour class the source writes. A hex literal,
   a Tailwind palette utility or a misspelt token fails with the file that wrote
   it. Contrast maths in `design-tokens.test.ts` stays.
3. **The wildcard theme keys are gone.** Tailwind v4 turns every `@theme` key
   into an arbitrary-value surface, so `bg-[#ff0000]` compiles no matter what the
   palette says. The `--font-*` and `--text-*` wildcard keys were removed so any
   `var(--anything)` no longer resolves; a stylesheet rule cannot police the rest
   because the surface belongs to Tailwind, not to this repository. The colour
   guard is a test; there is no build-time guard.
4. **Source guards stay only where no module can hold the rule.** The 404 skip
   target, the static figures (no count-up), the opaque header, the single arrow
   glyph and the "an outline restates its border and label on hover" rule are
   properties of markup or of a `cva` table, so they remain asserted at the
   source. Their assertions now point at constants where a constant exists.
5. **Card text links are components.** `CardTextLink` in `components/ui/link.tsx`
   owns the in-card "text with the one arrow" treatment; the six hand-composed
   copies are gone. The arrow must stay in that file, which is why the component
   lives there rather than beside the cards.

## Consequences

- Behaviour-preserving edits to a card or the header do not fail the build
  because a class string moved.
- A misspelt colour token is caught at test time instead of rendering nothing.
- The colour guard is a parser over source text; its step and keyword lists in
  `colour-rule.test.ts` need review whenever Tailwind adds a utility that shares
  a family name. It was proven to catch a hex literal, a palette utility and a
  misspelt token, and to pass clean source. That proof found a real hole: the
  scanner's pre-filter required a letter or digit after the family dash, so
  `text-[#ff0000]` never reached the classifier and scanned clean. The filter
  now admits any suffix, and a fixture test pins the three offending shapes so
  the scanner cannot regress silently.
- Adding a font or text theme key now needs a deliberate decision, because the
  wildcard keys no longer exist.
- #227 extended the same seam one layer further. The variant tables a suite
  asserts are exported records now (`buttonVariantClasses` in
  `components/ui/button.tsx`, `linkVariantClasses` in `link.tsx`, the market
  pill's `PILL_CLASS` in `market-selector.tsx`, the panel's classes in
  `lib/market-panel.ts`), and a page's `<main>` takes its skip target from
  `skipTarget(mainContentId)` in `lib/skip-target.ts`, so reformatting a
  component no longer moves a test result. Every guard still checking source —
  the 404 target's markup, the one arrow glyph, the opaque header, the static
  figures, the one transition, the colour and naming rules — now reads through
  one scanner, `src/lib/source-scan.ts` (`scan`, `offenders`, `readSource`,
  `exportedRecord`). The eight hand-rolled tree walks and the image guard's
  ninth are gone, and each guard's doc comment says what it still checks at
  source level and why.
