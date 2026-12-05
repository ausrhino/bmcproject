import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { colourVocabulary, tokenNames, type TokenName } from "./tokens.ts";
import { readSource, scan } from "./source-scan.ts";

/**
 * The colour rule, checked against the palette Tailwind actually resolves.
 *
 * The token list in `./tokens.ts` is the vocabulary; the stylesheet's `@theme`
 * is what the browser gets. This suite holds the two together, then walks the
 * colour utility families the source writes. A class may name a palette token
 * (with an opacity modifier), a scale step or keyword such as `border-y` and
 * `text-balance`, or a percent position. Anything else — a hex literal, a
 * Tailwind palette utility, a misspelt token like `text-link-foreground` —
 * fails with the file that wrote it.
 *
 * The walk genuinely has no runtime interface: a class string can carry any
 * colour in any file without a module being involved, so every non-test script
 * line is read once through `source-scan.ts` and classified here.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));
const projectRoot = fileURLToPath(new URL("../../", import.meta.url));
const css = readSource(projectRoot, "src/app/globals.css") ?? "";

/** Steps and keywords that live in the families below without being colours. */
const STEPS = new Set(
  [
    "px", "full", "none", "auto", "reverse", "inherit", "current", "transparent",
    "solid", "dashed", "dotted", "double", "hidden", "wrap", "nowrap", "balance",
    "pretty", "clip", "ellipsis", "center", "start", "end", "left", "right",
    "xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl",
    "8xl", "9xl", "t", "r", "b", "l", "s", "e", "x", "y", "blueprint",
    "linear", "radial", "conic", "fancy",
  ],
);

/** A side-and-weight step, e.g. `border-l-2`. */
const STEP_PATTERN = /^[trblxyse]-\d+$/;

/** A whole-family keyword step, e.g. `ring-offset-2`, `bg-linear-to-b`, `shadow-md`. */
const KEYWORD_STEP_PATTERN =
  /^(?:offset|inset|linear|radial|conic|gradient)-(?:to-[trbl]{1,2}|x|\d+)$|-(?:to-[trbl]{1,2})$/;

/** A named shadow, which sits in the `shadow-` family but fills with black. */
const SHADOWS = new Set(["sm", "md", "lg", "xl", "2xl", "xs", "inner"]);

/**
 * The `bg-*` keywords that are textures rather than colours. `bg-blueprint` and
 * `bg-dotgrid` paint a background image over whatever fill sits under them, so
 * they name no colour; `bg-image` is tailwind-merge's group name for them in
 * `lib/utils.ts`, not a class at all.
 */
const BACKGROUND_TEXTURES = new Set(["blueprint", "dotgrid", "image"]);

/** The `--color-*` keys the theme actually declares. */
function themeColours(): Set<string> {
  return new Set([...css.matchAll(/--color-([\w-]+):/g)].map((match) => match[1]));
}

/** The colour classes the source writes, with the files that write them. */
function colourClassesInSource(): Map<string, string[]> {
  const families = colourVocabulary().families.map((family) => `${family}-`);
  const found = new Map<string, string[]>();
  for (const line of scan({
    root: srcRoot,
    include: "**/*.ts",
    exclude: ["**/*.test.ts"],
  })) {
    for (const match of line.text.matchAll(/(?<![\w-])([[\]\w:/%.#-]+)/g)) {
      const candidate = match[1];
      const name = candidate.slice(candidate.lastIndexOf(":") + 1);
      if (!/^[a-z]+-./.test(name)) continue;
      if (!families.some((family) => name.startsWith(family))) continue;
      found.set(candidate, [...(found.get(candidate) ?? []), line.file]);
    }
  }
  return found;
}

/** True when a class is a colour fill: its suffix is neither a token nor a step. */
function suffixIsColour(suffix: string, family: string): boolean {
  if (family === "shadow" && SHADOWS.has(suffix)) return false;
  return (
    !STEPS.has(suffix) &&
    !STEP_PATTERN.test(suffix) &&
    !KEYWORD_STEP_PATTERN.test(suffix) &&
    !/^\d+(?:\.\d+)?$/.test(suffix) &&
    !/^\d+%$/.test(suffix)
  );
}

/**
 * True when a class fills a colour family with something that is not a palette
 * token: a hex literal, a Tailwind palette utility, a misspelt token.
 */
function isOutsidePalette(candidate: string): boolean {
  const bare = candidate.slice(candidate.lastIndexOf(":") + 1);
  const family = colourVocabulary().families.find((name) => bare.startsWith(`${name}-`));
  if (!family) return false;
  const suffix = bare.slice(family.length + 1);
  // `ring-*` shares its family with the ring width, inset and offset steps.
  if (family === "ring" && /^(?:inset|offset)(?:-|$)/.test(suffix)) return false;
  // `bg-*` shares its family with the band textures, which name no colour.
  if (family === "bg" && BACKGROUND_TEXTURES.has(suffix)) return false;
  const token = suffix.split("/")[0];
  const modifier = suffix.includes("/") ? suffix.slice(suffix.indexOf("/") + 1) : null;
  const isToken =
    (tokenNames as readonly string[]).includes(token) &&
    (modifier === null || /^\d+$|^\d+\.\d+$/.test(modifier));
  return !isToken && suffixIsColour(suffix, family);
}

/** The colour candidates in a piece of source that fall outside the palette. */
function findOutsideColours(source: string): Set<string> {
  const found = new Set<string>();
  for (const match of source.matchAll(/(?<![\w-])([[\]\w:/%.#-]+)/g)) {
    // The pre-filter only rejects a candidate that cannot be a family utility;
    // whatever follows the dash may be a token, a step, or a literal to reject.
    if (/^[a-z]+-./.test(match[1]) && isOutsidePalette(match[1])) found.add(match[1]);
  }
  return found;
}

test("the palette is one vocabulary, declared once in the theme", () => {
  const theme = themeColours();
  for (const name of tokenNames) {
    assert.ok(theme.has(name), `globals.css declares --color-${name}`);
  }
});

test("the token list covers every colour family that carries a palette name", () => {
  const vocabulary = colourVocabulary();
  assert.ok(vocabulary.classNames.includes("text-link"), "the vocabulary names the link colour");
  for (const family of vocabulary.families) {
    assert.ok(
      vocabulary.classNames.includes(`${family}-background`),
      `${family}-background is part of the vocabulary`,
    );
  }
});

test("no source file writes a colour outside the palette", () => {
  const outside: string[] = [];
  for (const [candidate, files] of colourClassesInSource()) {
    if (isOutsidePalette(candidate)) {
      outside.push(`${candidate} (${[...new Set(files)].join(", ")})`);
    }
  }
  assert.deepEqual(outside, [], "every colour class names a palette token");
});

test("the scanner reaches a colour candidate whatever follows the dash", () => {
  // The scanner and classifier share one path, so a regression in either shows
  // up here before it lets a literal through. A hex literal is the case that
  // once slipped past a stricter pre-filter: it must still be seen and rejected.
  const cases: Array<[source: string, candidate: string, outside: boolean]> = [
    ['className="text-[#ff0000]"', "text-[#ff0000]", true],
    ['className="text-blue-500"', "text-blue-500", true],
    ['className="text-link-foreground"', "text-link-foreground", true],
    ['className="text-link"', "text-link", false],
    ['className="border-y"', "border-y", false],
  ];
  for (const [source, candidate, outside] of cases) {
    const found = findOutsideColours(source);
    assert.equal(
      found.has(candidate),
      outside,
      `${candidate} is ${outside ? "a colour outside the palette" : "part of the vocabulary"}`,
    );
  }
});
