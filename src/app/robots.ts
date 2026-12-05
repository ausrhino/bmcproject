import type { MetadataRoute } from "next";
import {
  buildRobots,
  robotsHost,
  robotsSitemap,
  type RobotsGroup,
} from "@/lib/robots";
import { allowIndexing, siteUrl } from "@/lib/site-config";

export const dynamic = "force-static";

/**
 * The rules for this build. Next's `MetadataRoute.Robots` type carries a single
 * `userAgent`, so the named-agent groups are flattened into `rules` here: one
 * `Allow`/`Disallow` line common to every agent, a `User-agent: *` wildcard, and
 * a group for each AI crawler. `sitemap` and `host` are advertised by an
 * indexable build only.
 */
function toRules(groups: RobotsGroup[]): MetadataRoute.Robots["rules"] {
  const [wildcard, ...named] = groups;
  const directive: { allow?: string; disallow?: string } = wildcard.allow
    ? { allow: wildcard.allow }
    : { disallow: wildcard.disallow ?? "/" };

  return [
    { userAgent: String(wildcard.userAgent), ...directive },
    ...named.map((group) => ({ userAgent: String(group.userAgent), ...directive })),
  ];
}

export default function robots(): MetadataRoute.Robots {
  const groups = buildRobots({ allowIndexing, siteUrl });

  if (!allowIndexing) {
    return { rules: toRules(groups) };
  }

  return {
    rules: toRules(groups),
    sitemap: robotsSitemap(siteUrl),
    host: robotsHost(siteUrl),
  };
}
