import { brandLine, companyAddressParts } from "../data/company.ts";
import { contact, inboxes } from "../data/contact.ts";

/**
 * The contact card the QR on /contact/ encodes.
 *
 * Scanning a vCard QR saves a contact rather than opening a page, which is what
 * a client standing at the end of a meeting actually wants. The payload is
 * built from the stored contact facts — never from display strings — so the
 * phone number, inbox and address here cannot drift from the ones the rest of
 * the site publishes. `vcard.test.ts` reads the same values back out.
 *
 * Version 3.0 on purpose: it is the dialect iOS, Android and Outlook all accept
 * without prompting. 4.0 is cleaner but older Android cameras fall back to
 * showing the payload as text.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

/**
 * The saved name, split so a phone files it under the surname. The client asked
 * for the saved card to read "BMC Holdings", so a client scrolling their
 * contacts for BMC finds it under "H".
 */
export const CONTACT_CARD_GIVEN = "BMC";
export const CONTACT_CARD_FAMILY = "Holdings";
export const CONTACT_CARD_NAME = `${CONTACT_CARD_GIVEN} ${CONTACT_CARD_FAMILY}`;

/**
 * The inbox the card points at: new project work goes to estimating, which is
 * the intent the site's own calls to action use. The intent is named here and
 * the address comes from `inboxes`, so the card cannot pick an inbox of its
 * own. A missing intent fails the build rather than printing a card with no
 * email in it.
 */
const startInbox = inboxes.find((inbox) => inbox.intent === "start");

if (!startInbox) {
  throw new Error("The contact card has no estimating inbox to point at");
}

export const CONTACT_CARD_INBOX = startInbox;

/**
 * The company line the saved card carries, written once in `company.ts`.
 *
 * The comma `brandLine` carries is dropped. A comma inside a vCard value has to
 * be backslash-escaped, and not every phone camera unescapes it on import — the
 * saved contact then reads "BMC\, a Monadelphous business" with the backslash
 * showing. Removing the comma avoids the escape entirely.
 */
export const CONTACT_CARD_ORG = brandLine.replace(/\s*,\s*/g, " ");

/**
 * Escape a vCard text value. Commas and semicolons separate values, and a
 * backslash starts an escape, so each is backslash-escaped; newlines become the
 * literal `\n` the format expects.
 */
function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

/** A phone number as the dialable form a saved contact should hold. */
function dialable(e164: string): string {
  return e164.startsWith("+") ? e164 : `+${e164}`;
}

/**
 * The vCard payload as one string, CRLF-terminated as the format requires.
 * `website` is passed in rather than imported so this module stays free of the
 * build-time site URL policy.
 */
export function buildVCard(website: string): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${escapeText(CONTACT_CARD_FAMILY)};${escapeText(CONTACT_CARD_GIVEN)};;;`,
    `FN:${escapeText(CONTACT_CARD_NAME)}`,
    `ORG:${escapeText(CONTACT_CARD_ORG)}`,
    `TEL;TYPE=WORK,VOICE:${dialable(contact.phone)}`,
    `EMAIL;TYPE=WORK,INTERNET:${CONTACT_CARD_INBOX.address}`,
    `URL:${website}`,
    `ADR;TYPE=WORK:;;${escapeText(companyAddressParts.streetAddress)};${escapeText(companyAddressParts.addressLocality)};${escapeText(companyAddressParts.addressRegion)};${companyAddressParts.postalCode};${companyAddressParts.addressCountry}`,
    "END:VCARD",
  ];

  return `${lines.join("\r\n")}\r\n`;
}
