import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { collectSitemapRoutes } from "@/lib/sitemap-routes";
import { absoluteSiteUrl, allowIndexing } from "@/lib/site-config";

export const dynamic = "force-static";

// Every page under src/app reaches the sitemap without a hand-kept list; the
// route collection lives in src/lib/sitemap-routes.ts so a test can compare it
// with the router's own output.
function sitemapRoutes() {
  const appDir = join(process.cwd(), "src", "app");
  const pageFiles = readdirSync(appDir, { recursive: true, encoding: "utf8" });
  return collectSitemapRoutes(pageFiles);
}

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];

  const lastModified = new Date();

  return sitemapRoutes().map((route) => ({
    url: absoluteSiteUrl(route) ?? route,
    lastModified,
  }));
}
