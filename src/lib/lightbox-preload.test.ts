import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(`${projectRoot}/${path}`, "utf8");

/** The `<link>` a `prefetch` Photo emits, so the assertions read the element. */
function prefetchHint(photo: string): string {
  const start = photo.indexOf("if (prefetch)");
  assert.ok(start > 0, "Photo has a prefetch branch");
  const block = photo.slice(start);
  return block.slice(0, block.indexOf("/>"));
}

/**
 * The lightbox renders through `Photo`, so these are source contracts rather
 * than a render: the app has no DOM test harness, and the behaviour that
 * regressed (a lazy enlarged image and no neighbour warm-up) is visible as an
 * absent prop.
 */

test("the enlarged lightbox photograph loads eagerly", () => {
  const lightbox = read("src/components/image-lightbox.tsx");
  const shown = lightbox.slice(lightbox.indexOf("asset={image}"));
  const block = shown.slice(0, shown.indexOf("/>"));

  assert.match(block, /\beager\b/, "the image the visitor just asked for must not be lazy");
  assert.doesNotMatch(block, /\bpriority\b/, "the lightbox is not the page LCP, so it is not preloaded");
});

test("the lightbox warms the photographs either side of the one on show", () => {
  const lightbox = read("src/components/image-lightbox.tsx");
  assert.match(lightbox, /const neighbours =/, "the lightbox computes its neighbours");
  assert.match(lightbox, /position - 1 \+ count\) % count/, "the previous image wraps like step() does");
  assert.match(lightbox, /position \+ 1\) % count/, "the next image wraps like step() does");
  assert.match(lightbox, /prefetch\b/, "the neighbours are prefetched, not rendered");
  assert.match(lightbox, /open && count > 1/, "nothing is prefetched while the dialog is closed");
});

test("neighbour prefetching never paints an image or reaches the accessibility tree", () => {
  const hint = prefetchHint(read("src/components/photo.tsx"));

  assert.match(hint, /<link/, "the hint is a link, not an img");
  assert.doesNotMatch(hint, /<img/, "no element is rendered for a prefetched photograph");
  assert.doesNotMatch(hint, /alt=/, "a prefetch carries no text for a screen reader");
  assert.match(hint, /fetchPriority="low"/, "a prefetch must not compete with the visible image");
});

test("a prefetched rendition mirrors the one the image would paint", () => {
  const hint = prefetchHint(read("src/components/photo.tsx"));

  // Same ladder and same sizes as the <img>, so the browser resolves one rung
  // rather than fetching the prefetch and the paint separately.
  assert.match(hint, /imageSrcSet=\{srcSet \|\| undefined\}/);
  assert.match(hint, /imageSizes=\{srcSet \? sizes : undefined\}/);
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
