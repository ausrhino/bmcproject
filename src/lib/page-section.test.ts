import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The page-section modules (ticket 226). A section, a hover card, the delivery-step
 * grid and a stat strip are each composed once now, and the pages render them
 * rather than re-typing their markup. This suite holds that seam: the modules
 * keep their exported shape, and no route page goes back to hand-writing what a
 * module owns.
 *
 * The tests read source rather than rendered output on purpose. They are the
 * thing the ticket asked for - a guard on the drift, not a visual check - and
 * they fail with the file that drifted instead of a screenshot.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));
const read = (file: string) => readFileSync(join(srcRoot, file), "utf8");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const pages = sourceFiles(join(srcRoot, "app")).filter((file) =>
  file.endsWith("page.tsx"),
);

const relativeTo = (file: string) =>
  relative(srcRoot, file).replace(/\\/g, "/");

test("PageSection owns the section rhythm: no page writes a section's padding", () => {
  // The rhythm is the padding the pages used to put on their `<section>`s: a
  // vertical step of 10 or more (the smallest is the 6/10 hero teaser, which is
  // a deliberate spacing between blocks, not a section's frame). The hero's
  // content column and the full-bleed bands moved theirs into `spacing`, so a
  // page may carry a bespoke step in `className`; nothing inside a band sets a
  // vertical padding that large.
  const rhythm = /\b(?:py|pb|pt)-(?:1[0-9]|2[0-9])\b/;

  // Two elements inside a band legitimately hold their own vertical space: the
  // home hero's content column (the hero band's spacing wraps it), and the gap
  // between the trusted-partner heading and the logo strip below it.
  const insideABand = [
    '<Container className="relative pb-14 pt-10 sm:pb-16">',
    '<div className="pb-12">',
  ];

  const offenders: string[] = [];
  for (const file of pages) {
    const source = read(relativeTo(file));

    // A bespoke step lives in the opening tag of the PageSection that owns the
    // band, so drop that tag (which may span lines) before checking the rest.
    const withoutSections = source.replace(
      /<PageSection\b[\s\S]*?>/g,
      "<PageSection>",
    );
    for (const line of withoutSections.split(/\r?\n/)) {
      const own = line.match(/className="([^"]*)"/)?.[1] ?? "";
      const allowed = insideABand.some((markup) => line.includes(markup));
      if (rhythm.test(own) && !allowed) {
        offenders.push(`${relativeTo(file)}: ${line.trim()}`);
      }
    }
  }

  assert.deepEqual(offenders, [], "section padding is picked from PAD_SCALES");
});

test("no route page opens a bare section any more", () => {
  for (const file of pages) {
    assert.doesNotMatch(
      read(relativeTo(file)),
      /<section\b/,
      `${relativeTo(file)} renders sections through PageSection`,
    );
  }
});

test("PageSection keeps the one heading/action row", () => {
  const source = read("components/page-section.tsx");

  assert.match(
    source,
    /className="flex flex-wrap items-end justify-between gap-6"/,
    "the row is spelled once, in the module",
  );
  assert.match(source, /<SectionHeading title=\{heading\} lead=\{lead\}/);

  const row = "flex flex-wrap items-end justify-between gap-6";
  const offenders = sourceFiles(srcRoot)
    .filter((file) => !/\.test\.ts$/.test(file) && !file.endsWith("page-section.tsx"))
    .filter((file) => readFileSync(file, "utf8").includes(row))
    .map(relativeTo);
  assert.deepEqual(offenders, [], "no page re-types the heading/action row");
});

test("every hover card is an ImageCard, and nothing hand-types the lift", () => {
  const source = sourceFiles(srcRoot).filter((file) => !/\.test\.ts$/.test(file));

  const lift = source.filter((file) =>
    /(?:hover|group-hover):-translate-y-1/.test(read(relativeTo(file))),
  );
  assert.deepEqual(lift.map(relativeTo), [], "ImageCard owns the hover lift");

  const sites = source
    .filter((file) => !file.endsWith("image-card.tsx"))
    .reduce(
      (count, file) =>
        count + (read(relativeTo(file)).match(/<ImageCard\b/g)?.length ?? 0),
      0,
    );
  assert.ok(sites >= 12, `the twelve hover cards render through ImageCard (found ${sites})`);
});

test("HowWeWorkSteps renders the one delivery grid from the one data list", () => {
  const steps = read("components/how-we-work-steps.tsx");
  assert.match(steps, /from "@\/data\/site"/, "the steps come from the shared data");
  assert.match(steps, /lg:grid-cols-5/, "the five-card grid is the module's");
  assert.match(steps, /<h3\b/, "each step opens on a heading, with no printed number");

  for (const file of pages) {
    const source = read(relativeTo(file));
    if (!source.includes("howWeWork")) continue;
    assert.match(
      source,
      /<HowWeWorkSteps\b/,
      `${relativeTo(file)} maps howWeWork itself instead of rendering the grid`,
    );
  }

  // The step grid is a five-card `gap-px` grid, not any five-column layout
  // (the values row on /about/ shares the column count but not the grid).
  const grid = pages.filter((file) =>
    /gap-px[^"]*lg:grid-cols-5/.test(read(relativeTo(file))),
  );
  assert.deepEqual(grid.map(relativeTo), [], "no page re-types the step grid");
});

test("StatStrip is the one divided figure row, and it keeps the divider option", () => {
  const strip = read("components/stat-strip.tsx");
  assert.match(strip, /export function StatStrip/, "the module exports the component");
  assert.match(strip, /stats: StatItem\[\]/, "it takes the figures as one list");
  assert.match(strip, /divider\?: "rule" \| "gap"/, "the divider is an option");
  assert.match(strip, /md:divide-x/, "the rule divider is the module's markup");

  for (const file of ["app/careers/page.tsx", "app/contact/page.tsx"]) {
    assert.match(read(file), /<StatStrip\b/, `${file} renders through the strip`);
    assert.doesNotMatch(
      read(file),
      /md:grid-cols-4 md:divide-x/,
      `${file} no longer hand-builds the strip`,
    );
  }
});

test("ImageCard keeps the shell in one place, with its shadow tiers", () => {
  const card = read("components/image-card.tsx");
  assert.match(card, /import \{ MOTION \}/, "the one transition comes from the module");
  assert.match(card, /\$\{scope\}:border-link/, "the hover border is the module's");
  assert.match(card, /const SHADOWS = \{/, "the shadow tiers are listed once");
  assert.match(card, /shadow-overlay\/20/, "the testimonial's resting shadow is a tier");
});
