import { certifications, workshops } from "../data/claims.ts";
import { companyAddressParts } from "../data/company.ts";
import { contact, inboxes } from "../data/contact.ts";

/**
 * The sitewide JSON-LD, kept free of `@/` aliases so the test suite can read it
 * directly. Every fact comes from the data model: the legal name, phone, inboxes
 * and ABN from `src/data/contact.ts` and `src/data/company.ts`, certifications
 * from `src/data/claims.ts`, the sectors served from `src/data/markets.ts`, the
 * brand name and description from `src/data/site.ts` (passed in), and the origin
 * from the build's site URL. Nothing here names a host, a phone number or a
 * company twice.
 *
 * It is emitted as one `@graph` so the three entities reference each other by
 * `@id` instead of restating the same details three times. Google reads the
 * graph as a page-level description of the business; agents read it as a
 * compact, machine-checkable statement of who BMC is, what it does and where.
 */

/**
 * What the layout knows about the site. The name and description come from
 * `src/data/site.ts`; the sector list, the capability names and the parent
 * business URL come from the modules that already own them, so the graph never
 * restates a market or a capability name.
 */
export type SiteFacts = {
  name: string;
  description: string;
  /** The sectors served, in the markets band's order. */
  markets: readonly string[];
  /** The published capabilities, in client order. */
  capabilities: ReadonlyArray<{ name: string }>;
  /** The parent business's own site, for `sameAs`. */
  monadelphousUrl: string;
};

export type SiteSchemaContext = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  site: SiteFacts;
};

export type JsonLdEntity = {
  "@id": string;
  "@type": string | string[];
  [field: string]: unknown;
};

export type JsonLdBlock = {
  "@context": string;
  "@graph": JsonLdEntity[];
};

/** The graph's stable ids, so each entity refers to the others without copying. */
export function organisationId(siteUrl: URL): string {
  return new URL("/#organization", siteUrl).toString();
}

export function websiteId(siteUrl: URL): string {
  return new URL("/#website", siteUrl).toString();
}

function absolute(siteUrl: URL, path: string): string {
  return new URL(path, siteUrl).toString();
}

/**
 * The ABN, as a `PropertyValue` identifier. Schema.org has no dedicated type for
 * an Australian Business Number, and an untyped string in `identifier` would be
 * ambiguous to a consumer, so the name is carried alongside the value.
 */
function abnIdentifier() {
  return {
    "@type": "PropertyValue",
    propertyID: "ABN",
    name: "Australian Business Number",
    value: contact.abn,
  };
}

/**
 * The sitewide graph. Absent on a noindex build — a pre-release or preview
 * export should not describe an entity that is not yet public.
 */
export function buildSiteSchemas({
  allowIndexing,
  siteUrl,
  site,
}: SiteSchemaContext): JsonLdBlock[] {
  if (!allowIndexing || !siteUrl) return [];

  const orgId = organisationId(siteUrl);
  const siteId = websiteId(siteUrl);

  const organization: JsonLdEntity = {
    "@id": orgId,
    "@type": "Organization",
    name: site.name,
    legalName: contact.legalEntity,
    description: site.description,
    url: absolute(siteUrl, "/"),
    logo: absolute(siteUrl, "/icon.png"),
    image: absolute(siteUrl, "/icon.png"),
    telephone: contact.phone,
    address: {
      "@type": "PostalAddress",
      ...companyAddressParts,
    },
    identifier: [abnIdentifier()],
    // One ContactPoint per inbox the site publishes, labelled by the intent
    // that writes to it rather than by a name this module invents.
    contactPoint: inboxes.map((inbox) => ({
      "@type": "ContactPoint",
      name: inbox.intent === "start" ? "Estimating" : "Service centre",
      email: inbox.address,
      telephone: contact.phone,
      areaServed: "AU",
      availableLanguage: "en-AU",
    })),
    sameAs: [contact.linkedin, site.monadelphousUrl],
  };

  const website: JsonLdEntity = {
    "@id": siteId,
    "@type": "WebSite",
    name: site.name,
    description: site.description,
    url: absolute(siteUrl, "/"),
    publisher: { "@id": orgId },
    inLanguage: "en-AU",
  };

  /*
   * The business itself, as a local service provider: the address, the trades
   * and the sectors BMC actually serves. `ProfessionalService` is the closest
   * schema.org type for contract maintenance and construction work, and it
   * carries the `LocalBusiness` properties Google documents (address, phone,
   * area served) without claiming retail hours or prices the site does not
   * publish.
   */
  const service: JsonLdEntity = {
    "@id": new URL("/#business", siteUrl).toString(),
    "@type": "ProfessionalService",
    name: site.name,
    description: site.description,
    url: absolute(siteUrl, "/"),
    parentOrganization: { "@id": orgId },
    address: {
      "@type": "PostalAddress",
      ...companyAddressParts,
    },
    telephone: contact.phone,
    areaServed: site.markets.map((market) => ({
      "@type": "AdministrativeArea",
      name: market,
    })),
    knowsAbout: site.capabilities.map((capability) => capability.name),
    hasCredential: certifications.map((certification) => ({
      "@type": "EducationalOccupationalCredential",
      credentialCategory: "certification",
      name: certification.standard,
      description: certification.scope,
    })),
    department: workshops.map((workshop) => ({
      "@type": "Place",
      name: workshop.name,
      address: {
        "@type": "PostalAddress",
        streetAddress: workshop.address,
        addressLocality: companyAddressParts.addressLocality,
        addressRegion: companyAddressParts.addressRegion,
        postalCode: companyAddressParts.postalCode,
        addressCountry: companyAddressParts.addressCountry,
      },
    })),
  };

  return [{ "@context": "https://schema.org", "@graph": [organization, website, service] }];
}

export type CapabilitySchemaInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  capability: {
    slug: string;
    name: string;
    shortName: string;
    tagline: string;
    intro: string;
    outcome: string;
    marketNames: string[];
    /** Every service line, flattened from the flat or grouped menu. */
    services: string[];
  };
  href: string;
};

/**
 * One capability page's Service, listing its service lines as an
 * `OfferCatalog`. It names the organisation by `@id` rather than repeating the
 * address, so the page carries one entity and a reference to the sitewide graph.
 */
export function buildCapabilitySchema({
  allowIndexing,
  siteUrl,
  capability,
  href,
}: CapabilitySchemaInput): JsonLdBlock[] {
  if (!allowIndexing || !siteUrl) return [];

  const pageUrl = absolute(siteUrl, href);

  const service: JsonLdEntity = {
    "@id": `${pageUrl}#service`,
    "@type": "Service",
    name: capability.name,
    alternateName: capability.shortName,
    description: capability.intro.split(/\n{2,}/)[0],
    url: pageUrl,
    provider: { "@id": organisationId(siteUrl) },
    areaServed: capability.marketNames.map((market) => ({
      "@type": "AdministrativeArea",
      name: market,
    })),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: `${capability.name} services`,
      itemListElement: capability.services.map((service, index) => ({
        "@type": "Offer",
        position: index + 1,
        itemOffered: {
          "@type": "Service",
          name: service,
        },
      })),
    },
  };

  return [{ "@context": "https://schema.org", "@graph": [service] }];
}
