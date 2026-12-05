import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  capabilityHref,
  getCapability,
  retiredCapabilities,
} from "../data/capabilities.ts";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

/** The rule lines from the static host's redirects file, comments and blanks removed. */
const rules = read("public/_redirects")
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"))
  .map((line) => line.split(/\s+/));

const hasRule = (from: string, to: string, status: string) =>
  rules.some(([ruleFrom, ruleTo, ruleStatus]) =>
    ruleFrom === from && ruleTo === to && ruleStatus === status);

test("every retired capability slug redirects permanently, with and without the trailing slash", () => {
  assert.ok(retiredCapabilities.length > 0, "a retired slug is recorded for the rename");

  for (const retired of retiredCapabilities) {
    assert.ok(
      getCapability(retired.replacedBy),
      `${retired.replacedBy} is a published capability, so the redirect has somewhere to land`,
    );

    const target = capabilityHref(retired.replacedBy);
    for (const source of [
      capabilityHref(retired.slug),
      capabilityHref(retired.slug).replace(/\/$/, ""),
    ]) {
      assert.ok(
        hasRule(source, target, "301"),
        `public/_redirects has no 301 from ${source} to ${target}`,
      );
    }
  }
});

test("the capability statement redirect survives the rename", () => {
  assert.ok(
    hasRule(
      "/downloads/BMC-Capability-Statement-2026.pdf",
      "https://downloads.sentdata.pro/BMC-Combined-Capability-Statement-2026.pdf",
      "301",
    ),
    "public/_redirects keeps the capability statement 301 to the downloads host",
  );
});
