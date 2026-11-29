import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatBuildStamp,
  resolveBuildInfo,
  resolveBuildInfoFromEnv,
} from "./build-info.ts";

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
