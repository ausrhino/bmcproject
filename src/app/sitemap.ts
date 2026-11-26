import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { MetadataRoute } from "next";
import { capabilityHref, publishedCapabilities } from "@/data/capabilities";
import { collectRoutes, expandDynamicRoutes, type RouteExpanders } from "@/lib/routes";
import { absoluteSiteUrl, allowIndexing } from "@/lib/site-config";

export const dynamic = "force-static";

// Concrete URLs for each dynamic page, from the same data that drives its
// generateStaticParams. A dynamic page missing here fails the build.
const expanders: RouteExpanders = {
  "/capabilities/[slug]/": () =>
    publishedCapabilities.map((capability) => capabilityHref(capability.slug)),
};

// Every page under src/app reaches the sitemap without a hand-kept list.
function sitemapRoutes() {
  const appDir = join(process.cwd(), "src", "app");
  const pageFiles = readdirSync(appDir, { recursive: true, encoding: "utf8" });
  const { staticRoutes, dynamicRoutes } = collectRoutes(pageFiles);
  return [...staticRoutes, ...expandDynamicRoutes(dynamicRoutes, expanders)];
}

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];

  const lastModified = new Date();

  return sitemapRoutes().map((route) => ({
    url: absoluteSiteUrl(route) ?? route,
    lastModified,
  }));
}
