/**
 * State helpers for the header's desktop dropdowns. Kept pure so the click and
 * focus rules can be tested without a DOM.
 */

/** How the open menu got opened. Click pins it open; hover and focus do not. */
export type MenuSource = "hover" | "focus" | "click";

/**
 * Which desktop menu is open, and what opened it. A null `open` always pairs
 * with a null `openedBy`, so `closeMenu` can reset both together.
 */
export type MenuState<T extends string = string> = {
  open: T | null;
  openedBy: MenuSource | null;
};

/** Open `menu` and record what opened it. */
export function openMenu<T extends string>(
  state: MenuState<T>,
  menu: T,
  source: MenuSource,
): MenuState<T> {
  return { open: menu, openedBy: source };
}

/**
 * The menu a trigger activation leaves open. A closed menu opens as a click. A
 * menu opened by hover or focus is pinned by that first click, so activating the
 * trigger explicitly keeps it open. Only a click-opened menu closes on the
 * second activation.
 */
export function toggleMenu<T extends string>(
  state: MenuState<T>,
  menu: T,
): MenuState<T> {
  if (state.open !== menu) {
    return { open: menu, openedBy: "click" };
  }
  if (state.openedBy === "click") {
    return { open: null, openedBy: null };
  }
  return { open: menu, openedBy: "click" };
}

/** Close `menu` only when it is the one that is open; a stale close is a no-op. */
export function closeMenu<T extends string>(
  state: MenuState<T>,
  menu: T,
): MenuState<T> {
  if (state.open !== menu) {
    return state;
  }
  return { open: null, openedBy: null };
}

/**
 * Whether a trigger receiving focus should open its menu. Only keyboard-visible
 * focus opens it, and never straight after Escape returned focus programmatically.
 */
export function shouldOpenOnFocus({
  focusVisible,
  suppressed,
}: {
  focusVisible: boolean;
  suppressed: boolean;
}): boolean {
  return focusVisible && !suppressed;
}
