import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { offenders, scan } from "./source-scan.ts";

/**
 * Guards the business and parent names across all site source, so new copy
 * cannot reintroduce the old naming: the business is always "BMC", and the
 * parent is named "Monadelphous" with its legal name the only exception.
 *
 * This has no runtime interface to hang on: a copy string can name the old
 * business in any file without a module being involved, so every script line is
 * scanned once through `source-scan.ts`.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

// Built from parts so this guard does not match its own source.
const OLD_BRAND = ["BMC", "Group"].join(" ");
const OLD_PARENT = ["Monadelphous", "Group"].join(" ");

const sourceLines = scan({ root: srcRoot, include: "**/*.ts" });

function named(pattern: RegExp): string[] {
  return offenders(sourceLines, pattern).map((line) => line.where);
}

test(`site source never names the business "${OLD_BRAND}"`, () => {
  assert.deepEqual(named(new RegExp(OLD_BRAND)), []);
});

test(`site source names the parent "${OLD_PARENT.split(" ")[0]}", keeping its legal name only`, () => {
  assert.deepEqual(named(new RegExp(`${OLD_PARENT}(?! Limited)`)), []);
});
