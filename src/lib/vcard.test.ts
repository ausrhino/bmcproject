import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { companyAddressParts } from "../data/company.ts";
import { contact } from "../data/contact.ts";
import { buildVCard, CONTACT_CARD_INBOX, CONTACT_CARD_NAME } from "./vcard.ts";
import { qrCode } from "./qr.ts";

const website = "https://bmc.monadel.com.au/";
const card = buildVCard(website);
const line = (prefix: string) =>
  card.split("\r\n").find((entry) => entry.startsWith(prefix)) ?? "";

/**
 * The card the QR on /contact/ encodes is a second copy of the published
 * contact details, so these tests read the values back out of it. If the phone
 * number, inbox or address moves in `data/`, the card moves with it — and if a
 * hand-typed string ever creeps in, this fails.
 */

test("the contact card is a vCard 3.0, CRLF terminated", () => {
  assert.match(card, /^BEGIN:VCARD\r\nVERSION:3\.0\r\n/, "3.0 is the dialect every phone camera reads");
  assert.ok(card.endsWith("END:VCARD\r\n"), "the card closes and ends on a line break");
  assert.equal(card.replace(/\r\n/g, "").includes("\n"), false, "no bare line feed survives");
});

test("the card carries the same facts the site publishes", () => {
  assert.equal(line("TEL;"), `TEL;TYPE=WORK,VOICE:${contact.phone}`, "the dialable number");
  assert.equal(
    line("EMAIL;"),
    `EMAIL;TYPE=WORK,INTERNET:${CONTACT_CARD_INBOX.address}`,
    "the estimating inbox, chosen by intent",
  );
  assert.equal(line("URL:"), `URL:${website}`, "the site the card points at");
  assert.equal(line("FN:"), `FN:${CONTACT_CARD_NAME}`, "the name a phone shows");
  assert.match(line("ADR;"), new RegExp(companyAddressParts.streetAddress), "the street");
  assert.match(line("ADR;"), new RegExp(companyAddressParts.postalCode), "the postcode");
});

test("the saved card is named the way the client asked", () => {
  assert.equal(CONTACT_CARD_NAME, "BMC Holdings", "the client asked for BMC Holdings on the saved card");
  assert.equal(line("FN:"), "FN:BMC Holdings", "the name a phone shows");
  assert.equal(line("N:"), "N:Holdings;BMC;;;", "the surname half files it under H");
});

test("the saved card shows no escape sequences a phone might print", () => {
  // A comma would have to be escaped as `\,`, and not every camera unescapes on
  // import, leaving the backslash visible in the saved contact.
  assert.doesNotMatch(line("ORG:"), /\\/, "the company line carries no backslash");
  assert.doesNotMatch(line("ORG:"), /,/, "and no comma that would need one");
  assert.match(line("ORG:"), /BMC a Monadelphous business/, "the words survive intact");
});

test("the QR encodes the card, not a URL", () => {
  const code = qrCode(card);

  assert.ok(code.text.startsWith("BEGIN:VCARD"), "the payload is the contact card");
  assert.ok(code.size >= 21 && code.size <= 177, "a real QR version, not an empty matrix");
  assert.ok(code.path.length > 0, "the matrix has dark modules to draw");
  assert.match(code.path, /^M\d+ \d+h1v1h-1z/, "modules are unit squares on the grid");
});

test("the QR changes when the card changes", () => {
  const other = qrCode(buildVCard("https://example.com/"));
  assert.notEqual(other.path, qrCode(card).path, "a different payload is a different code");
});

test("the contact section draws the code on a light tile", () => {
  const source = readFileSync(
    fileURLToPath(new URL("../components/share-contact.tsx", import.meta.url)),
    "utf8",
  );

  assert.match(source, /bg-panel p-4/, "the code sits on a white tile with its own margin");
  assert.match(source, /QUIET_ZONE/, "the quiet zone is a named measurement");
  assert.match(source, /role="img"/, "the code is announced, not a decoration");
  assert.match(source, /aria-label="QR code to save these details to your contacts"/, "and it says what scanning it does");
  assert.match(source, /lg:grid-cols-\[minmax\(0,1fr\)_auto\]/, "horizontal at lg, code on the right");

  // The card outlives the build it was printed from, so it names the launch
  // host rather than whichever host rendered it.
  assert.match(source, /DEFAULT_LAUNCH_SITE_URL/, "the code names the launch host");
  assert.doesNotMatch(source, /absoluteSiteUrl/, "not the host this build was pointed at");
});
