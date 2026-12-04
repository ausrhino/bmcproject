# 0007 — White copy on the green outcome panel

Status: superseded on the fill by the 2026-12-04 revision below; the analysis stands as the record of the green panel

## Revision (2026-12-04) — the panel is now a quiet muted note

The client reviewed the green panel and read it as too loud: too bold against the column, with the brand mark floating in a light tile in the top-right corner. The panel no longer uses the statement green or white copy, so the 3.06:1 exception recorded below is withdrawn rather than carried forward.

- The fill is `--muted` (`#eef2f3`) with a `--border` hairline and no drop shadow. The border, not a shadow, keeps the edge against the page's `#f7f9f8`.
- "The outcome" drops to `text-xl` in `--link` (`#075d6b`). It is no longer the SectionHeading size, so it stops competing with "What we deliver".
- The paragraph stays `text-lg` in `--foreground` (`#122b30`). Both pairings on `--muted` clear body AA, so the site is back to a single standard with no recorded exception.
- The four-blade mark is removed from the panel. It is still carried decoratively on photographs and capability cards.
- The panel ends in a call to action: `ActionLink` with `variant="text"` and `arrow`, labelled "Contact us to get started", pointing at `/contact/`. It uses the one text-link treatment, so it reads as copy with an arrow rather than as a second button.
- `--outcome` and `--outcome-foreground` are retired from `:root` and from the theme block; `src/lib/design-tokens.test.ts` fails if either returns, and checks both new pairings at 4.5:1.

Status: accepted (2026-11-29, #161); extends the white-on-green exception in ADR 0005

## Context

The capability pages close their "What we deliver" column with the outcome panel. After the stamp treatment was reverted (#161), the client reviewed the deep-teal panel and asked for four changes: fill it with the statement green `#77A02E`, set "The outcome" at the same size as the "What we deliver" heading, let the paragraph run the full width of the panel, and add a drop shadow. White copy came with the fill rather than with instruction, so the panel is now white on green.

That pairing is measured, not assumed. It is the same 3.06:1 ADR 0005 recorded, but ADR 0005 scoped the exception to interaction states and button labels, and its rejection list is explicit that green is "the interaction state, never the rest fill". A static panel is a rest state, and its paragraph is ordinary body copy at `text-lg`, so the exception has to be extended on purpose rather than borrowed.

The available pairings on `#77A02E` are limited:

- White is 3.06:1. It clears the 3:1 large-text bar for the heading, and falls under the 4.5:1 body bar for the paragraph.
- The palette ink `#231f20` is 5.32:1 and would pass at any size.
- A deeper green, `#5c7c24`, carries white at 4.81:1 and would pass without any exception, but it is not the hex the client asked for.

## Decision

- Two tokens, declared once in `:root`: `--outcome` at `#77a02e` and `--outcome-foreground` at `#ffffff`. Nothing else consumes them, so the green stays out of the button rest states and out of running copy elsewhere on the site.
- The panel keeps the card radius and takes `shadow-lg shadow-overlay/25`, a shadow tinted with the existing overlay token rather than a black alpha.
- "The outcome" takes the SectionHeading size, `text-3xl font-semibold tracking-tight sm:text-4xl`, and stays an `h3` in the document outline.
- The paragraph runs `text-lg` with no `text-balance`, so it fills the panel's measure instead of balancing into a short block.
- `src/lib/design-tokens.test.ts` pins both sides of the pair and the 3.06 ratio, and keeps the 4.5:1 requirement for every other pairing in the system.

## Contrast

| Pairing | Ratio | Standing |
| --- | --- | --- |
| `#ffffff` on `#77a02e`, heading at `text-3xl`/`text-4xl` | 3.06:1 | AA large text |
| `#ffffff` on `#77a02e`, paragraph at `text-lg` | 3.06:1 | **recorded exception**, under body AA |
| `#231f20` on `#77a02e` | 5.32:1 | passes; rejected by the client |
| `#77a02e` against the page `#f7f9f8` | 2.90:1 | the shadow carries the edge |

The paragraph is the one place in the site where body copy sits under 4.5:1. The panel is the only surface that carries it, the copy is short and set at 18px against a flat fill with no photograph behind it, and the client chose white over both passing alternatives after seeing the fill.

## Consequences

- Reverting to a passing pairing is one token: `--outcome-foreground: #231f20` lands at 5.32:1, and `--outcome: #5c7c24` keeps white at 4.81:1.
- The exception now covers non-interactive copy, so ADR 0005's "never the rest fill" is narrowed rather than deleted: green is still not a button rest fill, and no other panel or block may adopt this pair without its own record.
- The heading and paragraph share a 3.06:1 ratio but not a standard: the heading qualifies as large text and the paragraph does not. Anyone enlarging or shortening the copy should check which side of that line it lands on.

## Amends

- **ADR 0005.** The white-on-green exception is extended from interaction states to the capability outcome panel's static copy. The decision table, the three button tiers and the rejection of green as a dark-band rest fill all stand unchanged.
- **ADR 0002.** The sentence-case rule stands; the panel's heading is "The outcome", not the stamp's uppercase legend that #161 removed.

## Rejected

- **Ink on the green.** It is 5.32:1 and needs no exception, but the client asked for white.
- **Raising the paragraph to 24px.** At `text-2xl` white would qualify as large text and clear the bar, but the panel would read as a pull quote and the size jump would compete with the heading.
- **`#5c7c24` as the fill.** White clears 4.81:1 with no exception, but it is a different green from the one the client specified and would make this panel the only place the site uses it as a surface.
