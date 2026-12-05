import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { projectAnchor, projects } from "./projects.ts";
import {
  marketProof,
  marketSectors,
  markets,
  marketsBackdrop,
  marketsSummary,
  type MarketName,
} from "./markets.ts";

/** Resolve a site-relative asset path against `public/`. */
const publicFile = (src: string) =>
  fileURLToPath(new URL(`../../public${src}`, import.meta.url));

/**
 * Guards the markets band's data: the seven sectors come from the client's
 * brief, each needs one line the panel can show and one background photograph,
 * and every project the band links to must resolve to an anchor the projects
 * page actually renders.
 */
test("the seven markets are named once each, in the client's order", () => {
  assert.deepEqual(
    markets.map((market) => market.name),
    [
      "Renewable Energy",
      "Power",
      "Water",
      "Petrochemical",
      "Oil & Gas",
      "Infrastructure",
      "Pulp & Paper",
    ],
  );
  assert.equal(new Set(markets.map((market) => market.name)).size, markets.length);
});

test("every market carries one sentence for the panel", () => {
  for (const market of markets) {
    assert.ok(market.line.trim().length > 0, `${market.name} has a line`);
    assert.match(market.line, /\.$/, `${market.name}'s line is a sentence`);
    assert.doesNotMatch(
      market.line,
      /\s{2,}/,
      `${market.name}'s line has no doubled spaces`,
    );
  }
});

test("the summary is the client's supplied wording, unbroken", () => {
  assert.match(
    marketsSummary,
    /^With integrated civil, electrical, mechanical and fabrication capabilities/,
  );
  assert.match(
    marketsSummary,
    /specialist workshop capabilities, we support the delivery of critical infrastructure\.$/,
  );
});

test("every market carries its own backdrop photograph that exists", () => {
  const sources = markets.map((market) => market.image.src);
  assert.equal(
    new Set(sources).size,
    sources.length,
    "no two sectors share a backdrop",
  );

  for (const market of markets) {
    assert.match(
      market.image.src,
      /^\/assets\/images\/.+\.webp$/,
      `${market.name} points at a site webp asset`,
    );
    assert.ok(
      existsSync(publicFile(market.image.src)),
      `${market.name}'s photograph exists in public/`,
    );
    assert.ok(
      market.image.width > 0 && market.image.height > 0,
      `${market.name}'s photograph has dimensions`,
    );
  }

  assert.ok(
    existsSync(publicFile(marketsBackdrop.src)),
    "the default backdrop exists in public/",
  );
  assert.ok(
    marketsBackdrop.width > 0 && marketsBackdrop.height > 0,
    "the default backdrop has dimensions",
  );
});

test("every project's market is one of the named market keys", () => {
  // The guarantee is a type: `Project["market"]` is `MarketName`, so filing a
  // project under a name the strip does not carry fails `tsc`. This line keeps
  // the union imported and would fail the build if the types drifted apart.
  const filed: readonly MarketName[] = projects.map((project) => project.market);
  assert.ok(filed.length > 0, "the projects list is populated");
});

test("each market's proof is its filed projects, capped at three, linked to their cards", () => {
  for (const market of markets) {
    const filed = projects.filter((project) => project.market === market.name);
    const proof = marketProof(market.name);

    assert.ok(proof.length <= 3, `${market.name} links at most three projects`);
    assert.deepEqual(
      proof.map((item) => item.title),
      filed.slice(0, 3).map((project) => project.title),
      `${market.name} proves itself with the first three projects filed under it`,
    );

    for (const item of proof) {
      const project = filed.find((candidate) => candidate.title === item.title);
      assert.ok(project, `${market.name}'s proof names a filed project`);
      assert.equal(item.client, project.client);
      assert.equal(item.href, `/projects/#${projectAnchor(project.title)}`);
    }
  }
});

test("a market with no filed work is proof-less rather than erroring", () => {
  // Petrochemical is named in the strip before a facility is filed under it, so
  // its panel shows the line alone; the reducer and the panel both handle an
  // empty proof list. The derivation itself still answers for any market.
  assert.ok(Array.isArray(marketProof("Petrochemical")), "a proof-less market answers with a list");
});

test("marketSectors carries the strip's order with each sector's proof", () => {
  assert.deepEqual(
    marketSectors.map((sector) => sector.name),
    markets.map((market) => market.name),
  );
  for (const sector of marketSectors) {
    assert.deepEqual(sector.proof, marketProof(sector.name), `${sector.name}'s proof is derived, not hand-listed`);
  }
});

test("project anchors are unique and URL-safe", () => {
  const anchors = projects.map((project) => projectAnchor(project.title));

  assert.equal(new Set(anchors).size, anchors.length, "no two cards share an anchor");

  for (const anchor of anchors) {
    assert.match(anchor, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `"${anchor}" is a clean fragment`);
  }
});

test("the anchor helper folds punctuation rather than dropping words", () => {
  assert.equal(
    projectAnchor("EGP Reversal & Expansion"),
    "egp-reversal-and-expansion",
  );
  assert.equal(
    projectAnchor("220kV Bushing Replacement for Six Unit Transformers"),
    "220kv-bushing-replacement-for-six-unit-transformers",
  );
});
