import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { normalizeExportSegments } from "../../scripts/normalize-export-segments.mjs";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

test("Windows-built segment directories flatten into the dotted filenames the client requests", () => {
  const out = mkdtempSync(join(tmpdir(), "bmc-segments-"));
  try {
    mkdirSync(join(out, "capabilities", "__next.capabilities"), { recursive: true });
    writeFileSync(join(out, "capabilities", "__next.capabilities", "__PAGE__.txt"), "route");
    mkdirSync(
      join(out, "capabilities", "fabrication", "__next.capabilities", "$d$slug"),
      { recursive: true },
    );
    writeFileSync(
      join(out, "capabilities", "fabrication", "__next.capabilities", "$d$slug", "__PAGE__.txt"),
      "slug",
    );

    assert.equal(normalizeExportSegments(out), 2);

    assert.equal(
      readFileSync(join(out, "capabilities", "__next.capabilities.__PAGE__.txt"), "utf8"),
      "route",
    );
    assert.equal(
      readFileSync(
        join(out, "capabilities", "fabrication", "__next.capabilities.$d$slug.__PAGE__.txt"),
        "utf8",
      ),
      "slug",
    );
    assert.equal(existsSync(join(out, "capabilities", "__next.capabilities")), false);
    assert.equal(existsSync(join(out, "capabilities", "fabrication", "__next.capabilities")), false);
    assert.equal(normalizeExportSegments(out), 0, "a second pass is a no-op");
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("Linux-built exports are left untouched", () => {
  const out = mkdtempSync(join(tmpdir(), "bmc-segments-"));
  try {
    mkdirSync(join(out, "capabilities"), { recursive: true });
    writeFileSync(join(out, "capabilities", "__next.capabilities.__PAGE__.txt"), "ok");
    assert.equal(normalizeExportSegments(out), 0);
    assert.equal(
      readFileSync(join(out, "capabilities", "__next.capabilities.__PAGE__.txt"), "utf8"),
      "ok",
    );
  } finally {
    rmSync(out, { recursive: true, force: true });
  }
});

test("the build and deploy both normalise the export", () => {
  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  assert.match(pkg.scripts.postbuild ?? "", /normalize-export-segments/);
  assert.match(
    read("scripts/deploy.mjs"),
    /normalize-export-segments/,
    "a deploy runs it too, since deploy.mjs calls next build directly",
  );
});
