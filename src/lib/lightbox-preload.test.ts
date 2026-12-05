import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { exportedRecord, readSource } from "./source-scan.ts";
import { IMAGE_SIZES } from "./images.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

/**
 * The lightbox renders through `Photo`, so these are prop contracts rather than
 * a render: the app has no DOM test harness. The props the opened photograph
 * receives are `LIGHTBOX_PHOTO_PROPS`, exported from `image-lightbox.tsx` and
 * read by name through the shared scanner, so reformatting the component
 * cannot move a result and the test no longer slices the file.
 */

const shown = exportedRecord(read("src/components/image-lightbox.tsx"), "LIGHTBOX_PHOTO_PROPS");

test("the enlarged lightbox photograph loads eagerly", () => {
  assert.ok(shown, "image-lightbox.tsx exports LIGHTBOX_PHOTO_PROPS");

  assert.equal(shown.eager, "true", "the image the visitor just asked for must not be lazy");
  assert.equal(shown.priority, undefined, "the lightbox is not the page LCP, so it is not preloaded");
  assert.equal(shown.role, "lightbox", "the opened copy asks for the lightbox role");
  // The record parser keeps a member's first token, so a dotted preset reads as
  // its object; the component test below pins that it is the lightbox preset.
  assert.equal(shown.sizes, "IMAGE_SIZES", "it is sized from a reviewed preset");
});

test("the opened photograph is rendered from those props", () => {
  const lightbox = read("src/components/image-lightbox.tsx");
  assert.match(
    lightbox,
    /<Photo\s+asset=\{image\}[\s\S]*?\{\.\.\.LIGHTBOX_PHOTO_PROPS\}/,
    "a literal prop block can drift from the record the test reads",
  );
  assert.match(
    lightbox,
    /sizes:\s*IMAGE_SIZES\.lightbox,/,
    "the record asks for the lightbox preset, not a hand-typed width",
  );
});

test("the lightbox warms the photographs either side of the one on show", () => {
  const lightbox = read("src/components/image-lightbox.tsx");
  assert.match(lightbox, /const neighbours =/, "the lightbox computes its neighbours");
  assert.match(lightbox, /position - 1 \+ count\) % count/, "the previous image wraps like step() does");
  assert.match(lightbox, /position \+ 1\) % count/, "the next image wraps like step() does");
  assert.match(lightbox, /prefetch\b/, "the neighbours are prefetched, not rendered");
  assert.match(lightbox, /open && count > 1/, "nothing is prefetched while the dialog is closed");
});

test("a prefetch emits a low-priority image hint and nothing that paints", () => {
  const photo = read("src/components/photo.tsx");
  const start = photo.indexOf("if (prefetch)");
  assert.ok(start > 0, "Photo has a prefetch branch");
  const hint = photo.slice(start, photo.indexOf("/>", start));

  assert.match(hint, /rel="prefetch"/, "the hint is a prefetch, not a paint");
  assert.match(hint, /as="image"/, "of an image");
  assert.doesNotMatch(hint, /<img/, "no element is rendered for a prefetched photograph");
  assert.doesNotMatch(hint, /alt=/, "a prefetch carries no text for a screen reader");
  assert.match(hint, /fetchPriority="low"/, "a prefetch must not compete with the visible image");
  assert.match(hint, /imageSrcSet=\{srcSet \|\| undefined\}/, "the hint mirrors the image's ladder");
  assert.match(hint, /imageSizes=\{srcSet \? sizes : undefined\}/, "and its sizes, so the browser resolves one rung");
});

/**
 * The contact page's workshop cards are the second one-off zoom. They frame the
 * thumbnail themselves (the fixed-height cover band, the hover scale) and pass
 * that framing in, so the dialog itself has one home.
 */
test("the workshop photographs on the contact page open enlarged", () => {
  const contact = read("src/app/contact/page.tsx");
  const card = contact.match(/<ZoomPhoto[\s\S]*?\/>/);
  assert.ok(card, "the workshop cards render through ZoomPhoto");
  assert.match(card[0], /asset=\{w\.image\}/, "each card opens its own workshop photograph");
  assert.match(card[0], /role="lightbox"/, "a photograph asks for the lightbox role, not the map's upscale");
  assert.match(card[0], /thumbnailClassName=\{/, "the card keeps its own framing of the thumbnail");

  // The photo band is a fixed height, so a card that does not stretch would stop
  // where its own copy ends - the first with a hardstand stat, or the one with
  // the longer heading - and the three photos would no longer line up.
  const shell = contact.match(/<ImageCard[^>]*?>/);
  assert.match(shell?.[0] ?? "", /\bh-full\b/, "the cards stretch to the grid row, so the photos align");
  assert.match(card[0], /\bh-44\b/, "the photo band is one fixed height across the three");

  const zoom = read("src/components/image-zoom.tsx");
  assert.match(zoom, /thumbnailClassName = "/, "the zoom has a default framing, so the map call site needs no change");
  assert.match(zoom, /className=\{thumbnailClassName\}/, "the framing reaches the thumbnail");
});

test("the zoomed dialog clips its stage to the card's radius", () => {
  const zoom = read("src/components/image-zoom.tsx");
  const content = zoom.match(/<DialogContent[\s\S]*?className="([^"]*)"/);
  assert.ok(content, "the zoom opens a dialog");
  assert.match(content[1], /\boverflow-hidden\b/, "the white stage must not paint over the rounded corners");
  assert.match(content[1], /\bp-0\b/, "the stage carries its own padding");
});

test("both galleries hand the lightbox their full image set", () => {
  for (const path of ["src/components/project-gallery.tsx", "src/components/capability-gallery.tsx"]) {
    const source = read(path);
    assert.match(source, /<ImageLightbox[\s\S]*?images=\{/, `${path} passes images so neighbours can be prefetched`);
  }
});

test("the carousel set is in the order the index counts", () => {
  const gallery = read("src/components/project-gallery.tsx");
  assert.match(
    gallery,
    /projects\.map\(\(project\) => project\.image\)/,
    "project images are taken in project order, so position ± 1 is the visible neighbour",
  );
});

/** The presets a gallery can ask for must exist, since the record names one by key. */
test("the lightbox preset is one of the documented sizes", () => {
  assert.equal(typeof IMAGE_SIZES.lightbox, "string");
});
