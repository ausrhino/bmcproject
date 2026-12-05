import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { monadelphousUrls } from "./company.ts";
import { markets } from "./markets.ts";
import { capabilities } from "./capabilities.ts";

/**
 * Guards the company facts: the brand line, the Morwell address and the
 * Monadelphous URLs are written once in `company.ts`, every market a project
 * or capability names is a key of the markets strip (a type: `MarketName`).
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

const COMPANY_SOURCE = "data/company.ts";

/** The guard's own source is a test, so it names the hosts it hunts for. */
const SELF = "data/company.test.ts";

function offenders(pattern: RegExp): string[] {
  return sourceFiles(srcRoot)
    .map((file) => relative(srcRoot, file).replace(/\\/g, "/"))
    .filter((file) => file !== COMPANY_SOURCE && file !== SELF)
    .flatMap((file) =>
      readFileSync(join(srcRoot, file), "utf8")
        .split(/\r?\n/)
        .flatMap((line, index) =>
          pattern.test(line) ? [`${file}:${index + 1}: ${line.trim()}`] : [],
        ),
    );
}

test("the brand line is written only in company.ts", () => {
  assert.deepEqual(offenders(/BMC, a Monadelphous business/), []);
});

test("the Morwell address is written only in company.ts", () => {
  assert.deepEqual(offenders(/6 Minchington Road, Morwell VIC 3840/), []);
});

test("the Monadelphous URLs are written only in company.ts", () => {
  assert.deepEqual(offenders(/monadelphous\.com\.au/), []);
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
