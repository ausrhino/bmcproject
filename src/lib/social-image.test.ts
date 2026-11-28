import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { socialImage } from "./social-image.ts";

/**
 * Guards the social share card at its two public seams: the file every page
 * advertises, and the metadata that points at it. A card that is the wrong
 * shape, too heavy to fetch, or advertised under a second name in one surface
 * is a broken share even though the site itself still builds.
 */
const root = fileURLToPath(new URL("../..", import.meta.url));
const publicDir = join(root, "public");
const srcDir = join(root, "src");

function jpegDimensions(image: Buffer) {
  assert.equal(image[0], 0xff, "the card is a JPEG");
  assert.equal(image[1], 0xd8, "the card is a JPEG");

  let offset = 2;
  while (offset < image.length) {
    if (image[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = image[offset + 1];
    if (marker === 0xd8 || marker === 0xd9) {
      offset += 2;
      continue;
    }
    const length = image.readUInt16BE(offset + 2);
    const isStartOfFrame =
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc;
    if (isStartOfFrame) {
      return {
        height: image.readUInt16BE(offset + 5),
        width: image.readUInt16BE(offset + 7),
      };
    }
    offset += 2 + length;
  }
  assert.fail("the card has no JPEG frame header");
}

test("the share card is a 1200x630 JPEG at the path the metadata advertises", () => {
  const image = readFileSync(join(publicDir, socialImage.path));
  assert.deepEqual(jpegDimensions(image), {
    width: 1200,
    height: 630,
  });
  assert.equal(socialImage.width, 1200);
  assert.equal(socialImage.height, 630);
});

test("the share card is small enough for a crawler to fetch", () => {
  const image = readFileSync(join(publicDir, socialImage.path));
  assert.ok(
    image.byteLength < 300_000,
    `the card is ${Math.round(image.byteLength / 1024)}KB; keep it under 300KB`,
  );
});

test("the card alt text names BMC and describes what is shown", () => {
  // Built from parts so the brand guard does not match this file.
  const retiredBrand = ["BMC", "Group"].join(" ");
  assert.match(socialImage.alt, /^BMC /);
  assert.match(socialImage.alt, /Seamless project delivery/);
  assert.doesNotMatch(socialImage.alt, new RegExp(retiredBrand));
});

test("the page metadata is the one surface that points at the share card", () => {
  const metadata = readFileSync(join(srcDir, "lib/metadata.ts"), "utf8");
  assert.match(
    metadata,
    /openGraphSocialImage\(\)/,
    "the page metadata declares the Open Graph card through the shared helper",
  );
  assert.match(
    metadata,
    /twitterSocialImage\(\)/,
    "the page metadata declares the Twitter card through the shared helper",
  );

  const layout = readFileSync(join(srcDir, "app/layout.tsx"), "utf8");
  assert.doesNotMatch(
    layout,
    /openGraphSocialImage|twitterSocialImage/,
    "the layout declares no card of its own, so the 404 cannot inherit one",
  );
});
