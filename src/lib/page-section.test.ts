import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { offenders, readSource, scan } from "./source-scan.ts";

/**
 * The page-section modules (ticket 226). A section, a hover card, the delivery-step
 * grid and a stat strip are each composed once now, and the pages render them
 * rather than re-typing their markup. This suite holds that seam: the modules
 * keep their exported shape, and no route page goes back to hand-writing what a
 * module owns.
 *
 * The tests read source rather than rendered output on purpose. They are the
 * thing the ticket asked for - a guard on the drift, not a visual check - and
 * they fail with the file that drifted instead of a screenshot. Every walk goes
 * through `source-scan.ts`.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));
const read = (file: string) => readSource(srcRoot, file) ?? "";

const pages = scan({ root: join(srcRoot, "app"), include: "**/page.tsx" })
  .map((line) => line.file)
  .filter((file, index, all) => all.indexOf(file) === index);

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
    const source = read(file);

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
        offenders.push(`${file}: ${line.trim()}`);
      }
    }
  }

  assert.deepEqual(offenders, [], "section padding is picked from PAD_SCALES");
});

test("no route page opens a bare section any more", () => {
  for (const file of pages) {
    assert.doesNotMatch(
      read(file),
      /<section\b/,
      `${file} renders sections through PageSection`,
    );
  }
});

test("a band's vertical padding is never typed on the content column", () => {
  // `className` lands on the inner `Container`, so a section padding typed there
  // makes the section only as tall as its content column. Anything absolutely
  // positioned inside the band then overflows the section, and the section's
  // `overflow-x-hidden` clips that overflow vertically too: the band becomes its
  // own scroll port, with a scrollbar inside the page. The home impact callout
  // shipped like that. A band's padding belongs to the `<PageSection>` tag
  // (`spacing`) or its `sectionClassName`, never `className`.
  const verticalPadding =
    /(?:^|\s)(?:p[xy]?|pe|ps|pt|pr|pb|pl)-(?:\d+(?:\.\d+)?|\[[^\]]+\])(?:\s|$)/;

  const offenders: string[] = [];
  for (const file of pages) {
    // Each opening tag is read whole, so the prop is taken from the tag it
    // belongs to rather than matched across the file.
    for (const tag of read(file).match(/<PageSection\b[^>]*>/g) ?? []) {
      const className = tag.match(/\bclassName="([^"]*)"/)?.[1] ?? "";
      if (verticalPadding.test(className)) {
        offenders.push(`${file}: className="${className}"`);
      }
    }
  }

  assert.deepEqual(offenders, [], "a band's padding belongs to the section, not the column");
});

test("PageSection keeps its band out of the scroll chain", () => {
  // The class string is asserted whole. A production build strips the JSX, so a
  // guard on the rendered class would pass vacuously against `""`. The source
  // copy is what the build is read from, and the double-quoted pairing pins the
  // class itself rather than a comment mentioning it.
  assert.match(
    read("components/page-section.tsx"),
    /"isolate overflow-x-hidden"/,
    "the band isolates its own stacking and clips sideways only",
  );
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
  const offenders = scan({
    root: srcRoot,
    include: "**/*.{ts,tsx}",
    exclude: ["**/*.test.ts", "**/*.test.tsx"],
  })
    .filter((line) => line.text.includes(row) && !line.file.endsWith("page-section.tsx"))
    .map((line) => line.file);
  assert.deepEqual(offenders, [], "no page re-types the heading/action row");
});

test("every hover card is an ImageCard, and nothing hand-types the lift", () => {
  const sourceLines = scan({
    root: srcRoot,
    include: "**/*.{ts,tsx}",
    exclude: ["**/*.test.ts", "**/*.test.tsx"],
  });

  const lift = offenders(sourceLines, /(?:hover|group-hover):-translate-y-1/).map(
    (line) => line.file,
  );
  assert.deepEqual(lift, [], "ImageCard owns the hover lift");

  const sites = sourceLines
    .filter((line) => !line.file.endsWith("image-card.tsx"))
    .reduce(
      (count, line) => count + (line.text.match(/<ImageCard\b/g)?.length ?? 0),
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
    const source = read(file);
    if (!source.includes("howWeWork")) continue;
    assert.match(
      source,
      /<HowWeWorkSteps\b/,
      `${file} maps howWeWork itself instead of rendering the grid`,
    );
  }

  // The step grid is a five-card `gap-px` grid, not any five-column layout
  // (the values row on /about/ shares the column count but not the grid).
  const grid = pages.filter((file) =>
    /gap-px[^"]*lg:grid-cols-5/.test(read(file)),
  );
  assert.deepEqual(grid, [], "no page re-types the step grid");
});

test("StatStrip is the one divided figure row, and it keeps the divider option", () => {
  const strip = read("components/stat-strip.tsx");
  assert.match(strip, /export function StatStrip/, "the module exports the component");
  assert.match(strip, /stats: StatItem\[\]/, "it takes the figures as one list");
  assert.match(strip, /divider\?: "rule" \| "gap"/, "the divider is an option");
  assert.match(strip, /md:divide-x/, "the rule divider is the module's markup");

  for (const file of ["app/contact/page.tsx", "app/careers/page.tsx"]) {
    assert.doesNotMatch(
      read(file),
      /<StatStrip\b/,
      `${file} opens straight on its content, with no figure strip under the hero`,
    );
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
