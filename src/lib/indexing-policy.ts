export type IndexingEnv = {
  siteUrl?: string;
  allowIndexing?: string;
  release?: string;
};

export type IndexingPolicy = {
  siteUrl: URL | null;
  allowIndexing: boolean;
};

export function resolveIndexing(env: IndexingEnv): IndexingPolicy {
  const configured = env.siteUrl?.trim().replace(/\/+$/, "");
  const siteUrl = configured ? new URL(configured) : null;
  const flag = env.allowIndexing?.trim();
  if (flag && flag !== "true" && flag !== "false") {
    throw new Error(
      `NEXT_PUBLIC_ALLOW_INDEXING must be "true", "false" or unset; got "${flag}".`,
    );
  }
  if (env.release?.trim() === "true") {
    if (!siteUrl) {
      throw new Error(
        "Release build refused: NEXT_PUBLIC_SITE_URL is not set. Set it to the launch domain so the sitemap, robots and canonical URLs point at the live site.",
      );
    }
    if (flag === "false") {
      throw new Error(
        "Release build refused: NEXT_PUBLIC_ALLOW_INDEXING=false would publish a noindex site. Unset it (or set it to true) for a release.",
      );
    }
  }
  return { siteUrl, allowIndexing: siteUrl !== null && flag !== "false" };
}

export type IndexingEnvVars = {
  NEXT_PUBLIC_SITE_URL?: string;
  NEXT_PUBLIC_ALLOW_INDEXING?: string;
  BMC_RELEASE?: string;
};

/**
 * The one place the build variables map onto the policy. The default reads
 * each variable literally (`process.env.NEXT_PUBLIC_…`) because Next inlines
 * NEXT_PUBLIC_* into client bundles only for literal accesses; reading them
 * off a `process.env` passed in would come back empty in the browser.
 */
export function resolveIndexingFromEnv(
  env: IndexingEnvVars = {
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_ALLOW_INDEXING: process.env.NEXT_PUBLIC_ALLOW_INDEXING,
    BMC_RELEASE: process.env.BMC_RELEASE,
  },
): IndexingPolicy {
  return resolveIndexing({
    siteUrl: env.NEXT_PUBLIC_SITE_URL,
    allowIndexing: env.NEXT_PUBLIC_ALLOW_INDEXING,
    release: env.BMC_RELEASE,
  });
}
