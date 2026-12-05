"use client";

import { useSyncExternalStore } from "react";

/**
 * The breakpoint the dialog cards switch at: `lg`, 64rem.
 *
 * The photograph viewers are two different things either side of it. A desktop
 * has room for a card — a stage, a sidebar, arrows and a caption. A phone does
 * not, and a card squeezed into 412 px is what left the photograph a sliver
 * between furniture. Below this width those viewers render the photograph
 * alone, so the decision has to be made in JavaScript rather than with `lg:`
 * utilities: the two presentations do not share a DOM tree, they share an
 * image.
 *
 * The server answers `false`, the narrow side. Nothing is mounted until a
 * visitor opens a photograph, so there is no markup to mismatch on hydration —
 * by the time anything renders, the browser has answered for itself.
 */
export const DESKTOP_QUERY = "(min-width: 64rem)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSnapshot() {
  return window.matchMedia(DESKTOP_QUERY).matches;
}

function getServerSnapshot() {
  return false;
}

export function useIsDesktop() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
