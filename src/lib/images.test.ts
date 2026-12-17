import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { buildImageManifest } from "../../scripts/generate-image-manifest.mjs";
import { IMAGE_HOST } from "../../scripts/deploy-config.mjs";
import { imageManifest } from "../data/image-manifest.ts";
import { offenders, readSource, scan } from "./source-scan.ts";
import {
  IMAGE_LADDER,
  IMAGE_QUALITY,
  IMAGE_SIZES,
  MAX_SOURCE_EDGE,
  imageCandidates,
  imageSrcSet,
  imageTransformsEnabled,
  imageUrl,
  resolveImageBaseUrl,
  sourceUrl,
  widestCandidate,
} from "./images.ts";

const srcRoot = fileURLToPath(new URL("..", import.meta.url));
const photo = "/assets/images/general/bmc-group-team-on-industrial-site.webp";
const small =
  "/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-energyaustralia-bushing-replacement.webp";

test("an empty base keeps transform URLs same-origin", () => {
  assert.equal(resolveImageBaseUrl(undefined), "");
  assert.equal(resolveImageBaseUrl("   "), "");
  assert.match(imageUrl(photo, 480), /^\/cdn-cgi\/image\//);
  assert.equal(sourceUrl(photo), photo);
});

test("a configured base is trimmed and made absolute", () => {
  assert.equal(resolveImageBaseUrl(`${IMAGE_HOST}//`), IMAGE_HOST);
  assert.ok(
    imageUrl(photo, 768, { baseUrl: IMAGE_HOST }).startsWith(`${IMAGE_HOST}/cdn-cgi/image/`),
    "a transform URL sits on the configured host",
  );
  assert.equal(sourceUrl(photo, IMAGE_HOST), `${IMAGE_HOST}${photo}`);
});

test("the transform URL carries the width, format, quality and the fallback", () => {
  const url = imageUrl(photo, 1280);
  assert.match(url, /width=1280/);
  assert.match(url, /format=auto/);
  assert.match(url, new RegExp(`quality=${IMAGE_QUALITY}`));
  assert.match(url, /fit=scale-down/);
  assert.match(url, /onerror=redirect/);
  assert.ok(url.endsWith(photo), "the source path stays last so Cloudflare can fetch it");
});

test("the committed source is the widest rendition, and the only one above 1280", () => {
  for (const [src, { width }] of Object.entries(imageManifest)) {
    const candidates = imageCandidates(src);
    const widths = candidates.map((candidate) => candidate.width);

    assert.deepEqual(widths, [...widths].sort((a, b) => a - b), `${src} candidates are not ascending`);
    assert.equal(new Set(widths).size, widths.length, `${src} has duplicate widths`);
    assert.equal(widestCandidate(src).width, width, `${src} does not end at its source width`);
    assert.equal(widestCandidate(src).url, sourceUrl(src), `${src} does not end at the source file`);

    for (const transformed of candidates.slice(0, -1)) {
      assert.ok(
        (IMAGE_LADDER as readonly number[]).includes(transformed.width),
        `${src} transforms at ${transformed.width}px, which is not a ladder rung`,
      );
      assert.match(transformed.url, /\/cdn-cgi\/image\//);
    }

    assert.ok(
      candidates.filter((candidate) => candidate.width > 1280).length <= 1,
      `${src} asks the edge for a rendition above 1280, where Cloudflare falls back to WebP`,
    );
  }
});

test("a source narrower than the first rung is served as itself only", () => {
  const { width } = imageManifest[small];
  assert.ok(width < IMAGE_LADDER[0]);
  assert.deepEqual(imageCandidates(small), [{ url: small, width }]);
  assert.equal(imageSrcSet(small).includes("/cdn-cgi/image/"), false, "and it is never transformed");
});

test("the srcset lists every candidate with its width descriptor", () => {
  const srcSet = imageSrcSet(photo);
  const entries = srcSet.split(", ");
  const candidates = imageCandidates(photo);
  assert.equal(entries.length, candidates.length);
  for (const [index, entry] of entries.entries()) {
    assert.ok(entry.endsWith(` ${candidates[index].width}w`), `${entry} should carry a width`);
  }
  assert.ok(entries[entries.length - 1].includes(photo), "the source is the last srcset entry");
});

test("transforms off falls back to the committed file with no srcset", () => {
  assert.equal(imageSrcSet(photo, { transforms: false }), "");
  assert.deepEqual(imageCandidates(photo, { transforms: false }), [
    { url: photo, width: imageManifest[photo].width },
  ]);
  assert.equal(imageUrl(photo, 480, { transforms: false }), photo);
  assert.equal(imageTransformsEnabled("off"), false);
  assert.equal(imageTransformsEnabled(undefined), true);
  assert.equal(imageTransformsEnabled("on"), true);
});

test("every sizes preset describes a width, not a height", () => {
  for (const [name, sizes] of Object.entries(IMAGE_SIZES)) {
    assert.match(sizes, /vw|px/, `${name} should resolve to a length`);
  }
});

test("customer raster logos use the transform ladder while vector logos stay committed", () => {
  const raster = "/assets/brand/customer-logos/customer-logo-powercor.png";
  const vector = "/assets/brand/customer-logos/customer-logo-apa.svg";

  assert.ok(imageSrcSet(raster).includes("/cdn-cgi/image/"), "a raster logo gets a ladder");
  assert.equal(imageSrcSet(vector), "", "an SVG logo has no transform ladder");
  assert.equal(imageUrl(vector, 480), vector, "an SVG logo is served as committed");

  const marquee = readSource(srcRoot, "components/logo-marquee.tsx") ?? "";
  assert.match(marquee, /sizes=\{IMAGE_SIZES\.logo\}/, "the marquee asks for the logo rendition");
  assert.doesNotMatch(
    marquee,
    /transform=\{false\}/,
    "customer logos are not forced back to their full-size originals",
  );
});

test("the capability card size caps the desktop rung instead of scaling with the viewport", () => {
  assert.match(IMAGE_SIZES.card, /\(min-width:\s*1280px\)\s*400px/);
});

test("a full-bleed hero never asks for more than the top ladder rung", () => {
  /**
   * Above the top rung the browser can only pick the committed source, which is
   * 2-3x the 1280 rendition (R3 measured 296,641 B vs 129,312 B at 1350 px). The
   * cap is the rung, so the widest viewport still settles on a transformed AVIF.
   */
  const cap = [...IMAGE_SIZES.hero.matchAll(/\(min-width:\s*(\d+)px\)\s*(\d+)px/g)];
  assert.equal(cap.length, 1, "the hero declares exactly one minimum-width cap");

  const [, breakpoint, rung] = cap[0];
  assert.equal(
    Number(breakpoint),
    IMAGE_LADDER[IMAGE_LADDER.length - 1],
    "the cap starts at the top rung's breakpoint",
  );
  assert.equal(Number(rung), IMAGE_LADDER[IMAGE_LADDER.length - 1], "the cap is the top rung");
  assert.match(IMAGE_SIZES.hero, /,\s*100vw$/, "narrower viewports still render full-bleed");
});

test("the checked-in manifest matches the files on disk", async () => {
  const generated = await buildImageManifest();
  assert.deepEqual(
    imageManifest,
    generated,
    "src/data/image-manifest.ts is stale. Run `npm run images:manifest`.",
  );
});

test("every image the components reference has a manifest entry", () => {
  const referenced = new Set<string>();

  for (const line of scan({ root: srcRoot, include: "**/*.{ts,tsx}" })) {
    for (const match of line.text.matchAll(/"(\/assets\/[^"]+\.(?:webp|png|jpe?g|avif|svg))"/g)) {
      referenced.add(match[1]);
    }
  }

  assert.ok(referenced.size > 50, "expected the site to reference its asset library");
  for (const src of referenced) {
    assert.ok(imageManifest[src], `${src} is referenced but missing from the manifest`);
  }
});

test("no page renders a raw img outside the primitive", () => {
  const rawImages = offenders(
    scan({ root: srcRoot, include: "**/*.tsx" }),
    /<img\b/,
    ["components/photo.tsx"],
  );

  assert.deepEqual(
    rawImages.map((line) => line.where),
    [],
    "render images through the Photo component so srcset and intrinsic size cannot be skipped",
  );
});

test("no page paints an asset URL as a CSS background", () => {
  const painted = [
    offenders(
      scan({ root: srcRoot, include: "**/*.tsx" }),
      /background(-image)?\s*:\s*[^;]*url\(\s*["']?\/assets\//,
    ),
    offenders(
      scan({ root: srcRoot, include: "**/*.tsx" }),
      /backgroundImage\s*:\s*[^,}]*url\([^)]*\/assets\//,
    ),
  ].flat();

  assert.deepEqual(
    painted.map((line) => line.where),
    [],
    "a background image bypasses srcset and intrinsic size; render it through the Photo component",
  );
});

test("committed photographs stay inside the edge ceiling the source can serve", () => {
  const oversized = Object.entries(imageManifest)
    .filter(([src]) => src.startsWith("/assets/images/"))
    .filter(([, { width, height }]) => Math.max(width, height) > MAX_SOURCE_EDGE)
    .map(([src]) => src);

  assert.deepEqual(
    oversized,
    [],
    `re-encode these sources so no edge exceeds ${MAX_SOURCE_EDGE}px before committing them`,
  );
});
