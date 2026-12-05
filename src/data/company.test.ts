import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { monadelphousUrls } from "./company.ts";
import { markets } from "./markets.ts";
import { capabilities } from "./capabilities.ts";
import { offenders, scan } from "../lib/source-scan.ts";

/**
 * Guards the company facts: the brand line, the Morwell address and the
 * Monadelphous URLs are written once in `company.ts`, every market a project
 * or capability names is a key of the markets strip (a type: `MarketName`).
 *
 * The "written once" half has no runtime interface: a page can type the
 * address into a heading without importing anything, so every script line is
 * scanned once through `source-scan.ts`.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

const COMPANY_SOURCE = "data/company.ts";

/** The guard's own source is a test, so it names the hosts it hunts for. */
const SELF = "data/company.test.ts";

const sourceLines = scan({ root: srcRoot, include: "**/*.ts" });

function writtenElsewhere(pattern: RegExp): string[] {
  return offenders(sourceLines, pattern, [COMPANY_SOURCE, SELF]).map((line) => line.where);
}

test("the brand line is written only in company.ts", () => {
  assert.deepEqual(writtenElsewhere(/BMC, a Monadelphous business/), []);
});

test("the Morwell address is written only in company.ts", () => {
  assert.deepEqual(writtenElsewhere(/6 Minchington Road, Morwell VIC 3840/), []);
});

test("the Monadelphous URLs are written only in company.ts", () => {
  assert.deepEqual(writtenElsewhere(/monadelphous\.com\.au/), []);
  for (const url of Object.values(monadelphousUrls)) {
    assert.match(url, /^https:\/\/(www\.|careers\.)?monadelphous\.com\.au\//);
  }
});

test("every capability serves markets the strip names", () => {
  const keys = new Set<string>(markets.map((market) => market.name));
  for (const capability of capabilities) {
    for (const market of capability.markets) {
      assert.ok(keys.has(market), `${capability.slug} serves "${market}"`);
    }
  }
});
