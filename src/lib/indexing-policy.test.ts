import { test } from "node:test";
import assert from "node:assert/strict";
import { resolveIndexing, resolveIndexingFromEnv } from "./indexing-policy.ts";

test("a build with a site URL and no flag is indexable", () => {
  const result = resolveIndexing({ siteUrl: "https://www.bmcgroup.com.au" });
  assert.equal(result.allowIndexing, true);
  assert.equal(result.siteUrl?.toString(), "https://www.bmcgroup.com.au/");
});

test("an explicit false flag marks the build non-indexable", () => {
  const result = resolveIndexing({
    siteUrl: "https://www.bmcgroup.com.au",
    allowIndexing: "false",
  });
  assert.equal(result.allowIndexing, false);
});

test("a flag that is neither true nor false fails instead of guessing", () => {
  assert.throws(
    () =>
      resolveIndexing({
        siteUrl: "https://www.bmcgroup.com.au",
        allowIndexing: "flase",
      }),
    /NEXT_PUBLIC_ALLOW_INDEXING/,
  );
});

test("a release build without a site URL fails loudly", () => {
  assert.throws(
    () => resolveIndexing({ siteUrl: "", release: "true" }),
    /NEXT_PUBLIC_SITE_URL/,
  );
});

test("a release build with indexing switched off fails loudly", () => {
  assert.throws(
    () =>
      resolveIndexing({
        siteUrl: "https://www.bmcgroup.com.au",
        allowIndexing: "false",
        release: "true",
      }),
    /NEXT_PUBLIC_ALLOW_INDEXING/,
  );
});

test("a release build with a site URL and no flag is indexable", () => {
  const result = resolveIndexing({
    siteUrl: "https://www.bmcgroup.com.au",
    release: "true",
  });
  assert.equal(result.allowIndexing, true);
});

test("the env mapping reads the three build variables", () => {
  assert.throws(
    () =>
      resolveIndexingFromEnv({
        NEXT_PUBLIC_SITE_URL: "https://www.bmcgroup.com.au",
        NEXT_PUBLIC_ALLOW_INDEXING: "false",
        BMC_RELEASE: "true",
      }),
    /Release build refused/,
  );
  const preview = resolveIndexingFromEnv({
    NEXT_PUBLIC_SITE_URL: "https://www.bmcgroup.com.au",
    NEXT_PUBLIC_ALLOW_INDEXING: "false",
  });
  assert.equal(preview.allowIndexing, false);
  assert.equal(preview.siteUrl?.toString(), "https://www.bmcgroup.com.au/");
});

test("the env mapping with nothing set is noindex", () => {
  assert.deepEqual(resolveIndexingFromEnv({}), { siteUrl: null, allowIndexing: false });
});

test("a site URL with trailing slashes is normalised", () => {
  const result = resolveIndexing({ siteUrl: " https://dev.bmcgroup.com.au/preview// " });
  assert.equal(result.siteUrl?.toString(), "https://dev.bmcgroup.com.au/preview");
});
