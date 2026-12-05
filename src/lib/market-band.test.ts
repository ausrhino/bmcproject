import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { readSource } from "./source-scan.ts";

/**
 * The markets band's rules live in `lib/market-selection.ts`, where events can
 * be fed to them without a browser, and its proof data in `data/markets.ts`.
 * The component used to decide the pin, the preview and the cross-fade in its
 * own render, with two `useState` cells and a state write mid-render to schedule
 * the outgoing photograph; the page filtered and anchored the proof in its
 * module scope. These assertions keep the component a dispatcher and the page a
 * consumer, so the rules cannot be entangled again without a failing test.
 */

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

const selector = read("src/components/market-selector.tsx");
const page = read("src/app/page.tsx");

test("the band's state is one reducer, not a hand-built setState pair", () => {
  assert.match(selector, /useReducer\(/, "the band reads its state from a reducer");
  assert.match(selector, /marketReducer/, "and it is the tested one");
  assert.doesNotMatch(selector, /useState/, "no pin, preview or fade state of its own");
});

test("every event the reducer knows reaches it from the band", () => {
  for (const event of ["preview", "press", "leave", "escape", "settled"]) {
    assert.match(
      selector,
      new RegExp(`type:\\s*"${event}"`),
      `${event} reaches the reducer`,
    );
  }
});

test("the touch preview is gated at the event, not by the component's own rule", () => {
  assert.match(
    selector,
    /hoverable: event\.pointerType === "mouse"/,
    "a touch pointer does not ask for a preview",
  );
});

test("the page renders the sectors the data module derives", () => {
  assert.match(
    page,
    /import \{[^}]*marketSectors[^}]*\} from "@\/data\/markets"/,
    "the page imports the derived sectors",
  );
  assert.doesNotMatch(page, /project\.market === market\.name/, "it no longer filters projects itself");
  assert.doesNotMatch(page, /href: `\/projects\/#/, "nor composes proof links itself");
});

test("the home grid reads each capability's featured band, not a slug list of its own", () => {
  assert.match(
    page,
    /import \{[^}]*publishedCapabilities[^}]*\} from "@\/data\/capabilities"/,
    "the grid reads the published capabilities",
  );
  assert.match(
    page,
    /capability\.featured === "core"/,
    "the core band filters on the data's placement",
  );
  assert.match(
    page,
    /capability\.featured === "supporting"/,
    "the supporting band filters on the data's placement",
  );
  assert.doesNotMatch(
    page,
    /Slugs\s*=\s*\[/,
    "a page-local list of capability slugs would put publishing back in two places",
  );
});
