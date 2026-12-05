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

/** The Morwell head office and electrical workshop address. */
export const companyAddress = "6 Minchington Road, Morwell VIC 3840";

/** Monadelphous' own web estate, so no page retypes a host. */
export const monadelphousUrls = {
  home: "https://www.monadelphous.com.au/",
  corporateGovernance: "https://www.monadelphous.com.au/about-us/corporate-governance/",
  integrityHotline: "https://www.monadelphous.com.au/contact/integrity-hotline/",
  communityEngagementPolicy:
    "https://www.monadelphous.com.au/media/5698944/bms-pol-099-community-and-engagement-policy.pdf",
  careers: "https://careers.monadelphous.com.au/careers/",
} as const;
