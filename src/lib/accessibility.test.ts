import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { readSource } from "./source-scan.ts";

/**
 * Guards the accessibility behaviours that markup and CSS own: the logo
 * marquee has to stop when the visitor asks for less motion or holds it with
 * hover or keyboard focus, the two blocks that read as section headings have to
 * be headings, and the brand marks have to stay decorative so they do not join
 * a control's name. The automated audit covers the rest.
 *
 * The `Photo` tags these assertions read are markup, not values a module could
 * export, so they stay source checks; they read through `source-scan.ts` so the
 * test tree keeps one reader.
 */
const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

const stylesheet = read("src/app/globals.css").replace(/\/\*[\s\S]*?\*\//g, "");
const marquee = read("src/components/logo-marquee.tsx");

/** The declarations inside a single CSS rule, keyed by property. */
function declarations(css: string, selector: string): Map<string, string> {
  const rule = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].find((match) =>
    match[1]
      .split(",")
      .some((candidate) => candidate.trim() === selector),
  );
  assert.ok(rule, `globals.css declares ${selector}`);
  return new Map(
    [...rule[2].matchAll(/([\w-]+):\s*([^;]+);/g)].map((entry) => [
      entry[1],
      entry[2].trim(),
    ]),
  );
}

function reducedMotionBlock(): string {
  const block = stylesheet.match(
    /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*?)\n  \}/,
  );
  assert.ok(block, "globals.css has a reduced-motion block");
  return block[1];
}

test("the marquee stops when the visitor asks for reduced motion", () => {
  const block = reducedMotionBlock();
  assert.match(block, /\.logo-marquee-track\s*\{/);

  const track = declarations(
    block,
    ".logo-marquee-track",
  );
  assert.equal(
    track.get("animation"),
    "none",
    "reduced motion removes the marquee animation rather than slowing it",
  );
});

test("the marquee pauses on hover and on keyboard focus, not one or the other", () => {
  assert.match(marquee, /pause-on-hover/, "the strip opts into the pause utility");
  assert.match(marquee, /tabIndex=\{0\}/, "the strip can receive keyboard focus");
  assert.match(marquee, /aria-label=/, "the focusable strip announces itself");

  for (const state of [":hover", ":focus-within"]) {
    const rule = declarations(stylesheet, `.pause-on-hover${state} *`);
    assert.equal(
      rule.get("animation-play-state"),
      "paused",
      `${state} pauses the track`,
    );
  }
});

/**
 * Finds the element that renders a piece of text, so the assertion is about
 * the rendered tag rather than the file's formatting.
 */
function elementFor(file: string, text: string): string | null {
  const source = ts.createSourceFile(
    file,
    read(file),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TSX,
  );
  let found: string | null = null;

  const visit = (node: ts.Node) => {
    if (found) return;
    if (ts.isJsxElement(node) && ts.isIdentifier(node.openingElement.tagName)) {
      const content = node.children
        .map((child) => child.getText(source))
        .join("")
        .replace(/[{}"'\s]/g, "");
      if (content === text.replace(/\s/g, "")) {
        found = node.openingElement.tagName.text;
      }
    }
    ts.forEachChild(node, visit);
  };

  visit(source);
  return found;
}

test("the blocks that read as section headings are headings, at the level below the section heading", () => {
  const cases = [
    ["src/app/careers/page.tsx", "What we look for"],
    ["src/app/capabilities/[slug]/page.tsx", "Services include"],
  ] as const;

  for (const [file, text] of cases) {
    assert.equal(
      elementFor(file, text),
      "h3",
      `"${text}" in ${file} is a heading under the section's h2`,
    );
  }
});

test("the careers role cards open on an h3, so the group title sits under the section heading", () => {
  assert.match(
    read("src/app/careers/page.tsx"),
    /<h3 className="text-lg font-semibold tracking-tight">\s*\{group\.title\}/,
    "each role group renders its data-driven title as an h3",
  );
});

test("the mobile navigation sheet supplies the description its dialog expects", () => {
  const sheet = read("src/components/ui/sheet.tsx");
  assert.match(
    sheet,
    /function SheetDescription/,
    "the sheet primitive exposes a description element",
  );
  assert.match(sheet, /SheetDescription,?\n\}?/, "and exports it");

  const header = read("src/components/site-header.tsx");
  assert.match(
    header,
    /<SheetDescription[\s>]/,
    "the navigation sheet renders a description instead of suppressing the warning",
  );
});

test("the capability card mark carries alt text but is hidden from the accessibility tree", () => {
  const card = read("src/components/capability-card.tsx");

  assert.match(
    card,
    /<Photo\s+asset=\{brandMark\}\s+transform=\{false\}\s+ariaHidden/,
    "the mark keeps its alt text for crawlers but stays out of the card link's accessible name",
  );
  assert.match(
    card,
    /className="h-12 w-auto shrink-0"/,
    "the mark is 48px tall, above the 40px floor ADR 0002 sets for it",
  );
  assert.doesNotMatch(card, /alt=""/, "no image on the card has an empty alt");
});

test("the outcome panel ends in one named link to the contact page", () => {
  assert.doesNotMatch(
    read("src/app/capabilities/[slug]/page.tsx"),
    /href="\/contact\/"/,
    "the page does not hard-code the contact route",
  );
  const page = read("src/app/capabilities/[slug]/page.tsx");
  const panel = page.match(/bg-muted[\s\S]*?<\/ActionLink>/)?.[0] ?? "";

  assert.ok(panel, "the outcome panel renders on the muted surface");
  assert.doesNotMatch(panel, /<Photo\b/, "the four-blade mark left the panel");
  assert.match(
    panel,
    /<ActionLink\s+href=\{contactAction\("start"\)\.href\}\s+variant="text"\s+arrow[^>]*>\s*Contact us to get started\s*<\/ActionLink>/,
    "the call to action is a named text link that asks the contact intent for its href",
  );
});

test("the project photographs carry the mark decoratively, at the 40px floor", () => {
  const gallery = read("src/components/project-gallery.tsx");
  const lightbox = read("src/components/image-lightbox.tsx");
  const cardMark = gallery.match(/<Photo\s+asset=\{brandMark\}[\s\S]*?\/>/)?.[0];
  const lightboxMark = lightbox.match(
    /<Photo\s+asset=\{brandMark\}[\s\S]*?\/>/,
  )?.[0];

  assert.ok(cardMark, "the card photograph carries the mark");
  assert.ok(lightboxMark, "the enlarged photograph carries the mark");
  for (const mark of [cardMark, lightboxMark]) {
    assert.match(
      mark,
      /ariaHidden/,
      "the mark keeps its alt text for crawlers but stays out of the zoom control's accessible name",
    );
    assert.match(mark, /transform=\{false\}/, "the mark is served as committed");
    assert.match(mark, /\bh-10\b/, "the mark is 40px tall, ADR 0002's floor");
  }
  assert.match(
    cardMark,
    /\bright-3 bottom-3\b/,
    "the card mark closes the bottom-right corner",
  );
  assert.match(
    lightboxMark,
    /\bright-4 top-4\b/,
    "the lightbox keeps the mark in the enlarged photo's top-right",
  );
});

test("the project card's zoom pill takes the corner the mark gave up", () => {
  const gallery = read("src/components/project-gallery.tsx");
  const pill = gallery.match(
    /<div className="pointer-events-none absolute right-3 [^"]*">\s*<Expand[\s\S]*?View image\s*<\/div>/,
  )?.[0];

  assert.ok(pill, "the card photograph carries the View image pill");
  assert.match(
    pill,
    /\bright-3 top-3\b/,
    "the pill sits opposite the market badge, leaving the mark the bottom-right corner",
  );
  assert.doesNotMatch(
    pill,
    /\bpointer-events-auto\b/,
    "the card's zoom button still owns the click over the whole photo",
  );
});

test("the recent-works images carry the mark in the caption corner, decoratively", () => {
  const gallery = read("src/components/capability-gallery.tsx");
  const mark = gallery.match(/<Photo\s+asset=\{brandMark\}[\s\S]*?\/>/)?.[0];

  assert.ok(mark, "each gallery tile renders the shared four-blade mark");
  assert.match(
    mark,
    /ariaHidden/,
    "the zoom button already names the image, so the mark stays out of the accessibility tree",
  );
  assert.match(mark, /transform=\{false\}/, "the mark is served as committed");
  assert.match(mark, /\bh-10\b/, "the mark is 40px tall, ADR 0002's floor");
  assert.match(mark, /\bbottom-3\b/, "the mark closes the caption corner");
});

test("the projects page lockup is committed, decorative and leaves phones alone", () => {
  const page = read("src/app/projects/page.tsx");
  const lockup = page
    .match(/<Photo[\s\S]*?\/>/g)
    ?.find((tag) => tag.includes("brandLogos.bmcPrimary"));

  assert.ok(lockup, "the section renders the lockup from the shared brand marks");
  assert.match(lockup, /ariaHidden/, "the mark keeps its alt text but stays out of the heading's name");
  assert.doesNotMatch(lockup, /alt=""/, "no empty alt on the lockup");
  assert.match(lockup, /transform=\{false\}/, "the logo is served as committed");
  assert.match(lockup, /\bhidden\b/, "phones get the heading at full width");
  assert.match(lockup, /\bsm:block\b/, "the lockup returns from the small breakpoint up");
});

test("project photographs carry their own descriptive alt text, with the title as a fallback", () => {
  const gallery = read("src/components/project-gallery.tsx");

  assert.equal(
    [...gallery.matchAll(/alt=\{project\.image\.alt \?\? project\.title\}/g)].length,
    1,
    "the card uses the photograph's description, falling back to the project title",
  );
  assert.match(
    gallery,
    /alt: projects\[activeIndex\]\.image\.alt \?\? projects\[activeIndex\]\.title/,
    "the opened photograph carries the same description",
  );
  assert.match(
    gallery,
    /aria-label=\{`Open image for \$\{label\}`\}/,
    "the zoom control keeps the accessible name the image no longer carries",
  );
  assert.doesNotMatch(gallery, /alt=""|alt=\{project\.image\.alt \?\? ""\}/, "no empty alt");
});

test("the lightbox steps through its gallery from one instance", () => {
  const lightbox = read("src/components/image-lightbox.tsx");

  for (const gallery of [
    "src/components/capability-gallery.tsx",
    "src/components/project-gallery.tsx",
  ]) {
    const source = read(gallery);
    assert.match(
      source,
      /<ImageLightbox/,
      `${gallery} opens the shared lightbox`,
    );
    assert.doesNotMatch(
      source,
      /DialogContent/,
      `${gallery} no longer mounts a dialog per photograph`,
    );
  }

  assert.match(
    lightbox,
    /\(position \+ delta \+ count\) % count/,
    "previous and next wrap at both ends instead of stopping",
  );
  assert.match(
    lightbox,
    /onIndexChange\(\(position \+ delta \+ count\) % count\)/,
    "the wrapped position is handed back to the gallery",
  );
});

test("the lightbox navigation is named and announced", () => {
  const lightbox = read("src/components/image-lightbox.tsx");

  assert.match(lightbox, /type="button"/, "the controls never submit a form");
  assert.match(
    lightbox,
    /aria-label=\{label\}/,
    "each control takes an accessible name",
  );
  assert.match(lightbox, /label="Previous image"/);
  assert.match(lightbox, /label="Next image"/);
  assert.match(
    lightbox,
    /event\.key === "ArrowLeft"/,
    "the left arrow steps back from anywhere inside the lightbox",
  );
  assert.match(
    lightbox,
    /event\.key === "ArrowRight"/,
    "the right arrow steps forward from anywhere inside the lightbox",
  );
  assert.match(
    lightbox,
    /aria-live="polite"/,
    "the move is announced without interrupting the visitor",
  );
  assert.match(
    lightbox,
    /Image \$\{position \+ 1\} of \$\{count\}: \$\{announcement\}/,
    "the announcement names the position and the photograph",
  );
  assert.match(
    lightbox,
    /\bcount > 1\b/,
    "a single image keeps a quiet lightbox with no controls",
  );
});

test("a phone opens the photograph alone, in a viewer above the header", () => {
  const viewer = read("src/components/image-viewer.tsx");
  const lightbox = read("src/components/image-lightbox.tsx");
  const zoom = read("src/components/image-zoom.tsx");

  // The viewer is a portal, not a child of the page: the sticky header is
  // z-50 in its own stacking context, and a viewer painted inside the page
  // renders underneath it, hiding the top of the photograph.
  assert.match(viewer, /createPortal\(/, "the viewer leaves the page's stacking context");
  assert.match(viewer, /document\.body/, "it portals to the body");
  assert.match(viewer, /zIndex: 200/, "it sits above the header's z-50");
  assert.doesNotMatch(viewer, /<Dialog\b/, "it is not a card");

  // The whole frame, never cropped or distorted.
  assert.match(viewer, /object-contain/, "the photograph is fitted, not cropped");
  assert.match(viewer, /sizes="100vw"/, "it asks for the widest rendition the phone needs");

  // Gestures, dismissal and scroll handling.
  assert.match(viewer, /touchAction: "none"/, "the page cannot pan behind the photograph");
  assert.match(viewer, /Math\.hypot\(/, "two fingers pinch");
  assert.match(viewer, /DOUBLE_TAP_MS/, "a double tap zooms");
  assert.match(viewer, /DISMISS_SWIPE/, "a downward swipe dismisses");
  assert.match(viewer, /PAGE_SWIPE/, "a horizontal swipe steps the set");
  assert.match(viewer, /window\.scrollTo\(0, scrollY\)/, "the page returns to where it was");
  assert.match(viewer, /env\(safe-area-inset-top\)/, "the close button respects the notch");

  // Both call sites choose it below `lg` and keep the card above it.
  for (const [name, source] of [
    ["the lightbox", lightbox],
    ["the enlarge dialog", zoom],
  ] as const) {
    assert.match(
      source,
      /useIsDesktop\(\)/,
      `${name} asks the viewport which presentation to show`,
    );
    assert.match(source, /<ImageViewer/, `${name} hands a phone the viewer`);
  }
});
