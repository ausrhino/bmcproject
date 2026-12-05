# 0005 — Moss for the dark bands, green for interaction

Status: accepted (2026-11-29, #151); the dark-band action amended to white by #155

## Context

ADR 0003 put teal back in charge of interaction and removed green from the interface. That held while every action was either teal on white or near-white on deep teal. The client has since reviewed the colours the 2026 capability statement actually ships with and asked for the buttons on the photographic bands to carry the brand's own green, with a hover that reads as a deliberate press rather than a tint shift.

The statement uses moss as flat panels behind ink copy and a teal heading (pages 2, 5, 15, 20, 22 and 23) and green for the cover swash and large headings. Neither was designed as a button, so the split is decided by measurement rather than by taste:

- Moss on white is 1.92:1, below the 3:1 a control's boundary needs (WCAG 1.4.11). It cannot be a button on a light surface.
- Moss against the deep-teal band is 8.45:1, against a dark card 6.86:1, and against the worst surface the site can produce (a photograph at 30 per cent over the band, resolving to `#51666B`) it still clears at 3.16:1.
- Green inverts the problem. As a fill it separates from both the page and the band, so it works as an interaction state everywhere, but only white labels it legibly, and white on it is 3.06:1.

## Decision

The action colour is chosen by surface, and the interaction colour is one colour everywhere.

| Surface and tier | Rest | Hover and press |
| --- | --- | --- |
| Dark primary (hero, Our story, CTA banners, pressed market pill) | `#a9c398` fill, `#231f20` label | `#ffffff` fill, `#231f20` label |
| Dark secondary (outline) | transparent, `#57b6c6` border and label | `#77a02e` fill, border and `#ffffff` label |
| Light primary (header, page CTAs) | `#00788a` fill, `#ffffff` label | `#77a02e` fill, `#ffffff` label |
| Light secondary (outline) | transparent, `#075d6b` border and label | `#77a02e` fill, border and `#ffffff` label |
| Market pill, unpressed | translucent glass, ink label, cyan icon | `#77a02e` fill, border, white label and white icon |

- Primary and secondary labels are semibold. Tertiary stays at the body weight, because it is copy with the arrow rather than a control with chrome.
- The secondary hover now restates its border and label as well as its fill. An outline that fills while keeping a teal or cyan label measured under 4.5:1, so the fill brings its own label with it.
- The green is `#77a02e`, the value measured from the statement. The brand guideline's `#78a22f` is one 8-bit step away and the colour brief advises keeping the website value where they differ; because green had no interface token before this change, the value the client approved is the one shipped. Moving to `#78a22f` is a one-token change and moves the white label from 3.06:1 to 3.00:1.

## Contrast

| Pairing | Ratio | Standing |
| --- | --- | --- |
| `#231f20` on moss, dark rest | 8.50:1 | AA |
| `#231f20` on the white dark hover | 16.30:1 | AA |
| Moss against the deep-teal band | 8.45:1 | boundary |
| Moss against a 30%-washed photograph | 3.16:1 | boundary, just |
| `#ffffff` on `#77a02e`, every interaction state | 3.06:1 | **recorded exception** |
| `#77a02e` against a washed photograph, dark outline hover | 1.98:1 | boundary, below 3:1 |
| White on teal, light primary | 5.18:1 | AA |
| `#075d6b` on white, light outline rest | 7.53:1 | AA |
| `#77a02e` recent-work link on the dark band | 5.29:1 | superseded, ADR 0006 |
| `#77a02e` recent-work link on a washed photograph | 2.55:1 | superseded, ADR 0006 |

The exception is the one deliberate break from the WCAG 2.2 AA target this repository sets. The client saw the interaction and chose white over the near-black label that would have measured 5.32:1. `src/lib/palette.ts` records the palette and `src/lib/design-tokens.test.ts` pins 3.06 for the three green states so the number cannot drift, and still requires 4.5:1 for every other pairing in the system.

The dark outline's 1.98:1 boundary only arises where a photograph is washed toward white behind the button, and the fill still carries white text; the practical effect is that the hovered outline softens into a bright image rather than disappearing.

## Consequences

- Every surface changes at once, because the change is confined to the token block and the button primitive. No page or component outside `globals.css`, `button.tsx` and the pressed market pill needed an edit.
- The header's mobile menu trigger is a secondary, so it now flashes the green fill with a white icon on a light header. Consistent with the tier, worth a look on a real device.
- The pressed market pill reads its own pair, `--pill-active` / `--pill-active-foreground` (moss with the palette ink), and the unpressed hover reads the secondary hover tokens rather than its own translucent wash, so the band carries the same green as every other control. The icon follows the label to white on hover. *(The pill pair arrived in #155, when the band's action stopped being moss.)*
- The three recent-work links under the strip take the same green through `--link-project`, which resolves to the contrast-safe teal outside `.dark` so the token can never become green text on white. Against the band they measure 5.29:1; a photograph washed 30 per cent toward white takes the band to `#3e565b`, where the green falls to 2.55:1 against the cyan's 3.32:1 on the same worst case. The photograph behind that copy is dark in practice, but this is now the weakest text pairing in the system and the first thing to revisit if the artwork changes. *(Superseded by ADR 0006: the links moved onto the light panel at `#5c7c24`, and `--link-project` is retired.)*
- Reverting is one commit, and switching the exception to a passing value is one token: `#5c7c24`, where white measures 4.81:1.
- The four option sheets the decision was taken from are kept at `.docs/brand/button-colour-options.html`, beside the colour brief. They show the rejected treatments and their measured ratios; the tokens and this ADR decide if the two ever disagree.

## Amends

- **ADR 0003.** Green and moss return to the interface, with the division of labour above. ADR 0003's statement that "the old white-on-lime failure does not return because green is no longer used as a fill" is superseded: green is used as a fill again, and white on it is a known 3.06:1.
- **ADR 0004.** The secondary hover is no longer fill-only; it restates its label and border. The token-step principle stands.

## Rejected

- **Green as the dark-band primary.** `#77a02e` against a washed photograph is 1.98:1, so the button edge sinks into the image before it is even hovered.
- **Moss as a bare fill on white.** 1.92:1 against the page, below the control boundary. On light surfaces teal stays.
- **A near-black label on the green.** It measures 5.32:1 and passes; the client chose white after seeing both.
- **A fourth moss-only variant.** It would have left the home page and the rest of the site with two different dark-band action colours, which is what three tiers exist to prevent.
- **Darkening the hover to `#5c7c24`.** It keeps white at 4.81:1 and needs no exception, but it is not the hex the client specified. Recorded as the fallback rather than the decision.

## Amended

**2026-11-29, #155: the dark-band action is white, and moss moves to the pill.** The client asked for "Discuss your project", "Our story" and the CTA banners to sit as a white fill and turn green on hover and press. Inside `.dark`, `--primary` is therefore `#ffffff` carrying `#231f20`, and `--primary-hover` is `#77a02e` with `--primary-hover-foreground` white. The decision table above no longer describes the dark primary; everything else in it stands. Moss survives as `--pill-active` / `--pill-active-foreground` on the pressed market pill, where it marks the sector being shown rather than the action to take. The white-on-green exception now covers one more state, and `design-tokens.test.ts` pins it in the same place. The "green as the dark-band primary" rejection below still applies: green is the interaction state, never the rest fill.

- **Rejected:** keeping moss on the hero and applying white only to the CTA banners. Two dark-band action colours on one site is the problem the three tiers exist to prevent.

**2026-11-29, #161: the exception reaches one static panel.** The capability outcome panel fills with `#77a02e` and carries white copy, so the 3.06:1 pairing now covers a rest state and a `text-lg` paragraph as well as the button labels. ADR 0007 decides that, pins it, and keeps green out of every other rest fill; nothing in the decision table above changes.
