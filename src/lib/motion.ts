/**
 * The one transition the site documents: every interactive element moves on the
 * same duration and curve, so a hover reads the same on a card, a button, a
 * pill and the lightbox's arrows.
 *
 * This lives in a module rather than being typed into each className because it
 * was: the same class string sat at more than twenty sites, so the "one
 * transition" rule could only be upheld by a test grepping for it. Now the
 * cards import `MOTION`, and anything that hand-writes a different duration
 * beside it is a review comment in one place instead of a hunt across twenty.
 */
export const MOTION = "transition-all duration-300 ease-in-out" as const;

/** Any transition class a component may carry. */
export type MotionClass = typeof MOTION;
