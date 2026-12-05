import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { scan } from "../lib/source-scan.ts";
import {
  capabilityContactIntent,
  contact,
  contactAction,
  contactHref,
  contactIntents,
  emailLink,
  formatAbn,
  formatAuPhone,
  mailtoHref,
  phoneLink,
  telHref,
} from "./contact.ts";

test("the stored phone is E.164 and dials as a valid tel: href", () => {
  assert.match(contact.phone, /^\+[1-9]\d{7,14}$/);
  assert.equal(telHref(contact.phone), "tel:+61351356211");
});

test("landlines display in the domestic form with the area code bracketed", () => {
  assert.equal(formatAuPhone("+61351356211"), "(03) 5135 6211");
  assert.equal(formatAuPhone("+61298765432"), "(02) 9876 5432");
});

test("a number that is not an Australian E.164 landline is rejected rather than mangled", () => {
  assert.throws(() => formatAuPhone("+61 03 5135 6211"));
  assert.throws(() => formatAuPhone("0351356211"));
  assert.throws(() => formatAuPhone("+610351356211"));
  assert.throws(() => formatAuPhone("+61412345678"), "mobiles are not formatted");
});

test("a mailto with no subject is just the address", () => {
  assert.equal(mailtoHref("a@example.com"), "mailto:a@example.com");
});

test("mailto subjects are percent-encoded so spaces, & and ? survive", () => {
  assert.equal(
    mailtoHref("a@example.com", { subject: "Careers at BMC" }),
    "mailto:a@example.com?subject=Careers%20at%20BMC",
  );
  assert.equal(
    mailtoHref("a@example.com", { subject: "Q&A? yes" }),
    "mailto:a@example.com?subject=Q%26A%3F%20yes",
  );
});

test("the ABN is labelled once, from the bare stored number", () => {
  assert.equal(formatAbn(contact.abn), "ABN 43 115 599 178");
});

test("estimating and service centre are separate, valid inboxes", () => {
  const { estimating, serviceCentre } = contact.email;
  assert.notEqual(estimating, serviceCentre);
  for (const address of [estimating, serviceCentre]) {
    assert.match(address, /^[^\s@]+@[^\s@]+\.[^\s@]+$/);
  }
});

test("the phone link dials the stored number and shows the domestic form", () => {
  assert.deepEqual(phoneLink, { href: "tel:+61351356211", label: "(03) 5135 6211" });
});

test("an email link shows the bare address and carries any subject in the href", () => {
  assert.deepEqual(emailLink("a@example.com"), {
    href: "mailto:a@example.com",
    label: "a@example.com",
  });
  assert.deepEqual(emailLink("a@example.com", { subject: "Careers at BMC" }), {
    href: "mailto:a@example.com?subject=Careers%20at%20BMC",
    label: "a@example.com",
  });
});

test("a project enquiry opens the contact page", () => {
  const action = contactAction("start");

  assert.equal(contactHref, "/contact/");
  assert.equal(action.href, contactHref);
  assert.equal(action.address, null);
  assert.equal(action.subject, null);
});

test("the service intent never reaches the estimating inbox", () => {
  const action = contactAction("service");

  assert.equal(action.address, contact.email.serviceCentre);
  assert.notEqual(action.address, contact.email.estimating);
  assert.ok(
    action.href.startsWith(`mailto:${contact.email.serviceCentre}?subject=`),
    "fleet and maintenance traffic is addressed to the service centre",
  );
  assert.ok(
    !action.href.includes(contact.email.estimating),
    "the service centre href never carries the estimating address",
  );
  assert.equal(action.subject, "Plant and equipment servicing enquiry");
  assert.equal(action.label, contact.email.serviceCentre);
});

test("the service intent keeps a caller's own subject and encodes it once", () => {
  const action = contactAction("service", { subject: "Q&A?" });

  assert.equal(action.subject, "Q&A?");
  assert.equal(action.href, mailtoHref(contact.email.serviceCentre, { subject: "Q&A?" }));
  assert.equal(
    new URL(action.href.replace(/^mailto:/, "https://mail.invalid/")).searchParams.get("subject"),
    "Q&A?",
  );
});

test("the apply intent leaves for Monadelphous Careers rather than an inbox", () => {
  const action = contactAction("apply");

  assert.equal(action.href, contact.careersUrl);
  assert.equal(action.address, contact.careersUrl);
  assert.doesNotMatch(action.href, /@/, "an application is a URL, not an inbox");
  assert.equal(action.subject, null);
});

test("every intent answers with a label and an href, and only estimating-inbox intents reach it", () => {
  for (const intent of contactIntents) {
    const action = contactAction(intent);
    assert.ok(action.label.trim(), `${intent} has a label`);
    assert.ok(action.href.trim(), `${intent} has an href`);
    assert.notEqual(action.address, contact.email.estimating, `${intent} avoids estimating`);
  }
  assert.deepEqual(contactIntents, ["start", "service", "apply"]);
});

test("plant servicing and access send callers to the service centre, everything else to estimating's page", () => {
  assert.equal(capabilityContactIntent("plant-equipment-servicing"), "service");
  assert.equal(capabilityContactIntent("access-solutions"), "service");
  for (const slug of [
    "fabrication",
    "civil",
    "structural-mechanical-piping",
    "electrical-instrumentation",
    "high-voltage-plant-services",
    "testing-commissioning",
  ]) {
    assert.equal(capabilityContactIntent(slug), "start", slug);
  }
});

/**
 * The intent module only holds the inbox rule if call sites cannot bypass it.
 * The contact module may name the route and the inboxes; the dictionary and
 * this suite may quote the addresses; everything else imports an intent.
 *
 * The bypass is a copy-string or route literal no module can see, so every
 * script line is scanned once through `source-scan.ts`.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));

test("no page or component hard-codes the contact route", () => {
  const sourceLines = scan({
    root: srcRoot,
    include: "**/*.ts",
    exclude: ["**/contact.ts", "**/*.test.ts"],
  });

  // The route's own page declares it as its metadata path; the nav model
  // names the page as a label (marked `nav-label`), not as a call to action.
  const route = /["'`]\/contact\/?["'`]/;
  const offenders = sourceLines.filter((line) => {
    const text = line.text;
    return (
      route.test(text) &&
      !/^\s*path:/.test(text) &&
      !/title:\s*"Contact Us"/.test(text) &&
      !/nav-label/.test(text)
    );
  });

  assert.deepEqual(
    offenders.map((line) => line.where),
    [],
    "call the contactAction intent instead of writing the route",
  );
});

test("no page or component picks an inbox itself", () => {
  // The contact page is where the inboxes themselves are presented, and the
  // privacy page names the address a visitor can write to. Every other
  // surface has to go through an intent.
  const presentational = new Set(["app/contact/page.tsx", "app/privacy/page.tsx"]);
  const sourceLines = scan({
    root: srcRoot,
    include: "**/*.ts",
    exclude: ["**/contact.ts", "**/*.test.ts"],
  });

  const offenders = sourceLines.filter(
    (line) =>
      !presentational.has(line.file) &&
      /contact\.email\.|mailtoHref\(/.test(line.text) &&
      !/contact-details/.test(line.text),
  );

  assert.deepEqual(
    offenders.map((line) => line.where),
    [],
    "the intent chooses the inbox; the call site does not",
  );
});
