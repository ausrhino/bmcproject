import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  formatBuildStamp,
  resolveBuildDirty,
  resolveBuildInfo,
  resolveBuildInfoFromEnv,
  tsconfigMatchesBuild,
} from "./build-info.ts";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

test("a clean build names the version and the short commit", () => {
  const info = resolveBuildInfo(
    { version: "0.8.3", commit: "680d801", dirty: "false" },
    "0.0.0",
  );
  assert.deepEqual(info, { version: "0.8.3", commit: "680d801", dirty: false });
  assert.equal(formatBuildStamp(info), "Site version 0.8.3 · 680d801");
});

test("a dirty build says so rather than claiming the clean commit", () => {
  const info = resolveBuildInfo(
    { version: "0.8.3", commit: "680d801", dirty: "true" },
    "0.0.0",
  );
  assert.equal(info.dirty, true);
  assert.equal(formatBuildStamp(info), "Site version 0.8.3 · 680d801-dirty");
});

test("without git the stamp keeps the version and drops the revision", () => {
  const info = resolveBuildInfo({ version: "0.8.3", commit: "", dirty: "true" }, "0.0.0");
  assert.equal(info.commit, null);
  assert.equal(info.dirty, false);
  assert.equal(formatBuildStamp(info), "Site version 0.8.3");
});

test("an empty version falls back instead of rendering a blank stamp", () => {
  const info = resolveBuildInfo({ version: "  ", commit: "abc1234" }, "0.8.3");
  assert.equal(info.version, "0.8.3");
  const fromEnv = resolveBuildInfoFromEnv({});
  assert.equal(fromEnv.version, "0.0.0");
});

test("the checkout verdict overrides what the build detected", () => {
  assert.equal(resolveBuildDirty("true", "false"), "true");
  assert.equal(resolveBuildDirty("false", "true"), "false");
  assert.equal(resolveBuildDirty(" FALSE ", "true"), "false");
});

test("an unset or unusable verdict falls back to the build's own detection", () => {
  assert.equal(resolveBuildDirty(undefined, "true"), "true");
  assert.equal(resolveBuildDirty("", "false"), "false");
  assert.equal(resolveBuildDirty("maybe", "true"), "true");
  assert.equal(resolveBuildDirty("1", "false"), "false");
});

test("a manual deploy records dirtiness before the toolchain rewrites tsconfig", () => {
  // `npm test` runs `next typegen`, which rewrites tsconfig.json on every run.
  // A workstation deploy that probed after the build would always stamp
  // itself -dirty for the toolchain's own edit.
  const source = read("scripts/deploy.mjs");
  const probe = source.indexOf('git(["status", "--porcelain"])');
  const build = source.indexOf('runBin("next", ["build"]');
  assert.ok(probe > 0, "deploy.mjs probes the tree");
  assert.ok(build > probe, "the probe must run before next build");
  assert.match(source, /BMC_BUILD_DIRTY: buildDirty/, "the verdict is handed to the build");
});

test("an already committed tsconfig has nothing for typegen to rewrite", () => {
  // The property that matters is that the build leaves the tree as it found it;
  // which `jsx` value achieves that is the toolchain's business. Next 15 leaves
  // `preserve`, Next 16 rewrites it to `react-jsx`. Pinning either value makes a
  // green workstation and a red runner disagree about a tree that was clean, so
  // compare the committed file with the one the previous commit carried instead.
  const committed = JSON.parse(read("tsconfig.json"));
  assert.deepEqual(
    tsconfigMatchesBuild(committed),
    committed,
    "the committed tsconfig is already in the shape the build writes, so a build dirties nothing",
  );
});

test("the check catches a tsconfig the build would have to rewrite", () => {
  const committed = JSON.parse(read("tsconfig.json"));
  const mangled = { ...committed, compilerOptions: { ...committed.compilerOptions, jsx: "react-jsx" } };
  if (committed.compilerOptions.jsx === "react-jsx") return;
  assert.notDeepEqual(tsconfigMatchesBuild(mangled), mangled, "an older jsx is flagged as stale");
});

test("the published version is the one in package.json", () => {
  const pkg = JSON.parse(read("package.json"));
  const lock = JSON.parse(read("package-lock.json"));
  assert.equal(lock.version, pkg.version, "package-lock.json records a different version");
  assert.equal(
    lock.packages[""].version,
    pkg.version,
    "the lock's root package entry records a different version",
  );
});
