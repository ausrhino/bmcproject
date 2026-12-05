import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  capabilityStatementFile,
  downloadsDirectory,
  resolveCapabilityStatementUrl,
} from "./downloads.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));

/** Cloudflare Pages rejects a single asset over 25 MiB (26,214,400 bytes). */
const PAGES_MAX_FILE_BYTES = 25 * 1024 * 1024;

test("the capability statement is served from the site, not another host", () => {
  assert.equal(
    resolveCapabilityStatementUrl(),
    `/downloads/${capabilityStatementFile}`,
  );
});

test("the capability statement file ships in the export", () => {
  const path = join(projectRoot, downloadsDirectory, capabilityStatementFile);

  assert.ok(existsSync(path), `${downloadsDirectory}/${capabilityStatementFile} is committed`);
  assert.ok(
    statSync(path).size <= PAGES_MAX_FILE_BYTES,
    `${capabilityStatementFile} must stay under Pages' 25 MiB per-file limit`,
  );
});
