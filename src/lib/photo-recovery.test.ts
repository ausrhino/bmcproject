import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  RENDITION_ROLES,
  RENDITION_ROLE_WIDTHS,
  fallbackUrl,
  imageAsset,
  imageSrcSet,
  renditionUrl,
  shouldRetry,
  sourceUrl,
  widestCandidate,
} from "./images.ts";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

const photo = read("src/components/photo.tsx");
const zoom = read("src/components/image-zoom.tsx");

/**
 * The recovery rules are `shouldRetry` and `fallbackUrl` in `lib/images.ts`, so
 * most of this suite calls them with inputs. What stays a source check is only
 * what the file layout itself must guarantee: no raw `<img>`/sibling recovery
 * outside `Photo`, and no call site naming a width.
 */

const photoAsset = imageAsset("/assets/images/projects/bmc-group-project-wooreen-bess.webp");

test("the retry happens once, not in a loop", () => {
  const srcSet = imageSrcSet(photoAsset);
  assert.ok(srcSet, "the fixture carries a ladder, or there is nothing to retry");

  assert.equal(
    shouldRetry({ retried: false, srcSet }),
    true,
    "the first failure gets its retry",
  );
  assert.equal(
    shouldRetry({ retried: true, srcSet }),
    false,
    "a second failure is left alone instead of hammering the edge",
  );
});

test("the fallback never re-runs the transform that failed", () => {
  const fallback = fallbackUrl(photoAsset).url;

  assert.equal(fallback, sourceUrl(photoAsset.src), "the fallback is the committed file");
  assert.equal(
    fallback.includes("/cdn-cgi/image/"),
    false,
    "a fallback that reuses the transform can fail the same way",
  );
  assert.equal(fallbackUrl(photoAsset).width, photoAsset.width, "it keeps the source's width");
  assert.ok(imageSrcSet(photoAsset).includes("/cdn-cgi/image/"), "the ladder it replaces does use the transform");
});

test("a source with no ladder is not given a fallback it cannot use", () => {
  const vector = "/assets/brand/customer-logos/customer-logo-apa.svg";
  const srcSet = imageSrcSet(vector);

  assert.equal(srcSet, "", "SVG artwork is served as committed, so there is no ladder");
  assert.equal(
    shouldRetry({ retried: false, srcSet }),
    false,
    "with no ladder there is nothing to fall back from",
  );
});

test("a media-gated hero is never retried into existence", () => {
  // Its `src` is `NO_PHOTO` because the query did not match: a "failure" there
  // must not swap in the hero the phone is deliberately not showing.
  assert.equal(
    shouldRetry({ retried: false, media: "(min-width: 768px)", srcSet: imageSrcSet(photoAsset) }),
    false,
    "a gated photograph bails before the retry",
  );
  assert.equal(
    shouldRetry({ retried: false, media: "", srcSet: imageSrcSet(photoAsset) }),
    true,
    "an unmatched query alone does not disable the retry",
  );
});

test("Photo asks the two rules instead of carrying them", () => {
  assert.match(photo, /shouldRetry\(/, "the component delegates the decision");
  assert.match(photo, /fallbackUrl\(/, "and the fallback URL");
  assert.doesNotMatch(photo, /retried\.current \|\| media/, "the bail is no longer inline");
});

test("no sibling recovery is mounted anywhere", () => {
  for (const path of ["src/app/layout.tsx", "src/components/project-gallery.tsx", "src/components/image-lightbox.tsx"]) {
    assert.doesNotMatch(read(path), /PhotoFailureRecovery/, `${path} must not mount a document listener`);
  }
  assert.doesNotMatch(photo, /data-fallback-src/, "no attribute crosses the boundary");
  assert.doesNotMatch(photo, /querySelectorAll/, "and no document sweep guards the retry");
});

test("a call site asks for a role, not a width", () => {
  // The zoom composits its role onto the opened copy; a diagram keeps the
  // upscaling `enlarged` default, and a photograph opts into `lightbox`.
  assert.match(zoom, /role = "enlarged"/, "the zoomed diagram defaults to the enlarged role");
  assert.match(zoom, /role=\{role\}/, "the opened copy takes the call site's role");
  assert.match(zoom, /renditionUrl\(asset, "original", imageOptions\)/, "Open original asks for the original role");
  assert.doesNotMatch(zoom, /2560/, "and no call site names the enlarged width");
  assert.doesNotMatch(zoom, /sourceUrl\(/, "nor composes the committed URL itself");
});

test("transforms are deliberately withheld from a call site that uses them off", () => {
  assert.match(photo, /renditionUrl\(asset, role, options\)/, "the enlarged rendition uses the call's options, not imageOptions");
});

test("every role resolves to a rendition, and only enlarged upscales", () => {
  const asset = imageAsset("/assets/images/locations/bmc-group-operating-locations-australia.webp");

  assert.ok(renditionUrl(asset, "enlarged").includes("width=2560"), "the enlarged role is asked for wider than the 1920px source");
  assert.equal(renditionUrl(asset, "thumbnail"), sourceUrl(asset.src), "thumbnail is the ladder's widest, the committed file");
  assert.equal(renditionUrl(asset, "lightbox"), sourceUrl(asset.src), "lightbox is the same committed file");
  assert.equal(renditionUrl(asset, "original"), sourceUrl(asset.src), "original is the committed file, untransformed");
  assert.equal(RENDITION_ROLE_WIDTHS.original, null, "no URL composes a width for the original");
  assert.equal(RENDITION_ROLES.length, 4, "the vocabulary has all four roles");
});

test("a role asked for by string still resolves through the ladder", () => {
  // The string overload is for callers that hold only a path; it composes the
  // asset internally rather than skipping the manifest.
  assert.equal(renditionUrl(photoAsset.src, "thumbnail"), renditionUrl(photoAsset, "thumbnail"));
  assert.equal(widestCandidate(photoAsset.src).url, widestCandidate(photoAsset).url);
});
