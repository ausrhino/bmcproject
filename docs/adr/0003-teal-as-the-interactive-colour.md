# 0003 — Teal returns as the interactive colour

Status: accepted (2026-11-27, #52); colour clause amended by ADR 0005 (2026-11-29, #151)

## Context

ADR 0002 moved action from teal to green after the November design review. The client has since asked for the site's original teal back, so the colour part of that decision is reversed while the rest of the design direction stands.

The pre-#14 token set is still in history, and because every component consumes semantic tokens the change is confined to `globals.css`, the contrast guard, the two browser-metadata files and the social image generator.

## Decision

- Teal `#00788A` is the interactive colour again: solid buttons, links, focus rings and selection. A solid teal button takes white text.
- The page returns to the faint teal-grey `#f7f9f8` with white cards. The hero, impact callout, footer and dark home cards return to deep teal `#06242b`, and the primary button inside a dark block is near-white, as it was before #14.
- Green is no longer an interface colour. It stays in the logo mark and in photography only.
- The pre-#14 light greys were green-tinted, so they are not restored literally: `--secondary`, `--muted`, `--accent` and the borders are re-tinted teal, leaving no green token.
- `--link` and `--overlay` did not exist before #14; they are set to `#075d6b` and `#06242b`.
- WCAG 2.2 AA is preserved by measurement rather than assumption: white on teal is 5.18:1, `--link` clears 4.5:1 on every light surface, and dark-section muted copy clears 4.5:1 even where a photograph washes the surface towards white. The old white-on-lime failure does not return because green is no longer used as a fill. The pre-#14 dark muted grey was too dark for that washed surface, so it is lightened.

## Supersedes

ADR 0002's colour decision only. Its typeface, arrow and numbering decisions still apply.

## Rejected

- **Keeping green for interaction next to teal**: two action colours, the same problem ADR 0002 avoided in the other direction.
- **Restoring the pre-#14 tints literally**: they were green-tinted, which contradicts the request to remove green from the interface.
- **Keeping ADR 0002's white page**: the tinted page belongs to the original look the client asked for.

## Amended

**2026-11-29, #151: green and moss return to the interface.** The client reviewed the 2026 statement's measured palette and asked for moss on the photographic bands and green as the interaction state. Teal still carries the action on white. Two claims above no longer hold: green is used as a fill again, and white on it measures 3.06:1, recorded as an accepted exception rather than avoided. See ADR 0005. *(The moss half was reversed the same day in #155: the dark-band action is white. ADR 0005 records both moves.)*
