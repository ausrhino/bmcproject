import { test } from "node:test";
import assert from "node:assert/strict";
import {
  capabilities,
  capabilityHref,
  capabilityNavigation,
  getCapability,
  publishedCapabilities,
  publishedOnly,
  relatedCapabilities,
} from "./capabilities.ts";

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
  assert.equal(capabilityHref("civil"), "/capabilities/civil/");
  assert.equal(
    capabilityHref("structural-mechanical-piping"),
    "/capabilities/structural-mechanical-piping/",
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
