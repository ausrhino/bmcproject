const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");

export const mainContentId = "main-content";

export const siteUrl = configuredSiteUrl ? new URL(configuredSiteUrl) : null;

export const allowIndexing =
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" && siteUrl !== null;

export function absoluteSiteUrl(path = "/") {
  if (!siteUrl) return null;
  return new URL(path, siteUrl).toString();
}

