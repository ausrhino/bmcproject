import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import "./design-tokens.test.ts";
import { colourVocabulary, tokenNames } from "./tokens.ts";
import { readSource, scan } from "./source-scan.ts";
import {
  findOutsideColours,
  isOutsidePalette,
  paletteSections,
  resolveColourClass,
} from "./palette.ts";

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
 * The classifier is `src/lib/palette.ts`, not a helper here. What it cannot do
 * is find the classes: a class string can carry any colour in any file without
 * a module being involved, so every non-test script line is read once through
 * `source-scan.ts` and each candidate is handed to `palette.ts`.
 *
 * The "colour literal in source" guard lives in `design-tokens.test.ts` and
 * exempts this file so the fixture strings below can name a literal. It is
 * imported at the top so the two suites asked the same question always read
 * one file: this one tells that guard which file it is.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));
const { theme } = paletteSections();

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

test("the palette is one vocabulary, declared once in the theme", () => {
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

test("the classifier reaches a colour candidate whatever follows the dash", () => {
  // The scanner and classifier share one path, so a regression in either shows
  // up here before it lets a literal through. A hex literal is the case that
  // once slipped past a stricter pre-filter: it must still be seen and rejected.
  // The classifier's doc comments name the same shapes, so the source scan
  // lets this file testify through its fixture strings rather than counting
  // them as uses: `design-tokens.test.ts` exempts it as `colourGuardFile`, and
  // that suite is imported at the top so the exemption is in place first.
  const cases: Array<[source: string, candidate: string, outside: boolean]> = [
    ['className="text-[#ff0000]"', "text-[#ff0000]", true],
    ['className="text-blue-500"', "text-blue-500", true],
    ['className="text-link-foreground"', "text-link-foreground", true],
    ['className="text-link"', "text-link", false],
    ['className="border-y"', "border-y", false],
    ['className="text-balance"', "text-balance", false],
    ['className="bg-cover"', "bg-cover", false],
    ['className="from-to-r"', "from-to-r", false],
    ['className="transition-all"', "transition-all", false],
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

test("the classifier names the token a legal colour class resolves to", () => {
  assert.deepEqual(resolveColourClass("text-link"), { kind: "token", token: "link" });
  assert.deepEqual(resolveColourClass("md:bg-primary/50"), {
    kind: "token",
    token: "primary",
  });
  assert.deepEqual(resolveColourClass("hover:text-panel-link"), {
    kind: "token",
    token: "panel-link",
  });
  for (const step of [
    "border-l-2",
    "bg-blueprint",
    "shadow-md",
    "ring-offset-2",
    "ring-inset",
    "bg-linear-to-b",
    "translate-x-1/2",
    "w-1/3",
    "sr-only",
  ]) {
    assert.deepEqual(resolveColourClass(step), { kind: "step" }, `${step} names no colour`);
  }
  for (const illegal of ["border-ink", "text-primary/"]) {
    assert.equal(isOutsidePalette(illegal), true, `${illegal} is outside the palette`);
  }
});
