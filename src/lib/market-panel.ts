/**
 * The markets panel's surface, drawn from the `--panel` token set (ADR 0006).
 *
 * The card sits inside `.dark`, so anything borrowed from the band would invert
 * with it. These are the classes that keep it a light island: its own surface,
 * its own link colour, and the 12px corner the design picked rather than a
 * theme radius step. `interaction-system.test.ts` asserts the card wears them
 * as a component constant, so a markdown file can no longer change the panel.
 */
export const MARKET_PANEL_CLASS =
  "rounded-[0.75rem] bg-panel px-6 py-6 text-panel-foreground shadow-lg shadow-overlay/30 sm:px-7" as const;

/** The panel link's colour: the panel's own green, never the band's link token. */
export const MARKET_PANEL_LINK_CLASS = "text-panel-link" as const;
