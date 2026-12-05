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
import { offenders, scan } from "./source-scan.ts";

/**
 * The one transition and the header's shell values live in modules now, so their
 * callers import them instead of re-typing a class string. This suite holds the
 * facts that make that worth doing: the constants are the agreed values, and
 * nobody has typed the transition out by hand beside the import.
 *
 * The "nobody hand-writes it" half genuinely has no runtime interface: a
 * component can write `transition-all duration-200` in any className and no
 * module would hear about it, so the scanner reads every non-test script line
 * once through `source-scan.ts`. Only `lib/motion.ts` itself may spell it.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));

test("the documented transition is the one the site moves on", () => {
  assert.equal(MOTION, "transition-all duration-300 ease-in-out");
});

test("nothing hand-writes the transition beside its import", () => {
  const sourceLines = scan({
    root: srcRoot,
    include: "**/*.{ts,tsx}",
    exclude: ["**/*.test.ts", "**/*.test.tsx", "lib/motion.ts"],
  });

  // A line offends when it carries both a transition and a duration, unless it
  // drives enter/exit states, which are not the interactive transition.
  const handWritten = /(?=.*\btransition(?:-\w+)?\b)(?=.*\bduration-\d+)/;
  const enterExit = /data-\[state=/;
  const found = offenders(sourceLines, handWritten)
    .filter((line) => !enterExit.test(line.text))
    .map((line) => line.where);

  assert.deepEqual(found, [], "every transition is imported from lib/motion.ts");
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
