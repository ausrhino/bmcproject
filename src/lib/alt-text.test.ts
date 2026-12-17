import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { capabilities } from "../data/capabilities.ts";
import { projects } from "../data/projects.ts";
import { markets, marketsBackdrop } from "../data/markets.ts";
import { workshops } from "../data/claims.ts";
import { readSource } from "./source-scan.ts";

/**
 * Guards the alt-text contract: every photograph and decorative mark carries
 * descriptive alt text (crawlers and failed loads need it) and no image ships
 * with an empty alt attribute. Decorative images stay out of the accessibility
 * tree with `ariaHidden` at their call site instead.
 */
const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

test("no component renders an empty alt attribute", () => {
  for (const file of [
    "src/app/page.tsx",
    "src/app/not-found.tsx",
    "src/app/about/page.tsx",
    "src/app/careers/page.tsx",
    "src/app/projects/page.tsx",
    "src/components/capability-card.tsx",
    "src/components/capability-gallery.tsx",
    "src/components/hero-slides.tsx",
    "src/components/image-lightbox.tsx",
    "src/components/logo-marquee.tsx",
    "src/components/market-selector.tsx",
    "src/components/page-hero.tsx",
    "src/components/project-gallery.tsx",
  ]) {
    assert.doesNotMatch(read(file), /alt=""/, `${file} leaves no image alt empty`);
  }
});

test("every content photograph carries a non-empty alt description", () => {
  const assets = [
    ...capabilities.flatMap((capability) => [
      capability.heroImage,
      ...(capability.homeImage ? [capability.homeImage] : []),
      ...capability.gallery,
    ]),
    ...projects.map((project) => project.image),
    marketsBackdrop,
    ...markets.map((market) => market.image),
    ...workshops.map((workshop) => workshop.image),
  ];

  for (const asset of assets) {
    assert.ok(
      typeof asset.alt === "string" && asset.alt.trim().length > 0,
      `${asset.src} has descriptive alt text`,
    );
  }
});

test("the data-only assets in site.ts all carry alt text", () => {
  const source = read("src/data/site.ts");
  const calls = [...source.matchAll(/imageAsset\(\s*"([^"]+)"\s*(?:,\s*"([^"]+)"\s*)?,?\s*\)/g)];

  assert.ok(calls.length >= 23, "the values and customer logos are read");
  for (const call of calls) {
    assert.ok(call[2]?.trim(), `${call[1]} has descriptive alt text`);
  }
});
