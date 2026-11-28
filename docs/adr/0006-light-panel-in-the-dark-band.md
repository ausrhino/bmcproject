# 0006 — A light panel inside the dark band

Status: accepted (2026-11-29, #153)

## Context

The markets band lists seven sectors and, when one is pressed, adds the sector's line and its recent work. That panel has always been plain copy sitting on the photograph. The client asked for it to become a card with rounded corners and near-black copy, leaving the colour to be chosen on contrast.

The obstacle is the token model. Inside `.dark` every surface inverts: `--background` is `#06242b`, `--card` is `#0a3540`, `--foreground` is `#eaf3f3` and `--muted-foreground` is `#d8e7ea`. There is no light surface to borrow, so a light card either invents a second palette or needs its own context-independent tokens.

## Decision

- Four panel tokens, declared once in `:root` and inherited into `.dark` unchanged:

  | Token | Value | On the panel |
  | --- | --- | --- |
  | `--panel` | `#f7f9f8` | the card surface |
  | `--panel-foreground` | `#122b30` | heading, 15.42:1 |
  | `--panel-muted-foreground` | `#4f6469` | line and separators, 5.91:1 |
  | `--panel-link` | `#5c7c24` | recent-work links, 4.55:1 |

  `src/lib/design-tokens.test.ts` fails the build if any of them appears in the `.dark` block, so the card cannot quietly start inverting with the band.

- The card renders only when a sector is pinned. With nothing pinned the summary stays as plain copy on the photograph, inside the same reserved height (`lg:min-h-[11rem]`), so pressing a pill swaps words without moving the section.
- 12px corner via `rounded-[0.75rem]`. The theme derives its radius scale from `--radius: 0.3rem`, so `rounded-xl` lands at about 8.8px, which is too close to the 4px pills to read as a different object.
- Heading at 700, line and links at 500. Until now 700 existed only on the capability outcome panel and running copy was 400; the card is the first place those weights carry ordinary text, which the light surface can hold because the copy no longer competes with a photograph.
- The recent-work links move from `#77A02E` to `#5c7c24`.

## Contrast

| Pairing | Ratio | Standing |
| --- | --- | --- |
| Heading `#122b30` on the panel | 15.42:1 | AA |
| Line `#4f6469` on the panel | 5.91:1 | AA |
| Link `#5c7c24` on the panel | 4.55:1 | AA |
| Panel against the band | 15.34:1 | reads as an object |
| `#77A02E` link on the panel | 2.90:1 | rejected |
| Green link on a moss panel | 1.60:1 | rejected with the moss option |
| `#77A02E` link on the band, before this | 5.29:1 | superseded, see below |

## Consequences

- `--link-project` retires, along with its guard. It existed only to put the client's green on the band, where it was 5.29:1 on the deep teal and 2.55:1 where the photograph washes the surface to `#3e565b`. On the card the same green is 2.90:1, so the links take the deeper step that already existed as the white-on-green fallback in ADR 0005.
- Any future light surface inside a dark band uses the panel set rather than a fourth card treatment. That is the point of declaring them in `:root`.
- The card is a near-white block on a photograph. It separates at 15.34:1, but if the artwork behind the band changes, re-check the card's edge rather than assuming it.
- The card carries the first 700/500 running copy in the system. If that weight spreads to other surfaces, it stops meaning "the panel is the important thing here".

## Rejected

- **A moss card**, using the token already in place. Copy on moss is 8.50:1 and needs no new tokens, but the green links would sit at 1.60:1 and have to become ink, and a moss card directly beneath a moss pressed pill merges control and result into one object.
- **A translucent or frosted card.** The effective surface would depend on the photograph, so the link contrast drifts; at 85 per cent white over the band the deeper green drops below 4.5:1.
- **Leaving the links on the band in `#77A02E`.** It keeps the exact green the client chose and measures 5.29:1 there, but it splits the panel into a card and a floating line, and the brightest parts of the photograph take that green to 2.55:1.
- **`rounded-xl`.** About 8.8px in this theme, close enough to the pills that the card reads as a large button.
