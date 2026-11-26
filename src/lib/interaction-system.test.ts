import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards the one-system rule for links and buttons at its public interface.
 *
 * The ticket is easy to regress: a page can quietly hand-roll a button, add a
 * second arrow glyph, or open a tab without telling a screen reader. These
 * assertions keep the treatments in the primitives and make every page consume
 * them.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const linkPrimitive = "components/ui/link.tsx";
const buttonPrimitive = "components/ui/button.tsx";
const skipLink = "app/layout.tsx";

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

type SourceLine = { file: string; line: string; text: string };

const sourceLines: SourceLine[] = sourceFiles(srcRoot)
  .filter((file) => !/\.test\.ts$/.test(file))
  .flatMap((file) =>
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .map((line, index) => {
        const filePath = relative(srcRoot, file).replace(/\\/g, "/");
        return {
          file: filePath,
          line,
          text: `${filePath}:${index + 1}: ${line.trim()}`,
        };
      }),
  );

function offenders(pattern: RegExp, allowed: string[] = []): string[] {
  return sourceLines
    .filter(({ file, line }) => pattern.test(line) && !allowed.includes(file))
    .map(({ text }) => text);
}

test("content links are rendered by the one link primitive", () => {
  assert.deepEqual(
    offenders(/<a[\s>]/, [linkPrimitive, skipLink]),
    [],
    "no page or component writes its own <a>; the skip link is the one exception",
  );
  assert.deepEqual(
    offenders(/from "next\/link"/, [linkPrimitive]),
    [],
    "only the link primitive imports next/link",
  );
  assert.deepEqual(
    offenders(/<Link[\s>]/, [linkPrimitive]),
    [],
    "no page imports the Next.js Link directly; use ActionLink",
  );
});

test("there is one arrow glyph, defined once", () => {
  const arrowGlyphs =
    /[\u00AB\u00BB\u2039\u203A\u2190-\u21FF\u2794-\u27BF\u2B00-\u2BFF]/;
  assert.deepEqual(
    offenders(arrowGlyphs, [linkPrimitive]),
    [],
    "the only arrow glyph lives in the link primitive",
  );

  const arrowIcons =
    /\bArrow(?:UpRight|DownRight|UpLeft|DownLeft|Right|Left|Up|Down)\b/;
  assert.deepEqual(
    offenders(arrowIcons),
    [],
    "arrow icons are replaced by the one glyph and its screen-reader hint",
  );
});

test("no page reintroduces an ad-hoc button or CTA override", () => {
  const treatments: Array<[string, RegExp, string[]]> = [
    ["primary hover override", /hover:opacity-90/, []],
    ["fake button span", /border-input bg-background/, []],
    ["old text-link gap animation", /group-hover:gap-3/, []],
    ["retired button variant", /variant="(?:ghost|link)"/, []],
    ["hand-rolled nav style", /navigationMenuTriggerStyle/, []],
    ["logo opacity override", /hover:opacity-80/, [linkPrimitive]],
  ];

  for (const [description, pattern, allowed] of treatments) {
    assert.deepEqual(offenders(pattern, allowed), [], description);
  }
});

test("the button fill and text-link treatment live only in their primitives", () => {
  assert.deepEqual(
    offenders(/bg-primary text-primary-foreground hover:bg-primary\/90/, [
      buttonPrimitive,
    ]),
    [],
    "solid green button styling is defined once",
  );
  assert.deepEqual(
    offenders(/(?<!group-)hover:underline|underline-offset-4/, [
      linkPrimitive,
    ]),
    [],
    "text-link styling is defined once",
  );
});

test("new-tab links carry screen-reader text instead of a second arrow", () => {
  assert.deepEqual(
    offenders(/target="_blank"/, [linkPrimitive]),
    [],
    "ActionLink owns target=_blank and its 'opens in new tab' hint",
  );
  assert.deepEqual(
    offenders(/rel="noopener/, [linkPrimitive]),
    [],
    "ActionLink owns the new-tab rel attribute",
  );
});

test("navigation links carry the green interactive cue", () => {
  const linkSource = readFileSync(join(srcRoot, linkPrimitive), "utf8");
  assert.match(linkSource, /hover:text-link/);
  assert.match(linkSource, /aria-\[current=page\]:text-link/);

  for (const file of ["components/site-header.tsx", "components/site-footer.tsx"]) {
    assert.match(
      readFileSync(join(srcRoot, file), "utf8"),
      /ActionLink/,
      `${file} consumes the shared link treatment`,
    );
  }
});

test("the interactive primitives use the documented transition", () => {
  for (const file of [buttonPrimitive, linkPrimitive]) {
    assert.match(
      readFileSync(join(srcRoot, file), "utf8"),
      /transition-all duration-300 ease-in-out/,
      `${file} uses the documented transition`,
    );
  }
});
