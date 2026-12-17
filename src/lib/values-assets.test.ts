import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { imageManifest } from "../data/image-manifest.ts";
import { offenders, readSource, scan } from "./source-scan.ts";

/**
 * Guards the five values against the artwork the client supplied for them.
 *
 * `data/site.ts` imports `react-icons`, so `node --test` cannot load it with
 * the rest of the content modules; the list is read by its source here, the
 * same way `shell.test.ts` reads the acknowledgement. What the guard protects
 * is the join between the content list and the files on disk: a renamed or
 * missing graphic fails in this suite rather than in a build or, worse, as a
 * broken tile on the page.
 *
 * The call sites are checked too, because both of them render the graphic as
 * the tile itself: the artwork carries its own rounded background, so passing
 * it through an edge transform or wrapping it in a `bg-secondary` block would
 * spend quota or double the tile.
 */

const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const read = (file: string) => readSource(srcRoot, file) ?? "";

const valuesBlock = /export const values = \[([\s\S]*?)\n\] satisfies/.exec(
  read("data/site.ts"),
)?.[1];

const ICON_PATH = /imageAsset\(\s*"(\/assets\/brand\/icons\/[^"]+)"\s*,\s*"([^"]+)"\s*,?\s*\)/g;

test("the values keep their order and each one names its own graphic", () => {
  assert.ok(valuesBlock, "data/site.ts declares the values list");

  assert.deepEqual(
    [...valuesBlock.matchAll(/name: "([^"]+)"/g)].map((match) => match[1]),
    ["Safety & Wellbeing", "Achievement", "Integrity", "Loyalty", "Teamwork"],
  );

  const paths = [...valuesBlock.matchAll(ICON_PATH)].map((match) => match[1]);
  assert.equal(paths.length, 5, "each value points at one graphic with descriptive alt text");
  assert.equal(new Set(paths).size, paths.length, "no graphic is reused");

  for (const match of valuesBlock.matchAll(ICON_PATH)) {
    assert.ok(match[2].trim().length > 0, `${match[1]} carries non-empty alt text`);
  }
});

test("every value graphic is a committed file the manifest can size", () => {
  const paths = [...(valuesBlock ?? "").matchAll(ICON_PATH)].map(
    (match) => match[1],
  );

  for (const path of paths) {
    const entry = imageManifest[path];
    assert.ok(entry, `${path} is in the image manifest`);
    assert.equal(
      entry.width,
      entry.height,
      `${path} is square, so the tile never stretches`,
    );
  }
});

test("both call sites serve the graphic as committed with alt text hidden from assistive tech", () => {
  for (const file of ["app/about/page.tsx", "app/careers/page.tsx"]) {
    const source = read(file);
    assert.match(source, /asset=\{v\.image\}/, `${file} renders the value image`);
    assert.match(
      source,
      /transform=\{false\}/,
      `${file} serves the committed file rather than an edge rendition`,
    );
    assert.match(source, /alt=\{v\.image\.alt\}/, `${file} passes the graphic's alt text`);
    assert.match(source, /ariaHidden/, `${file} keeps the graphic out of the accessibility tree`);
    assert.doesNotMatch(source, /alt=""/, `${file} leaves no empty alt behind`);
    assert.doesNotMatch(
      source,
      /bg-secondary[^"]*">\s*<v\./,
      `${file} no longer paints a tile behind the artwork`,
    );
  }
});

test("nothing renders the retired icon component for a value", () => {
  const sourceLines = scan({
    root: srcRoot,
    include: "**/*.tsx",
    exclude: ["**/*.test.tsx"],
  });

  assert.deepEqual(
    offenders(sourceLines, /<v\.icon\b/).map((line) => line.where),
    [],
    "the values are graphics now, not react-icons components",
  );
});
