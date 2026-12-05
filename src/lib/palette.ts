import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { colourVocabulary, tokenNames, type TokenName } from "./tokens.ts";

/**
 * One concept in one module: the palette, whether a colour class is legal, and
 * whether a pair of colours is readable.
 *
 * The stylesheet (`src/app/globals.css`) is the source of truth for values; the
 * token list in `./tokens.ts` is the vocabulary of names. This module reads the
 * stylesheet once, then answers the two questions the design rules keep asking:
 * "does this class name the palette?" (`resolveColourClass`) and "does this pair
 * clear WCAG AA?" (`contrast`). The guards in `colour-rule.test.ts` and
 * `design-tokens.test.ts` import it; neither reads the stylesheet itself, so a
 * token change needs no edit in a test.
 */

/** The stylesheet, read once per process. Tests run from the repository root. */
const STYLESHEET = fileURLToPath(new URL("../app/globals.css", import.meta.url));

/**
 * The agreed brand palette's variable names, declared once in `:root`. This
 * module is the one place that states them, so every other use reads here.
 */
export const PALETTE_PROPERTIES = {
  teal: "--palette-teal",
  green: "--palette-green",
  moss: "--palette-moss",
  ink: "--palette-ink",
  white: "--palette-white",
} as const;

export type PaletteName = keyof typeof PALETTE_PROPERTIES;

/**
 * The brand palette's roles: teal is the action on white, green the interaction
 * state, moss the pressed pill, and the ink and white carry their labels.
 */
export type Palette = Record<PaletteName, string>;

/**
 * The bare steps and keywords that sit in a colour utility family without
 * naming a colour. `border-y` is a side, `text-balance` a wrapping mode,
 * `bg-cover` a sizing keyword; none may be mistaken for an illegal fill. An
 * offset or stop written as a number (`ring-offset-2`, `from-0%`) reaches the
 * same answer through the numeric test in `suffixIsColour`.
 */
export const STEPS: ReadonlySet<string> = new Set([
  "px", "full", "none", "auto", "reverse", "inherit", "current", "transparent",
  "solid", "dashed", "dotted", "double", "hidden", "wrap", "nowrap", "balance",
  "pretty", "clip", "ellipsis", "center", "start", "end", "left", "right",
  "cover", "contain", "fixed", "local", "repeat", "no-repeat",
  "xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl",
  "8xl", "9xl", "t", "r", "b", "l", "s", "e", "x", "y", "blueprint",
  "linear", "radial", "conic", "fancy", "inset", "to",
]);

/** A side-and-weight step in a colour family, e.g. `border-l-2`. */
export const STEP_PATTERN = /^[trblxyse]-\d+$/;

/**
 * The steps that Tailwind writes as two words: a ring inset and offset
 * (`ring-inset`, `ring-offset-2`) and a gradient's kind (`bg-linear-to-b`).
 * A set rather than a pattern so its entries stay plain words: the palette is
 * read by the scanner it answers to.
 */
export const STEPS_IN_FAMILY: ReadonlySet<string> = new Set([
  "inset",
  "offset-x",
  "offset-y",
  "linear",
  "radial",
  "conic",
]);

/**
 * The named shadow steps, which sit in the `shadow-` family but fill with black
 * rather than with a palette token.
 */
export const SHADOWS: ReadonlySet<string> = new Set([
  "sm", "md", "lg", "xl", "2xl", "xs", "inner",
]);

/**
 * The `bg-*` keywords that are textures rather than colours. `bg-blueprint` and
 * `bg-dotgrid` paint a background image over whatever fill sits under them, so
 * they name no colour; `bg-image` is tailwind-merge's group name for them in
 * `lib/utils.ts`, not a class at all.
 */
const BACKGROUND_TEXTURES: ReadonlySet<string> = new Set(["blueprint", "dotgrid", "image"]);

/** One block of custom properties from the stylesheet, keyed without the `--`. */
export type PaletteSection = ReadonlyMap<string, string>;

/** The custom properties a selector declares, keyed without the leading `--`. */
function selectorBlock(stylesheet: string, selector: string): PaletteSection {
  const match = stylesheet.match(
    new RegExp(`${selector.replace(".", "\\.")}\\s*\\{([\\s\\S]*?)\\n\\}`),
  );
  if (!match) throw new Error(`globals.css declares ${selector}`);
  return new Map(
    [...match[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((entry) => [
      entry[1],
      entry[2].trim(),
    ]),
  );
}

export type PaletteSections = {
  /** The stylesheet's text, for the few guards that assert on a whole rule. */
  stylesheet: string;
  /** The agreed brand palette, resolved from its variables. */
  palette: Palette;
  /** The light surface: `:root`. */
  light: PaletteSection;
  /** The dark band: `.dark`. */
  dark: PaletteSection;
  /** The `--color-*` keys the `@theme` block declares: the class vocabulary. */
  theme: ReadonlySet<string>;
};

/** Parses the stylesheet once into the sections every colour guard reads. */
export function paletteSections(
  stylesheet: string = readFileSync(STYLESHEET, "utf8"),
): PaletteSections {
  const light = selectorBlock(stylesheet, ":root");
  const palette = Object.fromEntries(
    (Object.keys(PALETTE_PROPERTIES) as PaletteName[]).map((name) => {
      const property = PALETTE_PROPERTIES[name];
      const value = light.get(property.slice(2));
      if (!value) throw new Error(`globals.css declares ${property}`);
      return [name, value];
    }),
  ) as Palette;
  return {
    stylesheet,
    palette,
    light,
    dark: selectorBlock(stylesheet, ".dark"),
    theme: new Set([...stylesheet.matchAll(/--color-([\w-]+):/g)].map((match) => match[1])),
  };
}

/** A colour class with its variant prefixes stripped, e.g. `md:text-link`. */
function bare(candidate: string): string {
  return candidate.slice(candidate.lastIndexOf(":") + 1);
}

/** The colour family a class fills, or `null` when no family opens it. */
function familyOf(candidate: string): string | null {
  const name = bare(candidate);
  return (
    colourVocabulary().families.find((family) => name.startsWith(`${family}-`)) ?? null
  );
}

/** The part of a class after its family dash, e.g. `link/50` for `text-link/50`. */
function suffixOf(candidate: string, family: string): string {
  return bare(candidate).slice(family.length + 1);
}

/** True when a suffix is neither a token nor a step, so it would fill a colour. */
function suffixIsColour(suffix: string, family: string): boolean {
  if (family === "shadow" && SHADOWS.has(suffix)) return false;
  // A gradient names its kind and direction as steps, e.g. `linear-to-b`: a
  // suffix is a step when every dash-separated part is a known step or number.
  const parts = suffix.split("-");
  const step =
    STEPS.has(suffix) ||
    STEP_PATTERN.test(suffix) ||
    STEPS_IN_FAMILY.has(suffix) ||
    parts.every((part) => STEPS.has(part) || STEPS_IN_FAMILY.has(part) || /^\d+$/.test(part));
  return !step && !/^\d+(?:\.\d+)?$/.test(suffix) && !/^\d+%$/.test(suffix);
}

/** What a colour class turns out to be: a palette token, a step, or a literal. */
export type ColourClass =
  | { kind: "token"; token: TokenName }
  | { kind: "step" }
  | { kind: "illegal" };

/**
 * Classifies one class against the palette. A class outside every colour family
 * is a step. Inside one, a palette token — with an optional opacity modifier
 * such as `/50` — is a token; a step or keyword is a step; anything else, a hex
 * literal, a Tailwind palette utility or a misspelt token, is illegal.
 */
export function resolveColourClass(cls: string): ColourClass {
  const family = familyOf(cls);
  if (!family) return { kind: "step" };
  const suffix = suffixOf(cls, family);
  // `ring-*` shares its family with the ring width, inset and offset steps.
  if (family === "ring" && /^(?:inset|offset)(?:-|$)/.test(suffix)) return { kind: "step" };
  // `bg-*` shares its family with the band textures, which name no colour.
  if (family === "bg" && BACKGROUND_TEXTURES.has(suffix)) return { kind: "step" };
  const token = suffix.split("/")[0];
  const modifier = suffix.includes("/") ? suffix.slice(suffix.indexOf("/") + 1) : null;
  const isToken =
    (tokenNames as readonly string[]).includes(token) &&
    (modifier === null || /^\d+$|^\d+\.\d+$/.test(modifier));
  if (isToken) return { kind: "token", token: token as TokenName };
  return suffixIsColour(suffix, family) ? { kind: "illegal" } : { kind: "step" };
}

/** True when a class fills a colour family with something outside the palette. */
export function isOutsidePalette(candidate: string): boolean {
  return resolveColourClass(candidate).kind === "illegal";
}

/** A class-shaped token, i.e. a word that could open a colour family. */
const CLASS_TOKEN = /(?<![\w-])([[\]\w:/%.#-]+)/g;

/** The colour candidates in a piece of source that fall outside the palette. */
export function findOutsideColours(source: string): Set<string> {
  const found = new Set<string>();
  for (const match of source.matchAll(CLASS_TOKEN)) {
    // The pre-filter only rejects a candidate that cannot be a family utility;
    // whatever follows the dash may be a token, a step, or a literal to reject.
    if (/^[a-z]+-./.test(match[1]) && isOutsidePalette(match[1])) found.add(match[1]);
  }
  return found;
}

export type Channels = [number, number, number];

/** A six-digit hex colour as its three channels. */
export function channels(value: string): Channels {
  const hex = value.replace("#", "");
  if (hex.length !== 6) throw new Error(`${value} is not a six-digit hex colour`);
  return [0, 2, 4].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), 16)) as Channels;
}

/** WCAG 2 relative luminance of a six-digit hex colour. */
export function luminance(value: string): number {
  const units = channels(value).map((channel) => {
    const unit = channel / 255;
    return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * units[0] + 0.7152 * units[1] + 0.0722 * units[2];
}

/** The WCAG 2 contrast ratio, from 1:1 to 21:1. */
export function contrast(foreground: string, background: string): number {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

/** Composites a colour over another at the given alpha, as CSS does. */
export function over(foreground: string, background: string, alpha: number): string {
  const front = channels(foreground);
  const back = channels(background);
  return `#${front
    .map((channel, index) =>
      Math.round(channel * alpha + back[index] * (1 - alpha))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}
