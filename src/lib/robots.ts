/**
 * The rules behind `src/app/robots.ts`, kept in a plain module so the test
 * suite can read the output without Next's build. `Host` is a bare hostname by
 * definition — passing `URL.toString()` there emits a scheme and trailing slash
 * that crawlers are entitled to ignore.
 */

export type RobotsInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
};

export type RobotsRule = {
  userAgent: string;
  allow?: string;
  disallow?: string;
};

export type RobotsOutput = {
  rules: RobotsRule;
  sitemap?: string;
  host?: string;
};

export function buildRobots({ allowIndexing, siteUrl }: RobotsInput): RobotsOutput {
  if (!allowIndexing) {
    return {
      rules: {
        userAgent: "*",
        disallow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: siteUrl ? new URL("/sitemap.xml", siteUrl).toString() : undefined,
    host: siteUrl?.host,
  };
}
