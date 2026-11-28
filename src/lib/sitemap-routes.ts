import { capabilityHref, publishedCapabilities } from "../data/capabilities.ts";
import { collectRoutes, expandDynamicRoutes, type RouteExpanders } from "./routes.ts";

/**
 * Concrete URLs for each dynamic page, from the same data that drives its
 * `generateStaticParams`. A dynamic page missing here fails the build.
 */
const sitemapExpanders: RouteExpanders = {
  "/capabilities/[slug]/": () =>
    publishedCapabilities.map((capability) => capabilityHref(capability.slug)),
};

/**
 * The routes a sitemap should advertise: every static page the router serves,
 * plus each dynamic page expanded through the data behind it. Kept free of
 * `@/` aliases so the test suite can compare it with the router directly.
 */
export function collectSitemapRoutes(pageFiles: string[]): string[] {
  const { staticRoutes, dynamicRoutes } = collectRoutes(pageFiles);
  return [...staticRoutes, ...expandDynamicRoutes(dynamicRoutes, sitemapExpanders)];
}
