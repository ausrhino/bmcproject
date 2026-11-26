import { resolveIndexingFromEnv } from "./indexing-policy.ts";

export const mainContentId = "main-content";

// Read at build time: the static export bakes these in, so only the env of
// the machine running `next build` counts (see README "Indexing").
const policy = resolveIndexingFromEnv();

export const siteUrl = policy.siteUrl;

export const allowIndexing = policy.allowIndexing;

export function absoluteSiteUrl(path = "/") {
  if (!siteUrl) return null;
  return new URL(path, siteUrl).toString();
}
