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

/**
 * The sitemap lists every public route. It carries no `lastModified`: the only
 * date a static export could stamp is the build's clock, which would tell a
 * crawler that all nineteen pages changed on every deploy. A real content date
 * would need a per-page value the data model does not hold, and Google treats
 * `lastmod` as a hint at best, so an honest absence beats a misleading value.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];

  return sitemapRoutes().map((route) => ({
    url: absoluteSiteUrl(route) ?? route,
  }));
}
