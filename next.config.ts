import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const projectRoot = dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  output: "export",
  outputFileTracingRoot: join(projectRoot),
  images: {
    unoptimized: true,
  },
  trailingSlash: true,
};

export default nextConfig;
