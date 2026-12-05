/**
 * The token system's public contract, as data rather than as a comment.
 *
 * A component says what a surface *is* — `text-link`, `bg-primary` — and the
 * stylesheet's `@theme` resolves that word to a CSS variable. This list is the
 * vocabulary those words may use. `src/lib/colour-rule.test.ts` checks it
 * against the theme and against every colour class the source writes, so a
 * misspelt token fails a test instead of rendering as an invisible colour.
 */

/** The palette surfaces and marks every component may name. */
export const tokenNames = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "primary",
  "primary-foreground",
  "primary-hover",
  "primary-hover-foreground",
  "secondary",
  "secondary-foreground",
  "secondary-hover",
  "secondary-hover-foreground",
  "secondary-hover-border",
  "muted",
  "muted-foreground",
  "accent",
  "accent-foreground",
  "destructive",
  "destructive-foreground",
  "border",
  "input",
  "ring",
  "link",
  "highlight",
  "highlight-foreground",
  "overlay",
  "overlay-foreground",
  "pill-active",
  "pill-active-foreground",
  "panel",
  "panel-foreground",
  "panel-muted-foreground",
  "panel-link",
] as const;

export type TokenName = (typeof tokenNames)[number];

/** The custom properties the stylesheet declares for these names. */
export const tokenProperties = [...tokenNames].sort() as string[];

export type ColourVocabulary = {
  /** `text`, `bg`, `border` … every utility family the palette may fill. */
  families: string[];
  /** Classes that carry the palette name, e.g. `text-link`. */
  classNames: string[];
};

/**
 * The colour vocabulary: one class per (family, token). `text-link` is a class
 * here because `text-*` is the family a link label uses; there is no separate
 * "link-foreground" family to get wrong.
 */
export function colourVocabulary(): ColourVocabulary {
  const families = [
    "bg",
    "text",
    "border",
    "ring",
    "outline",
    "fill",
    "stroke",
    "from",
    "via",
    "to",
    "shadow",
    "decoration",
    "divide",
    "placeholder",
    "caret",
    "accent",
  ];
  return {
    families,
    classNames: families.flatMap((family) => tokenNames.map((token) => `${family}-${token}`)),
  };
}
