import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import assert from "node:assert/strict";
import { MOTION } from "./motion.ts";
import {
  DRAWER_ROW_CLASS,
  LOGO_CLASS,
  NAV_TYPE_CLASS,
  STICKY_HEADER_CLEARANCE,
} from "./shell-policy.ts";

/**
 * The one transition and the header's shell values live in modules now, so their
 * callers import them instead of re-typing a class string. This suite holds the
 * facts that make that worth doing: the constants are the agreed values, and
 * nobody has typed the transition out by hand beside the import.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

test("the documented transition is the one the site moves on", () => {
  assert.equal(MOTION, "transition-all duration-300 ease-in-out");
});

test("nothing hand-writes the transition beside its import", () => {
  const offenders: string[] = [];
  for (const file of sourceFiles(srcRoot)) {
    if (/\.test\.ts$/.test(file) || file.endsWith(join("lib", "motion.ts"))) continue;
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .forEach((line, index) => {
        const transitioned = /\btransition(?:-\w+)?\b/.test(line);
        const timed = /\bduration-\d+/.test(line);
        const enterExit = /\bduration-\d+/.test(line) && /data-\[state=/.test(line);
        if (transitioned && timed && !enterExit) {
          offenders.push(
            `${relative(srcRoot, file).replace(/\\/g, "/")}:${index + 1}: ${line.trim()}`,
          );
        }
      });
  }
  assert.deepEqual(offenders, [], "every transition is imported from lib/motion.ts");
});

test("the header's shell values are the agreed measurements", () => {
  assert.equal(LOGO_CLASS, "h-12 w-auto sm:h-16");
  assert.equal(NAV_TYPE_CLASS, "text-lg");
  assert.match(
    DRAWER_ROW_CLASS,
    /whitespace-normal/,
    "a drawer row wraps rather than running under the edge",
  );
  assert.match(
    DRAWER_ROW_CLASS,
    /text-base/,
    "the drawer steps down from the bar's type size",
  );
  assert.equal(STICKY_HEADER_CLEARANCE, "6.5rem");
});
