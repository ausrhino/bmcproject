import type { HTMLAttributes } from "react";

/**
 * The one place a page's `<main>` becomes the skip link's target.
 *
 * The layout's skip link points at `mainContentId`, and every route's `<main>`
 * has to be that target, focusable so the jump moves keyboard focus into the
 * page and not just the scroll position. The id and `tabIndex` were typed into
 * each page, and the guard that kept them in step could only match the markup
 * string. They live here instead: a page spreads `skipTarget()` onto its
 * `<main>`, and `shell.test.ts` asserts the attribute object a `<main>` is
 * rendered with, not the order of the attributes in the file.
 */
export function skipTarget(
  id: string,
): Pick<HTMLAttributes<HTMLElement>, "id" | "tabIndex"> {
  return { id, tabIndex: -1 };
}
