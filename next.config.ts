import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import { resolveIndexingFromEnv } from "./src/lib/indexing-policy.ts";

const projectRoot = dirname(fileURLToPath(import.meta.url));

// Fail at config load, before any output is written, if a release build would
// ship without a site URL or with indexing switched off.
resolveIndexingFromEnv();

/**
 * Read one git value, or an empty string when git is unavailable (a tarball
 * checkout, a CI image without git). The build stamp degrades to the version
 * alone rather than printing "unknown" on a client-facing page.
 */
function gitValue(args: string[]): string {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    shell: false,
    cwd: projectRoot,
  });
  if (result.error || result.status !== 0) return "";
  return (result.stdout ?? "").trim();
}

const packageVersion: string =
  JSON.parse(readFileSync(join(projectRoot, "package.json"), "utf8")).version ??
  "0.0.0";

// The commit and dirty flag describe the tree that is being built, so the
// privacy page can name the exact revision a deployment came from.
const buildCommit = gitValue(["rev-parse", "--short", "HEAD"]);
const buildDirty = buildCommit && gitValue(["status", "--porcelain"]) ? "true" : "false";

const nextConfig: NextConfig = {
  output: "export",
  outputFileTracingRoot: join(projectRoot),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
  // Inlined into the static export at build time. Read them literally in the
  // app (`process.env.NEXT_PUBLIC_BUILD_COMMIT`), never off a destructured
  // object, or Next cannot substitute the value.
  env: {
    NEXT_PUBLIC_BUILD_VERSION: packageVersion,
    NEXT_PUBLIC_BUILD_COMMIT: buildCommit,
    NEXT_PUBLIC_BUILD_DIRTY: buildDirty,
  },
};

export default nextConfig;
