import { test } from "node:test";
import assert from "node:assert/strict";
import {
  capabilities,
  capabilitiesHref,
  capabilityHref,
  capabilityNavigation,
  getCapability,
  publishedCapabilities,
  publishedOnly,
  relatedCapabilities,
} from "./capabilities.ts";
import { contact } from "./contact.ts";

test("all eight capabilities are listed in the client's order and spelling", () => {
  assert.deepEqual(
    capabilities.map((c) => c.name),
    [
      "Fabrication",
      "Civil",
      "Structural, Mechanical & Piping",
      "Electrical & Instrumentation",
      "High Voltage Plant Services",
      "Testing and Commissioning Services",
      "Access Solutions",
      "Fleet Servicing",
    ],
  );
  assert.deepEqual(
    capabilities.map((c) => c.slug),
    [
      "fabrication",
      "civil",
      "structural-mechanical-piping",
      "electrical-instrumentation",
      "high-voltage-plant-services",
      "testing-commissioning",
      "access-solutions",
      "fleet-servicing",
    ],
  );
});

test("all eight capabilities are published, in client order", () => {
  assert.deepEqual(
    publishedCapabilities.map((c) => c.slug),
    [
      "fabrication",
      "civil",
      "structural-mechanical-piping",
      "electrical-instrumentation",
      "high-voltage-plant-services",
      "testing-commissioning",
      "access-solutions",
      "fleet-servicing",
    ],
  );
});

test("published capabilities keep the client's order without printed numbers", () => {
  for (const capability of publishedCapabilities) {
    assert.equal(
      Object.hasOwn(capability, "index"),
      false,
      `${capability.name} carries no display index; the green curve replaced numbering`,
    );
  }
});

test("capabilityHref builds the capability page path", () => {
  assert.equal(capabilitiesHref, "/capabilities/");
  assert.equal(capabilityHref("civil"), "/capabilities/civil/");
  assert.equal(
    capabilityHref("structural-mechanical-piping"),
    "/capabilities/structural-mechanical-piping/",
  );
});

test("the four current pages carry the review's What we deliver copy", () => {
  const intro = (slug: string) =>
    capabilities.find((c) => c.slug === slug)?.intro ?? "";

  assert.match(
    intro("civil"),
    /in-house civil capabilities, delivered by local crews/,
  );
  assert.match(
    intro("structural-mechanical-piping"),
    /safe delivery of Structural, Mechanical and Piping \(SMP\) services/,
  );
  assert.match(
    intro("electrical-instrumentation"),
    /Electrical and Instrumentation \(E&I\) services across the power/,
  );
  assert.doesNotMatch(intro("civil"), /in-house civil capability, executed/);
  assert.doesNotMatch(intro("structural-mechanical-piping"), /fabrication/i);
  assert.doesNotMatch(intro("electrical-instrumentation"), /24\/7/);
});

test("the SMP page no longer claims fabrication or a $10k entry point", () => {
  const smp = capabilities.find(
    (c) => c.slug === "structural-mechanical-piping",
  );
  assert.ok(smp);

  assert.doesNotMatch(smp.tagline, /fabricat|\$10k/i);
  assert.doesNotMatch(smp.navDescription, /fabricat/i);
  assert.doesNotMatch(smp.outcome, /fabricat/i);
  assert.ok(
    smp.services.every((service) => !/rope access|scaffold/i.test(service)),
    "access solutions moved to their own capability",
  );
});

test("the E&I page makes no 24/7 promise and keeps the emergency response line", () => {
  const ei = capabilities.find(
    (c) => c.slug === "electrical-instrumentation",
  );
  assert.ok(ei);

  for (const text of [ei.tagline, ei.intro, ei.navDescription, ei.outcome]) {
    assert.doesNotMatch(text, /24\/7/);
  }
  assert.ok(
    ei.services.some((service) => /emergency response/i.test(service)),
    "emergency response stays; it makes no 24/7 promise",
  );
  assert.ok(
    ei.services.every((service) => !/transformer refurbishment/i.test(service)),
    "transformer refurbishment belongs to High Voltage Plant Services",
  );
});

test("the Fleet call to action emails the service centre with a subject", () => {
  const fleet = capabilities.find((c) => c.slug === "fleet-servicing");
  assert.ok(fleet?.cta);
  assert.equal(
    fleet.cta.href,
    `mailto:${contact.email.serviceCentre}?subject=Fleet%20servicing%20enquiry`,
  );
});

test("capability navigation mirrors the published capabilities with page hrefs", () => {
  assert.deepEqual(
    capabilityNavigation.map((item) => item.title),
    [
      "Fabrication",
      "Civil",
      "Structural, Mechanical & Piping",
      "Electrical & Instrumentation",
      "High Voltage Plant Services",
      "Testing and Commissioning Services",
      "Access Solutions",
      "Fleet Servicing",
    ],
  );
  assert.deepEqual(
    capabilityNavigation.map((item) => item.href),
    [
      "/capabilities/fabrication/",
      "/capabilities/civil/",
      "/capabilities/structural-mechanical-piping/",
      "/capabilities/electrical-instrumentation/",
      "/capabilities/high-voltage-plant-services/",
      "/capabilities/testing-commissioning/",
      "/capabilities/access-solutions/",
      "/capabilities/fleet-servicing/",
    ],
  );
  assert.deepEqual(
    capabilityNavigation.map((item) => item.description),
    publishedCapabilities.map((c) => c.navDescription),
  );

  const electrical = capabilityNavigation.find((item) =>
    item.href.includes("electrical-instrumentation"),
  );
  assert.ok(electrical, "E&I is in the navigation");
  assert.doesNotMatch(electrical.description, /24\/7/);
});

test("each published capability shows the next three published capabilities, wrapping", () => {
  const slugs = (slug: string) => relatedCapabilities(slug).map((c) => c.slug);

  assert.deepEqual(slugs("civil"), [
    "structural-mechanical-piping",
    "electrical-instrumentation",
    "high-voltage-plant-services",
  ]);
  assert.deepEqual(slugs("fleet-servicing"), [
    "fabrication",
    "civil",
    "structural-mechanical-piping",
  ]);

  for (const capability of publishedCapabilities) {
    const related = relatedCapabilities(capability.slug);
    assert.equal(related.length, 3);
    assert.ok(
      related.every((c) => c.slug !== capability.slug),
      `${capability.slug} does not relate to itself`,
    );
    assert.equal(new Set(related.map((c) => c.slug)).size, 3);
    assert.ok(related.every((c) => c.published));
  }
});

test("an unpublished capability is filtered out of every published surface", () => {
  const draft = {
    ...capabilities[0],
    slug: "unreleased-service",
    published: false,
  };
  const live = publishedOnly([...capabilities, draft]);

  assert.equal(live.length, 8);
  assert.ok(live.every((capability) => capability.published));
  assert.equal(
    live.some((capability) => capability.slug === draft.slug),
    false,
    "a draft capability is never built, linked or listed",
  );
});

test("an unknown slug has no page and no related capabilities", () => {
  assert.equal(getCapability("not-a-capability"), undefined);
  assert.deepEqual(relatedCapabilities("not-a-capability"), []);
});

test("publishing every capability yields eight distinct routes in client order", () => {
  const all = publishedOnly(capabilities.map((c) => ({ ...c, published: true })));

  assert.equal(all.length, 8);

  const routes = all.map((c) => capabilityHref(c.slug));
  assert.equal(new Set(routes).size, 8);
  assert.deepEqual(
    routes,
    capabilities.map((c) => `/capabilities/${c.slug}/`),
  );
});
