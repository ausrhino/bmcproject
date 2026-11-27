import { test } from "node:test";
import assert from "node:assert/strict";
import { projectAnchor, projects } from "./projects.ts";
import { markets, marketsSummary } from "./markets.ts";

/**
 * Guards the markets strip's data: the seven sectors come from the client's
 * brief, each needs one line the panel can show, and every project the strip
 * links to must resolve to an anchor the projects page actually renders.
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

test("every project belongs to one of the named markets", () => {
  const names = new Set<string>(markets.map((market) => market.name));

  for (const project of projects) {
    assert.ok(
      names.has(project.market),
      `${project.title} is filed under "${project.market}", which the strip names`,
    );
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
    projectAnchor("220kV Bushing Replacement — Six Unit Transformers"),
    "220kv-bushing-replacement-six-unit-transformers",
  );
});
