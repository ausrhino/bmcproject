import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DEFAULT_DOWNLOADS_BASE_URL,
  capabilityStatementFile,
  resolveCapabilityStatementUrl,
  resolveDownloadsBaseUrl,
} from "./downloads.ts";

test("the capability statement defaults to the R2 downloads host", () => {
  assert.equal(
    resolveCapabilityStatementUrl(),
    `${DEFAULT_DOWNLOADS_BASE_URL}/${capabilityStatementFile}`,
  );
});

test("a base URL override is trimmed to a single separator", () => {
  assert.equal(resolveDownloadsBaseUrl("https://example.com/files//"), "https://example.com/files");
  assert.equal(
    resolveCapabilityStatementUrl("https://example.com/files/"),
    `https://example.com/files/${capabilityStatementFile}`,
  );
});

test("a blank override falls back to the default host", () => {
  assert.equal(resolveDownloadsBaseUrl("   "), DEFAULT_DOWNLOADS_BASE_URL);
  assert.equal(resolveDownloadsBaseUrl(undefined), DEFAULT_DOWNLOADS_BASE_URL);
});

test("the resolved capability statement URL is absolute and https", () => {
  const url = new URL(resolveCapabilityStatementUrl());
  assert.equal(url.protocol, "https:");
  assert.equal(url.host, "downloads.sentdata.pro");
  assert.equal(url.pathname, `/${capabilityStatementFile}`);
});
