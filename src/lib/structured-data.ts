import { contact } from "../data/contact.ts";

/**
 * The sitewide JSON-LD blocks, kept free of `@/` aliases so the test suite can
 * read them directly. Every fact comes from the data model: the legal name and
 * LinkedIn profile from `src/data/contact.ts`, the brand name and description
 * from `src/data/site.ts` (passed in), and the origin from the build's site
 * URL. Nothing here names a host or a company twice.
 */

export type SiteFacts = {
  name: string;
  description: string;
};

export type SiteSchemaContext = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  site: SiteFacts;
};

export type JsonLdBlock = {
  "@context": string;
  "@type": string;
  [field: string]: unknown;
};

export function buildSiteSchemas({
  allowIndexing,
  siteUrl,
  site,
}: SiteSchemaContext): JsonLdBlock[] {
  if (!allowIndexing || !siteUrl) return [];

  const organization: JsonLdBlock = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: site.name,
    legalName: contact.legalEntity,
    description: site.description,
    url: siteUrl.toString(),
    logo: new URL("/icon.png", siteUrl).toString(),
    sameAs: [contact.linkedin],
  };

  const website: JsonLdBlock = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: site.name,
    description: site.description,
    url: siteUrl.toString(),
  };

  return [organization, website];
}
