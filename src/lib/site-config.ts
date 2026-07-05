const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "");
const configuredSiteGatePassword = process.env.NEXT_PUBLIC_SITE_GATE_PASSWORD?.trim() ?? "";

export const mainContentId = "main-content";

export const siteUrl = configuredSiteUrl ? new URL(configuredSiteUrl) : null;

export const allowIndexing =
  process.env.NEXT_PUBLIC_ALLOW_INDEXING === "true" && siteUrl !== null;

export const siteGateEnabled = process.env.NEXT_PUBLIC_SITE_GATE_ENABLED === "true";

export const siteGatePassword = configuredSiteGatePassword;

export function absoluteSiteUrl(path = "/") {
  if (!siteUrl) return null;
  return new URL(path, siteUrl).toString();
}

