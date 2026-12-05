/**
 * The company facts written once: the brand line, the Morwell address and the
 * Monadelphous web estate. Every other module and page derives from here, so a
 * change lands in one place and a guard test can prove no copy retypes them.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

/** The parent business, as the site names it. */
export const parentName = "Monadelphous";

/** The short brand name, for title suffixes and body copy. */
export const brandName = "BMC";

/** The full brand line, for default titles, alt text and the footer. */
export const brandLine = "BMC, a Monadelphous business";

/**
 * The Morwell head office and electrical workshop address, in parts.
 * Structured data needs the street, locality, region and postcode separately
 * (schema.org `PostalAddress`), while every page shows the one display line
 * below. The parts are the fact; the line is derived from them.
 */
export const companyAddressParts = {
  streetAddress: "6 Minchington Road",
  addressLocality: "Morwell",
  addressRegion: "VIC",
  postalCode: "3840",
  addressCountry: "AU",
} as const;

/** The Morwell head office and electrical workshop address. */
export const companyAddress = `${companyAddressParts.streetAddress}, ${companyAddressParts.addressLocality} ${companyAddressParts.addressRegion} ${companyAddressParts.postalCode}`;

/** Monadelphous' own web estate, so no page retypes a host. */
export const monadelphousUrls = {
  home: "https://www.monadelphous.com.au/",
  corporateGovernance: "https://www.monadelphous.com.au/about-us/corporate-governance/",
  integrityHotline: "https://www.monadelphous.com.au/contact/integrity-hotline/",
  communityEngagementPolicy:
    "https://www.monadelphous.com.au/media/5698944/bms-pol-099-community-and-engagement-policy.pdf",
  careers: "https://careers.monadelphous.com.au/careers/",
} as const;
