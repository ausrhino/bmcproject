# 0002 — White surfaces, green as the interactive cue, one typeface

Status: accepted (2026-11-27, #13); colour decision superseded by ADR 0003 (2026-11-27, #52)

## Context

The November design review reworked the visual system before the design-system tickets start. The site still carries the earlier direction: teal as the primary interactive colour, three typefaces, uppercase eyebrow labels, and numbered panels and steps. `CLAUDE.md` tells agents to build that system, so the review has to be recorded before it is implemented, or later tickets will keep reproducing it.

Two constraints shape the decision. The accessibility target is WCAG 2.2 AA across the site, so colour pairings are measured rather than assumed. And the display typeface depends on whether Monadelphous can share a web licence for Articulat CF (#12), so the face is the one part of the system that may still swap.

Measured: white text on lime `#78A22F` is about 3.0:1, which fails AA for normal text. Dark text on the same lime is about 5.0:1, which passes. Lime is therefore decorative only, never a surface for white text.

## Decision

- The page surface and the header are white. Cards sit on light grey to separate them; the page itself is never tinted. *(Superseded by ADR 0003: the page returns to a faint teal-grey with white cards.)*
- Green `#78A22F` is the interactive cue. Solid green buttons use dark text. Text links use a darker, contrast-safe green at 4.5:1 or better against white. Lime stays decorative: large marks, icons and fills. *(Superseded by ADR 0003: teal carries interaction, and green is no longer a UI colour.)*
- Copy is sentence case rather than uppercase, and body text uses tighter leading than the current default.
- One sans-serif family across the site: Articulat CF if Monadelphous can share a web licence, otherwise Instrument Sans. Archivo and IBM Plex Mono are removed; their roles fold into the one family.
- One arrow style, `→`, everywhere. A link that opens a new tab or downloads a file carries visually hidden screen-reader text saying so, instead of a different arrow.
- The green-curve motif from the logo replaces all panel and section numbering, including the How We Work steps. No `01`/`02` markers remain. *(The ornament was withdrawn, see the amendment below; the numbering stays retired.)*
- The accessibility target is WCAG 2.2 AA for every page and interactive state.

## Amendment

**2026-11-27, #48 and #50: the curve ornament is withdrawn.** The motif was built and shipped in #16, then removed: at the 19x16 px the site gave it, the logo's green blades rasterised to an unrecognisable blob, which read on the home page as a smudge above each card heading. Rendering it larger only helped marginally.

So the numbering is retired but nothing replaces it. Cards open straight on their heading, and section labels stand on their own. The curve is not used as an ornament anywhere; it belongs to the logo mark only.

**2026-11-28, #140: the full mark returns, on the capability cards.** The ornament withdrawn in #50 was a single green blade at 19x16 px, which rasterised to a smudge. The client's mockup instead places the complete four-blade mark, in brand colour, at 48 px in the bottom-right of each capability card, closing the row that carries "View capability". At that size it reads as the logo rather than as an ornament, and it does not reintroduce the retired numbering. The rule is narrowed, not overturned: the curve is never used as an ornament, and the full mark may appear decoratively at no less than 40 px, on the capability cards only. It is decorative there, so it carries an empty `alt` — the card is one link, and a description would be appended to that link's accessible name.

**2026-11-29, #159: the mark reaches the project photographs, and the lockup names the projects page.** The client's mockup for `/projects/` places the four-blade mark in the top-right corner of each project photograph, opposite the market badge, at 40 px over the image with a soft shadow so it holds on light and dark photography; the lightbox repeats it on the enlarged photo. The same mockup sets the primary lockup at the right of the "Recent and ongoing works" heading, hidden below `sm` so a phone keeps the heading at full width. Both are decorative: the zoom button carries the card's name, and the header and footer already name the business. "On the capability cards only" is therefore now "on the capability cards and the project photographs", at the same 40 px floor. The lockup is a brand statement rather than the single-blade ornament the earlier amendments withdrew, so it does not reopen the numbering question.

**2026-11-29, #162: the mark closes the recent-works images.** The client's mockup places the four-blade mark in the bottom-right of each tile in the "Recent works in the field" gallery on the capability pages, sitting on the caption scrim beside the image name at 40 px, so the gallery ends on the brand the way the capability cards and project photographs do. It is decorative: the tile's zoom button carries the caption, so the mark takes an empty `alt`. The caption reserves the corner rather than running under it. The permitted placements are now the capability cards, the project photographs, the capability outcome panel and these gallery tiles, all at the 40 px floor.

**2026-11-29, #164: the mark and the zoom pill trade corners on the project cards.** The client asked for the "View image" pill and the mark to swap places. On the project card photograph the pill now takes the top-right, opposite the market badge, and the mark closes the bottom-right over the caption scrim, where it no longer has to lean on its drop shadow to hold against bright sky. That is the arrangement the recent-works tiles already use, so the projects page and the capability galleries now agree. The lightbox has no pill to trade with and keeps the mark in the top-right of the enlarged photo, as #159 placed it. The permitted placements and the 40 px floor are unchanged.

**2026-11-27, #52: the colour decision is reversed.** The client asked for the original teal back. Teal is the interactive colour again, the page and dark sections return to their earlier teal treatment, and green leaves the interface. See ADR 0003. Everything else in this ADR, including the one typeface, the single arrow and the retired numbering, remains in force.

## Rejected

- **Teal as the primary interactive colour**: it reads as informational beside the green brand mark, and the review wants green to carry action.
- **White text on lime**: about 3.0:1, which fails AA. Dark text on lime keeps the brand fill and passes at about 5.0:1.
- **Three typefaces** (Archivo, Instrument Sans, IBM Plex Mono): more voices than a single-brand marketing site needs, and the mono eyebrow labels force uppercase.
- **Uppercase eyebrows and labels**: harder to read and louder than the tone the client asked for.
- **Distinct arrows for new tabs and downloads**: ambiguous without text; screen-reader text states it unambiguously.
- **Numbered panels and steps**: numbers imply a sequence where some sections have none. Also **the logo's curve in their place**, once built: it did not read at the size the site used it, so the ornament was withdrawn rather than kept as a smudge.
