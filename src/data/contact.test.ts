import { test } from "node:test";
import assert from "node:assert/strict";
import {
  contact,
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
