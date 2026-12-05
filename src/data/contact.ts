import { companyAddress, monadelphousUrls } from "./company.ts";

/**
 * Single source for BMC's contact and compliance details. Items marked
 * [REVIEW] are placeholders pending client approval — see
 * .docs/CONTENT-REVIEW.md before publishing.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can
 * load it directly. Links and display strings are always derived from the
 * stored values here, never from other display strings. The address and the
 * Monadelphous targets come from `company.ts`, where they are written once.
 */

export const contact = {
  phone: "+61351356211", // [REVIEW] placeholder — E.164 is the only stored form
  email: {
    estimating: "bmcestimators@monadel.com.au", // [REVIEW] placeholder
    serviceCentre: "bmcservicecentre@monadel.com.au", // [REVIEW] placeholder
  },
  address: companyAddress,
  linkedin: "https://www.linkedin.com/company/bmcgroupmorwell/",
  /** Registered legal entity, for compliance lines and structured data. */
  legalEntity: "BMC Holdings (Vic) Pty Ltd",
  abn: "43 115 599 178", // [REVIEW] placeholder
  electricalLicence: "REC No. 21220", // [REVIEW] placeholder
  /**
   * BMC recruitment is managed through Monadelphous Careers; every application
   * call to action on /careers/ points here.
   */
  careersUrl: monadelphousUrls.careers,
};

/** `tel:` href for an E.164 number. */
export function telHref(e164: string): string {
  return `tel:${e164}`;
}

/** Domestic display form of an Australian E.164 landline: `(0X) XXXX XXXX`. */
export function formatAuPhone(e164: string): string {
  const match = /^\+61([2378])(\d{8})$/.exec(e164);
  if (!match) throw new Error(`Not an Australian E.164 landline: ${e164}`);
  const [, area, rest] = match;
  return `(0${area}) ${rest.slice(0, 4)} ${rest.slice(4)}`;
}

/** Labelled ABN, e.g. `ABN 43 115 599 178`. */
export function formatAbn(abn: string): string {
  return `ABN ${abn}`;
}

/** `mailto:` href with an optional, percent-encoded subject. */
export function mailtoHref(address: string, options: { subject?: string } = {}): string {
  const href = `mailto:${address}`;
  return options.subject ? `${href}?subject=${encodeURIComponent(options.subject)}` : href;
}

/** An anchor's `href` and visible text, derived together so they cannot drift. */
export type ContactLink = { href: string; label: string };

/** The main phone number as a dialable link. */
export const phoneLink: ContactLink = {
  href: telHref(contact.phone),
  label: formatAuPhone(contact.phone),
};

/** An inbox as a `mailto:` link labelled with the bare address. */
export function emailLink(address: string, options: { subject?: string } = {}): ContactLink {
  return { href: mailtoHref(address, options), label: address };
}
