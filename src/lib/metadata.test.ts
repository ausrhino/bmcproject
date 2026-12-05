import { test } from "node:test";
import assert from "node:assert/strict";

/**
 * Guards the canonical decision itself, not a grep for it. The indexable build
 * is the one that ships, so the module is imported with the launch host set:
 * the source grep this replaces could pass while every page emitted the wrong
 * address.
 */
process.env.NEXT_PUBLIC_SITE_URL = "https://www.bmc.monadel.com.au";
delete process.env.NEXT_PUBLIC_ALLOW_INDEXING;

const { buildPageMetadata, canonicalPath } = await import("./metadata.ts");

test("an indexable build canonicalises a page to its own path", () => {
  assert.equal(canonicalPath("/", true), "/");
  assert.equal(canonicalPath("/about/", true), "/about/");
  assert.equal(canonicalPath("/capabilities/fabrication/", true), "/capabilities/fabrication/");
});

test("a build with no public origin gives the page no canonical", () => {
  assert.equal(canonicalPath("/about/", false), null);
  assert.equal(canonicalPath("/", false), null);
});

test("buildPageMetadata emits the page's own canonical and absolute social URL", () => {
  const metadata = buildPageMetadata({
    description: "Who BMC is, what it delivers and where it works across Victoria.",
    path: "/about/",
  });

  assert.equal(metadata.alternates?.canonical, "/about/");
  assert.equal(metadata.openGraph?.url, "https://www.bmc.monadel.com.au/about/");
  assert.equal(metadata.robots, undefined, "an indexable page carries no robots meta");
});
