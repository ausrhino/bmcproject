import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { imageSrcSet, imageUrl, sourceUrl, widestCandidate } from "./images.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(`${projectRoot}/${path}`, "utf8");

const photo = read("src/components/photo.tsx");
const recovery = read("src/components/photo-failure-recovery.tsx");

test("every transformed photograph carries a committed-file fallback", () => {
  assert.match(
    photo,
    /data-fallback-src=\{srcSet && !media \? widest\.url : undefined\}/,
    "the fallback is the committed source, and is withheld from a media-gated hero",
  );
});

test("the fallback never re-runs the transform that failed", () => {
  const src = "/assets/images/projects/bmc-group-project-wooreen-bess.webp";
  const fallback = widestCandidate(src).url;

  assert.equal(fallback, sourceUrl(src), "the fallback is the committed file");
  assert.equal(fallback.includes("/cdn-cgi/image/"), false, "a fallback that reuses the transform can fail the same way");
  assert.ok(imageSrcSet(src).includes("/cdn-cgi/image/"), "the ladder it replaces does use the transform");
});

test("a source with no ladder is not given a fallback it cannot use", () => {
  // Anything narrower than the first rung is served as itself, so `srcSet` is
  // empty and there is no failing rendition to fall back from.
  assert.equal(imageSrcSet("/assets/brand/customer-logos/customer-logo-apa.svg"), "");
});

test("the retry happens once, not in a loop", () => {
  assert.match(recovery, /retried\.has\(image\)/, "a retried image is recognised");
  assert.match(recovery, /retried\.add\(image\)/, "and marked before the retry");
  const adds = recovery.match(/image\.src = /g) ?? [];
  assert.equal(adds.length, 1, "exactly one assignment drives the retry");
});

test("the failed rendition is removed, so the browser cannot re-pick it", () => {
  assert.match(recovery, /removeAttribute\("srcset"\)/, "srcset is cleared before the fallback");
  assert.match(recovery, /removeAttribute\("sizes"\)/, "sizes is cleared with it");
});

test("a failure that happened before hydration is still recovered", () => {
  // An `error` image does not queue its event for a listener attached later, so
  // hydration alone would miss a tile that failed while the page was still HTML.
  assert.match(recovery, /image\.complete && image\.naturalWidth === 0/, "the sweep detects a pre-hydration failure");
  assert.match(recovery, /document\.querySelectorAll<HTMLImageElement>\("img\[data-fallback-src\]"\)/);
});

test("the error listener captures, because image errors do not bubble", () => {
  assert.match(recovery, /addEventListener\("error", onError, true\)/, "the listener captures");
  assert.match(recovery, /removeEventListener\("error", onError, true\)/, "and is removed on unmount");
});

test("recovery is mounted exactly once, in the layout", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /<PhotoFailureRecovery \/>/, "the layout mounts the recovery");

  for (const path of ["src/components/photo.tsx", "src/components/project-gallery.tsx", "src/components/image-lightbox.tsx"]) {
    assert.doesNotMatch(read(path), /<PhotoFailureRecovery/, `${path} must not mount a second document listener`);
  }
});

test("an enlarged diagram asks for one wide rendition and keeps its fallback", () => {
  // A zoomed diagram bypasses the ladder rather than widening it: the browser
  // must not pick a smaller rung for the copy the visitor opened to read. Off
  // under `next dev` (no srcSet) it stays on the committed file.
  assert.match(photo, /const enlargedSrc =[\s\S]*?enlarged && srcSet \? imageUrl\(asset\.src, ENLARGED_WIDTH, options\) : undefined/);
  assert.match(photo, /src=\{media \? NO_PHOTO : enlargedSrc \?\? widest\.url\}/);
  assert.match(photo, /srcSet=\{media \|\| enlargedSrc \? undefined : srcSet \|\| undefined\}/);
  assert.ok(
    imageUrl(
      "/assets/images/locations/bmc-group-operating-locations-australia.webp",
      2560,
    ).includes("width=2560"),
    "the edge is asked for a rendition wider than the 1920px source",
  );
});
