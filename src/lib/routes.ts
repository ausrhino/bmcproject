export type CollectedRoutes = {
  /** Concrete trailing-slash URLs, sorted. */
  staticRoutes: string[];
  /** Route patterns with `[x]` segments, e.g. `/capabilities/[slug]/`, sorted. */
  dynamicRoutes: string[];
};

/**
 * Turn `page.tsx` paths relative to `src/app/` into the trailing-slash routes
 * the static export serves.
 *
 * Route groups `(x)` add no URL segment and private folders `_x` are not
 * routes. Pages with dynamic segments `[x]` are reported as patterns in
 * `dynamicRoutes`: their concrete URLs come from the data behind
 * `generateStaticParams`, so the caller expands them.
 */
export function collectRoutes(pageFiles: string[]): CollectedRoutes {
  const staticRoutes = new Set<string>();
  const dynamicRoutes = new Set<string>();
  for (const file of pageFiles) {
    const segments = file.split(/[\\/]/);
    if (segments.pop() !== "page.tsx") continue;
    if (segments.some((s) => s.startsWith("_"))) continue;
    const urlSegments = segments.filter((s) => !(s.startsWith("(") && s.endsWith(")")));
    const route = urlSegments.length ? `/${urlSegments.join("/")}/` : "/";
    (urlSegments.some((s) => s.startsWith("[")) ? dynamicRoutes : staticRoutes).add(route);
  }
  return { staticRoutes: [...staticRoutes].sort(), dynamicRoutes: [...dynamicRoutes].sort() };
}

export type RouteExpanders = Record<string, () => string[]>;

/**
 * Expand each dynamic route pattern to its concrete URLs. A pattern with no
 * expander throws, so a new dynamic page fails the build instead of silently
 * going missing from the sitemap.
 */
export function expandDynamicRoutes(dynamicRoutes: string[], expanders: RouteExpanders): string[] {
  const unknown = dynamicRoutes.filter((route) => !Object.hasOwn(expanders, route));
  if (unknown.length) {
    throw new Error(
      `No sitemap expander for dynamic route(s) ${unknown.join(", ")}. ` +
        "Add one to the expanders map in src/app/sitemap.ts.",
    );
  }
  return dynamicRoutes.flatMap((route) => expanders[route]());
}
