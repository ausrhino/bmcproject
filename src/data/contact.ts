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

/**
 * The shape of the contact facts, so a consumer (structured data, `llms.txt`)
 * can take them as a parameter and a test can prove it reads nothing else.
 */
export type ContactFacts = {
  phone: string;
  email: { estimating: string; serviceCentre: string };
  address: string;
  linkedin: string;
  legalEntity: string;
  abn: string;
  electricalLicence: string;
  careersUrl: string;
};

export const contact: ContactFacts = {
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

/** The contact page every site-wide call to action starts from. */
export const contactHref = "/contact/";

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

/**
 * What a visitor is asking for when they act on a call to action. The intent,
 * not the call site, decides where the enquiry goes and what it says.
 *
 * - `start` - a new project or scoped work. Opens the contact page, where the
 *   estimating inbox is one of the addresses presented.
 * - `service` - work on existing plant and fleet. The service centre inbox, so
 *   fleet and maintenance traffic never reaches estimating (GLOSSARY.md).
 * - `apply` - a job application. Monadelphous Careers, because all BMC
 *   recruitment runs through it; there is no inbox to write to.
 */
export type ContactIntent = "start" | "service" | "apply";

/**
 * What a call to action renders for an intent. The `address` and `subject`
 * fields are the facts, so the suite can assert them without parsing an href;
 * `href` and `label`, as everywhere else in this file, are derived from them.
 */
export type ContactAction = ContactLink & {
  /** The default label, for a link that wants one; a call site may write its own. */
  label: string;
  /** The inbox written to, or the external address, or null for an in-site page. */
  address: string | null;
  /** The mail subject, or null when the action carries none. */
  subject: string | null;
};

export const contactIntents: ContactIntent[] = ["start", "service", "apply"];

/** The submitters of the first two service capabilities, in the client's order. */
const serviceCapabilitySlugs = ["plant-equipment-servicing", "access-solutions"];

const serviceSubject = "Plant and equipment servicing enquiry";

/**
 * The label for a service capability's call to action. Every service in the
 * statement runs over plant and equipment (`shortName`), so the label names it
 * rather than leaving the subject to carry that.
 */
export const serviceLabel = (shortName: string) => `Enquire about ${shortName} servicing`;

/**
 * The action for an intent. Every href, label, inbox and subject comes from
 * the stored contact facts, so a new call site chooses an intent and cannot
 * re-derive (or re-invent) an address of its own.
 */
export function contactAction(
  intent: ContactIntent,
  options: { subject?: string } = {},
): ContactAction {
  switch (intent) {
    case "start":
      return {
        href: contactHref,
        label: "Contact us",
        address: null,
        subject: null,
      };
    case "service": {
      const address = contact.email.serviceCentre;
      const subject = options.subject ?? serviceSubject;
      return {
        ...emailLink(address, { subject }),
        address,
        subject,
      };
    }
    case "apply":
      return {
        href: contact.careersUrl,
        label: "View current vacancies",
        address: contact.careersUrl,
        subject: null,
      };
  }
}

/**
 * The two inboxes, as a published surface may name them: the estimating inbox
 * carries new project work and the service centre carries work on existing
 * plant. This is the one module that knows which intent an inbox belongs to, so
 * a surface that has to *name* an address — the contact page, `llms.txt`, the
 * `ContactPoint` entries in structured data — reads the facts here instead of
 * reaching into `contact.email` and deciding for itself what each one is for.
 */
export type Inbox = {
  intent: ContactIntent;
  address: string;
};

export const inboxes: ReadonlyArray<Inbox> = [
  { intent: "start", address: contact.email.estimating },
  { intent: "service", address: contact.email.serviceCentre },
];

/**
 * Capability pages whose services are maintenance on plant and equipment send
 * their callers to the service centre inbox; every other capability opens the
 * project conversation in estimating.
 */
export function capabilityContactIntent(slug: string): ContactIntent {
  return serviceCapabilitySlugs.includes(slug) ? "service" : "start";
}
