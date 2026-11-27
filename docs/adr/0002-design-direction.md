# 0002 — White surfaces, green as the interactive cue, one typeface

Status: accepted (2026-11-27, #13)

## Context

The November design review reworked the visual system before the design-system tickets start. The site still carries the earlier direction: teal as the primary interactive colour, three typefaces, uppercase eyebrow labels, and numbered panels and steps. `CLAUDE.md` tells agents to build that system, so the review has to be recorded before it is implemented, or later tickets will keep reproducing it.

Two constraints shape the decision. The accessibility target is WCAG 2.2 AA across the site, so colour pairings are measured rather than assumed. And the display typeface depends on whether Monadelphous can share a web licence for Articulat CF (#12), so the face is the one part of the system that may still swap.

Measured: white text on lime `#78A22F` is about 3.0:1, which fails AA for normal text. Dark text on the same lime is about 5.0:1, which passes. Lime is therefore decorative only, never a surface for white text.

## Decision

- The page surface and the header are white. Cards sit on light grey to separate them; the page itself is never tinted.
- Green `#78A22F` is the interactive cue. Solid green buttons use dark text. Text links use a darker, contrast-safe green at 4.5:1 or better against white. Lime stays decorative: large marks, icons and fills.
- Copy is sentence case rather than uppercase, and body text uses tighter leading than the current default.
- One sans-serif family across the site: Articulat CF if Monadelphous can share a web licence, otherwise Instrument Sans. Archivo and IBM Plex Mono are removed; their roles fold into the one family.
- One arrow style, `→`, everywhere. A link that opens a new tab or downloads a file carries visually hidden screen-reader text saying so, instead of a different arrow.
- The green-curve motif from the logo replaces all panel and section numbering, including the How We Work steps. No `01`/`02` markers remain. *(The ornament was withdrawn, see the amendment below; the numbering stays retired.)*
- The accessibility target is WCAG 2.2 AA for every page and interactive state.

## Amendment

**2026-11-27, #48 and #50: the curve ornament is withdrawn.** The motif was built and shipped in #16, then removed: at the 19x16 px the site gave it, the logo's green blades rasterised to an unrecognisable blob, which read on the home page as a smudge above each card heading. Rendering it larger only helped marginally.

So the numbering is retired but nothing replaces it. Cards open straight on their heading, and section labels stand on their own. The curve is not used as an ornament anywhere; it belongs to the logo mark only.

## Rejected

- **Teal as the primary interactive colour**: it reads as informational beside the green brand mark, and the review wants green to carry action.
- **White text on lime**: about 3.0:1, which fails AA. Dark text on lime keeps the brand fill and passes at about 5.0:1.
- **Three typefaces** (Archivo, Instrument Sans, IBM Plex Mono): more voices than a single-brand marketing site needs, and the mono eyebrow labels force uppercase.
- **Uppercase eyebrows and labels**: harder to read and louder than the tone the client asked for.
- **Distinct arrows for new tabs and downloads**: ambiguous without text; screen-reader text states it unambiguously.
- **Numbered panels and steps**: numbers imply a sequence where some sections have none. Also **the logo's curve in their place**, once built: it did not read at the size the site used it, so the ornament was withdrawn rather than kept as a smudge.
