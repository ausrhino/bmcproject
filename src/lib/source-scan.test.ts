import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { offenders, exportedRecord, readSource, scan } from "./source-scan.ts";

/**
 * The one scanner the design guards share. These cases pin the two things a
 * guard depends on: the walk reaches exactly the files its glob names, and the
 * offender list blames the line and file a reader can find.
 */
function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), "source-scan-"));
  for (const [path, contents] of Object.entries(files)) {
    const target = join(root, path);
    mkdirSync(join(target, ".."), { recursive: true });
    writeFileSync(target, contents);
  }
  return root;
}

test("the scan walks the whole tree and names each file from the root", () => {
  const root = fixture({
    "top.ts": "one",
    "nested/deep/file.ts": "two\nthree",
    "nested/notes.txt": "four",
  });
  try {
    const lines = scan({ root, include: "**/*.ts" });
    assert.deepEqual(
      lines.map(({ file, line, text }) => [file, line, text]),
      [
        ["nested/deep/file.ts", 1, "two"],
        ["nested/deep/file.ts", 2, "three"],
        ["top.ts", 1, "one"],
      ],
      "files are ordered by path and lines by number",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a nested directory, a bare basename and a no-match glob each reach the expected depth", () => {
  const root = fixture({
    "app/page.tsx": "",
    "app/about/page.tsx": "",
    "app/about/layout.tsx": "",
    "lib/motion.ts": "",
  });
  try {
    assert.deepEqual(
      scan({ root, include: "app/**/page.tsx" }).map((line) => line.file),
      ["app/about/page.tsx", "app/page.tsx"],
      "app/**/page.tsx keeps the route pages at either depth",
    );
    assert.deepEqual(
      scan({ root, include: "page.tsx" }).map((line) => line.file),
      ["app/about/page.tsx", "app/page.tsx"],
      "a bare name reaches any depth",
    );
    assert.deepEqual(
      scan({ root, include: "nomatch.ts" }),
      [],
      "a glob that matches nothing returns no lines",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an exclude drops a matched file, whatever its depth", () => {
  const root = fixture({
    "lib/motion.ts": "",
    "lib/motion.test.ts": "",
    "lib/deep/thing.test.ts": "",
  });
  try {
    assert.deepEqual(
      scan({ root, include: "**/*.ts", exclude: ["**/*.test.ts"] }).map((line) => line.file),
      ["lib/motion.ts"],
    );
    assert.deepEqual(
      scan({ root, include: "**/*.ts", exclude: ["lib/motion.ts"] }).map((line) => line.file),
      ["lib/deep/thing.test.ts", "lib/motion.test.ts"],
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a brace group expands into several globs", () => {
  const root = fixture({ "a.ts": "", "b.tsx": "", "c.css": "", "deep/d.ts": "" });
  try {
    assert.deepEqual(
      scan({ root, include: "**/*.{ts,tsx}" }).map((line) => line.file),
      ["a.ts", "b.tsx", "deep/d.ts"],
      "the extension group keeps the scripts and leaves the stylesheet out",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the offenders list blames the line and the file, and honours the allowed set", () => {
  const root = fixture({
    "components/ui/link.tsx": "<a href=\"/\">",
    "app/page.tsx": "first\n  <a href=\"/about/\">",
  });
  try {
    const lines = scan({ root, include: "**/*.tsx" });
    const found = offenders(lines, /<a[\s>]/);
    assert.deepEqual(
      found.map((line) => line.where),
      ["app/page.tsx:2: <a href=\"/about/\">", "components/ui/link.tsx:1: <a href=\"/\">"],
      "the offence is reported as file:line: trimmed text",
    );
    assert.deepEqual(
      offenders(lines, /<a[\s>]/, ["components/ui/link.tsx"]).map((line) => line.file),
      ["app/page.tsx"],
      "an allowed file is excused",
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a global pattern does not leak its last index into the next line", () => {
  const root = fixture({ "a.ts": "hover:bg-x\nhover:bg-x" });
  try {
    const lines = scan({ root, include: "*.ts" });
    assert.equal(offenders(lines, /hover:bg-x/g).length, 2);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("an exported record is parsed by name, whatever its formatting", () => {
  const source = `
    // leading comment
    export const linkVariantClasses = {
      nav: "inline-flex text-lg",
      'plain': 'rounded-sm hover:opacity-80',
      template: \`base \${MOTION} tail\`,
      card:   "group block",
    } as const;
    const unrelated = { keeper: "no" };
  `;
  assert.deepEqual(exportedRecord(source, "linkVariantClasses"), {
    nav: "inline-flex text-lg",
    plain: "rounded-sm hover:opacity-80",
    template: "base ${MOTION} tail",
    card: "group block",
  });
  assert.equal(exportedRecord(source, "absent"), null);
  assert.equal(exportedRecord(null, "linkVariantClasses"), null);
});

test("a single file is read through the same root, and a missing one is null", () => {
  const root = fixture({ "lib/motion.ts": "MOTION" });
  try {
    assert.equal(readSource(root, "lib/motion.ts"), "MOTION");
    assert.equal(readSource(root, "lib/absent.ts"), null);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
