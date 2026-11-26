import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Guards the business and parent names across all site source, so new copy
 * cannot reintroduce the old naming: the business is always "BMC", and the
 * parent is named "Monadelphous" with its legal name the only exception.
 */
const srcRoot = fileURLToPath(new URL("..", import.meta.url));

// Built from parts so this guard does not match its own source.
const OLD_BRAND = ["BMC", "Group"].join(" ");
const OLD_PARENT = ["Monadelphous", "Group"].join(" ");

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(entry.name) ? [path] : [];
  });
}

function offenders(pattern: RegExp): string[] {
  return sourceFiles(srcRoot).flatMap((file) =>
    readFileSync(file, "utf8")
      .split(/\r?\n/)
      .flatMap((line, index) =>
        pattern.test(line)
          ? [`${relative(srcRoot, file)}:${index + 1}: ${line.trim()}`]
          : [],
      ),
  );
}

test(`site source never names the business "${OLD_BRAND}"`, () => {
  assert.deepEqual(offenders(new RegExp(OLD_BRAND)), []);
});

test(`site source names the parent "${OLD_PARENT.split(" ")[0]}", keeping its legal name only`, () => {
  assert.deepEqual(offenders(new RegExp(`${OLD_PARENT}(?! Limited)`)), []);
});
