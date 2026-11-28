# 0004 — Three button tiers with token-driven hovers

Status: accepted (2026-11-28); amended by ADR 0005 (2026-11-29, #151)

## Context

The button primitive carried two variants, and its hover states were expressed as opacity modifiers: `hover:bg-primary/90` on the solid fill and a full invert to `--link` on the outline. Two consequences followed.

The opacity hover has no fixed value. On a white card the near-solid teal shifts by a hair, and inside `.dark` the near-white primary at 90% composited over `#06242b` barely moves, so the button reads as having no hover at all. The outline inverted to `--link`, which is the dark contrast-safe teal on light surfaces and the bright `#57b6c6` on dark ones, so one variant produced a heavy dark fill in the page body and a luminous cyan fill in the hero. Sizes, radius, the arrow and the focus ring were already consistent and are not the problem.

Beneath that, links and buttons shared a single undifferentiated set: a band could carry a primary, an outline and a text action without anything saying which role each played.

## Decision

Three tiers, defined once in `src/components/ui/button.tsx` and routed by `ActionLink`:

- **Primary** is the band's main action: solid `--primary` fill with `--primary-foreground`. Hover fills `--primary-hover`.
- **Secondary** is the accompanying action: transparent with a `--link` border and label. Hover fills `--secondary-hover`; border and label are unchanged.
- **Tertiary** is a quiet action: `--link` label, no chrome, underline and the one arrow nudge on hover. Its compound variant drops the size padding so it sits on the copy's baseline.

Hover fills are tokens, not opacity maths, declared in `:root` and `.dark`:

| Token | Light | Dark |
| --- | --- | --- |
| `--primary-hover` | `#00626f` | `#d8e7ea` |
| `--secondary-hover` | `#e1eced` | `#10363e` |

Inside `.dark` the tiers resolve to the near-white primary that ADR 0003 established, with a hover that deepens toward the surface instead of brightening. The labels were measured, not assumed: white on the light primary hover is 7.06:1, the deep-teal label on the dark primary hover is 10.7:1, and `--link` clears 5.58:1 on the dark secondary hover and 6.27:1 on the light one. `src/lib/design-tokens.test.ts` fails the build if any of those drop below 4.5:1, and `src/lib/interaction-system.test.ts` fails it if a button fill returns to an opacity modifier.

## Rejected

- **Keeping opacity hovers**: the visible step depends on what sits behind the button, which is exactly why the dark primary felt inert.
- **A teal primary inside dark blocks**: `#00788a` against `#06242b` is only 3.13:1 as a boundary, and a photograph washed to 30% takes it lower still. ADR 0003's near-white primary stays.
- **Secondary as a full invert on hover**: filling with `--link` reads as a dark button in the page body and a bright cyan one in the hero, which is the inconsistency this replaces.
- **A fourth "ghost" or "link" variant**: `ghost` and `link` were retired earlier; the tertiary tier covers in-card and end-of-band actions, and navigation links keep their own treatments.

## Follow-up

The market chips in `market-selector.tsx` still carry their own neutral pill styling. They move onto the secondary pair, with the pressed state on primary, in the ticket that maps each surface onto a tier. *(Done for the hover in #151: the unpressed pill reads the secondary hover tokens, and the pressed pill already used primary.)*

## Amended

**2026-11-29, #151: the secondary hover restates its label and border, and the filled tiers are semibold.** Once the outline fills with the statement green, leaving the teal or cyan label and border on it measured under 4.5:1, so the hover now carries `--secondary-hover-foreground` and `--secondary-hover-border` alongside `--secondary-hover`. Primary and secondary labels move to 600; tertiary keeps the body weight so it still reads as copy with an arrow. The token-step principle in this ADR is unchanged, and the hover table above is superseded by ADR 0005's colour table.
