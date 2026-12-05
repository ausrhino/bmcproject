import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import {
  RENDITION_ROLES,
  RENDITION_ROLE_WIDTHS,
  imageSrcSet,
  renditionUrl,
  sourceUrl,
  widestCandidate,
} from "./images.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readFileSync(`${projectRoot}/${path}`, "utf8");

const photo = read("src/components/photo.tsx");
const zoom = read("src/components/image-zoom.tsx");

test("Photo owns the retry, with no sibling listener or document sweep", () => {
  // The fallback used to cross files through `data-fallback-src`, a document
  // listener and a `querySelectorAll` sweep. It is now the element's own error.
  assert.match(photo, /onError=\{onError\}/, "the image hears its own error");
  assert.match(photo, /imageRef = useRef<HTMLImageElement>/, "it holds a ref to the element");
  assert.doesNotMatch(photo, /data-fallback-src/, "no attribute crosses the boundary any more");
  assert.doesNotMatch(photo, /querySelectorAll/, "and no document sweep guards it");
});

test("the retry happens once, not in a loop", () => {
  assert.match(photo, /retried\.current/, "a retried image is remembered");
  const sets = photo.match(/retried\.current = true/g) ?? [];
  assert.equal(sets.length, 1, "exactly one place marks the retry");
  const adds = photo.match(/image\.src = /g) ?? [];
  assert.equal(adds.length, 1, "exactly one assignment drives the retry");
});

test("the failed rendition is removed, so the browser cannot re-pick it", () => {
  assert.match(photo, /removeAttribute\("srcset"\)/, "srcset is cleared before the fallback");
  assert.match(photo, /removeAttribute\("sizes"\)/, "sizes is cleared with it");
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
  // empty and the retry starts disabled.
  assert.equal(imageSrcSet("/assets/brand/customer-logos/customer-logo-apa.svg"), "");
  assert.match(photo, /useRef\(srcSet === ""\)/, "no ladder means nothing to retry");
});

test("a failure that happened before hydration is still recovered", () => {
  // An `error` image does not queue its event for a listener attached later, so
  // the mount effect recognises it by intrinsic width instead.
  assert.match(photo, /image\.complete && image\.naturalWidth === 0/, "the mount effect detects a pre-hydration failure");
});

test("a media-gated hero is never retried into existence", () => {
  // Its `src` is `NO_PHOTO` because the query did not match: a "failure" there
  // must not swap in the hero the phone is deliberately not showing.
  assert.match(photo, /if \(retried\.current \|\| media\) return;/, "gated photographs bail before the retry");
});

test("no sibling recovery is mounted anywhere", () => {
  for (const path of ["src/app/layout.tsx", "src/components/project-gallery.tsx", "src/components/image-lightbox.tsx"]) {
    assert.doesNotMatch(read(path), /PhotoFailureRecovery/, `${path} must not mount a document listener`);
  }
});

test("a call site asks for a role, not a width", () => {
  assert.match(zoom, /role="enlarged"/, "the zoomed diagram asks for the enlarged role");
  assert.match(zoom, /renditionUrl\(asset\.src, "original", imageOptions\)/, "Open original asks for the original role");
  assert.doesNotMatch(zoom, /2560/, "and no call site names the enlarged width");
  assert.doesNotMatch(zoom, /sourceUrl\(/, "nor composes the committed URL itself");
});

test("transforms are deliberately withheld from a call site that uses them off", () => {
  assert.match(photo, /renditionUrl\(asset\.src, role, options\)/, "the enlarged rendition uses the call's options, not imageOptions");
});

test("every role resolves to a rendition, and only enlarged upscales", () => {
  const src = "/assets/images/locations/bmc-group-operating-locations-australia.webp";

  assert.ok(renditionUrl(src, "enlarged").includes("width=2560"), "the enlarged role is asked for wider than the 1920px source");
  assert.equal(renditionUrl(src, "thumbnail"), sourceUrl(src), "thumbnail is the ladder's widest, the committed file");
  assert.equal(renditionUrl(src, "lightbox"), sourceUrl(src), "lightbox is the same committed file");
  assert.equal(renditionUrl(src, "original"), sourceUrl(src), "original is the committed file, untransformed");
  assert.equal(RENDITION_ROLE_WIDTHS.original, null, "no URL composes a width for the original");
  assert.equal(RENDITION_ROLES.length, 4, "the vocabulary has all four roles");
});
