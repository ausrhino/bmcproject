/**
 * The header's shell values: the ones the shell test used to pin as bare class
 * strings inside `site-header.tsx`, plus the measurement that has to agree with
 * them.
 *
 * The logo scale and the menu type size live here so the header reads them
 * rather than repeating them, and so the drawer's condensed rows can be
 * derived from the same breakpoint the bar uses.
 */

/** The header logo's height on phones, stepping up at the `sm` breakpoint. */
export const LOGO_CLASS = "h-12 w-auto sm:h-16" as const;

/** The menu's type size, in the bar and in the drawer alike. */
export const NAV_TYPE_CLASS = "text-lg" as const;

/**
 * A drawer row. It wraps rather than running under the sheet edge, carries its
 * own padding as the tap target, and steps down from the bar's type size: a row
 * stands 32px where it stood 48px, taking about a quarter off the list.
 *
 * A wrapped entry such as "Structural, Mechanical & Piping" keeps its own
 * leading, so the rows still read apart without a gap on top. The section
 * breaks - headings and separators - stay at the bar's weight, since those are
 * the pause, not the rows.
 *
 * `DRAWER_ROW_CLASS` is pinned by `shell.test.ts` as the class a drawer row
 * wears; `MOBILE_NAV_ITEM_CLASS` in the header is that same string, so the
 * drawer and any other row drawn from this module cannot drift apart.
 */
export const DRAWER_ROW_CLASS =
  "h-auto w-full justify-start whitespace-normal py-1 text-left text-base" as const;

/** The name the header gives a drawer row: the policy, not a second string. */
export const MOBILE_NAV_ITEM_CLASS = DRAWER_ROW_CLASS;

/**
 * How far an in-page anchor has to clear the taller sticky header. Kept beside
 * the logo scale because it is the same measurement: change the logo's step and
 * this moves with it.
 */
export const STICKY_HEADER_CLEARANCE = "6.5rem" as const;
