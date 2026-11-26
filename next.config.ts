import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";
import { resolveIndexingFromEnv } from "./src/lib/indexing-policy.ts";

const projectRoot = dirname(fileURLToPath(import.meta.url));

// Fail at config load, before any output is written, if a release build would
// ship without a site URL or with indexing switched off.
resolveIndexingFromEnv();

const nextConfig: NextConfig = {
  output: "export",
  outputFileTracingRoot: join(projectRoot),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
