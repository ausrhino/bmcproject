# 0014 - A page section is a module, not a page

- Status: accepted
- Date: 2026-12-05
- Tickets: #226

## Context

ADR 0008 moved the one transition, the header's measurements and the colour rule
into modules, and ADR 0010 did the same for navigation. The page *body* was the
next layer of the same problem: `SectionHeading` and `Container` were shared,
but the section that composes them was not. Eleven route pages typed the same
padding string by hand, re-named the same teal band, rebuilt the same
heading/action row, and wrote the same hover-card shell at a dozen call sites.
The How We Work step grid sat byte-for-byte in two pages, and the careers and
contact stat strips were hand-built copies of each other.

None of that was wrong on any one page. It was wrong as a system: a change to a
card's hover, a band's padding or a strip's divider had to be found and repeated,
and the pages drifted among themselves (the same card carried `shadow-lg` on one
page, `shadow-xl` on another).

## Decision

1. **`PageSection` owns the section.** `src/components/page-section.tsx` exports
   `PageSection({ tone, spacing, heading, lead, action, children })`. `tone`
   covers the page surface, the white card and the `dark` band; `spacing` picks
   a step of `PAD_SCALES`, the one vocabulary of paddings the pages used to
   type. The `flex flex-wrap items-end justify-between gap-6` heading/action row
   is written once, in the module. A page that needs a different frame brings
   its own `className` for the content column and `sectionClassName` for the
   band's border, but it no longer writes a section or its padding.
2. **`ImageCard` owns the hover shell.** `src/components/image-card.tsx` exports
   the border, radius, lift, hover border, `MOTION` and one of four named shadow
   tiers (`xs`, `sm`, `xl`, `testimonial`), with `hover="self" | "group"` for a
   card that is its own control or a card inside a card link. The shadow tiers
   are deliberately kept: the cards varied by content and that hierarchy is real.
3. **`HowWeWorkSteps` owns the five-step grid.** It reads `howWeWork` from
   `data/site.ts`; home and how-we-work both render it. A step carries no number.
4. **`StatStrip` owns the divided figure row.** `{ stats, divider, size, label }`;
   careers and contact render through it. The figure *values* stay where they
   are until #231 gives them a home in `claims.ts`.
5. **The rhythm is clipped horizontally, never vertically.** A band clips at the
   viewport width so a photograph can bleed past the content column. The clip is
   `overflow-x-hidden` on purpose: a vertical clip would make the band the scroll
   port for a card's `scroll-mt` anchor and would swallow a card margin, changing
   the page height. The old wrapper-`div` clip did both; the card grids that can
   hold an in-page anchor therefore render through `PageSection` without a
   vertical clip.
6. **The seam has a guard.** `src/lib/page-section.test.ts` fails if a route page
   opens a bare `<section>`, re-types a section's padding, re-types the
   heading/action row or the step grid, hand-types the hover lift, drops a hover
   card out of `ImageCard`, or hand-builds a figure strip. It reads source, the
   way ADR 0008's suites do, because the point is to catch drift, not to
   screenshot it.

## Consequences

- Deleting `PageSection` makes the padding/band/grid rhythm reappear in eleven
  pages; deleting `HowWeWorkSteps` makes the step grid reappear in two. The
  modules are load-bearing, not decoration.
- The output is unchanged visually: the comparison against the `dev` build shows
  no section or card class change other than the intended unification (the
  heading/action row is now on the heading everywhere, the card shadow is a
  named tier) and the deliberate band reuse (`dark` now paints the blueprint
  texture, which has no visible effect on the ink surface; `loose` replaces the
  ad-hoc `py-16 sm:py-20`).
- A new section is a `PageSection` with a tone and a spacing step, not a block of
  markup to copy. Adding a page cannot reintroduce the drift silently.
- #227's design-rule tests can assert against these modules instead of grepping
  for class strings; #231 can move the stat arrays into `claims.ts` and
  `StatStrip`'s call sites do not change.
