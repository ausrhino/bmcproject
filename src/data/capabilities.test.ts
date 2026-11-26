import { test } from "node:test";
import assert from "node:assert/strict";
import {
  capabilities,
  capabilityHref,
  capabilityNavigation,
  getCapability,
  numberCapabilities,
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

test("only the four existing capabilities are published, in client order", () => {
  assert.deepEqual(
    publishedCapabilities.map((c) => c.slug),
    [
      "civil",
      "structural-mechanical-piping",
      "electrical-instrumentation",
      "fleet-servicing",
    ],
  );
});

test("published capabilities are numbered by their published position", () => {
  assert.deepEqual(
    publishedCapabilities.map((c) => c.index),
    ["01", "02", "03", "04"],
  );

  for (const [position, capability] of publishedCapabilities.entries()) {
    assert.equal(capability.index, String(position + 1).padStart(2, "0"));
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
      "Civil",
      "Structural, Mechanical & Piping",
      "Electrical & Instrumentation",
      "Fleet Servicing",
    ],
  );
  assert.deepEqual(
    capabilityNavigation.map((item) => item.href),
    [
      "/capabilities/civil/",
      "/capabilities/structural-mechanical-piping/",
      "/capabilities/electrical-instrumentation/",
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
    "fleet-servicing",
  ]);
  assert.deepEqual(slugs("fleet-servicing"), [
    "civil",
    "structural-mechanical-piping",
    "electrical-instrumentation",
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

test("an unpublished slug has no related capabilities", () => {
  assert.deepEqual(relatedCapabilities("fabrication"), []);
  assert.deepEqual(relatedCapabilities("not-a-capability"), []);
});

test("the small home tiles are exactly Fleet Servicing and Access Solutions", () => {
  assert.deepEqual(
    capabilities.filter((c) => c.homeTile === "small").map((c) => c.slug),
    ["access-solutions", "fleet-servicing"],
  );
});

test("an unpublished capability has no page and resolves as not found", () => {
  const unpublished = capabilities.filter((c) => !c.published);
  assert.ok(unpublished.length > 0);

  for (const capability of unpublished) {
    assert.equal(getCapability(capability.slug), undefined);
    assert.ok(
      !capabilityNavigation.some((item) =>
        item.href.includes(`/${capability.slug}/`),
      ),
      `${capability.slug} is not linked`,
    );
  }

  assert.equal(getCapability("fleet-servicing")?.name, "Fleet Servicing");
});

test("publishing every capability yields eight numbered, distinct routes in client order", () => {
  const all = numberCapabilities(
    publishedOnly(capabilities.map((c) => ({ ...c, published: true }))),
  );

  assert.equal(all.length, 8);

  const routes = all.map((c) => capabilityHref(c.slug));
  assert.equal(new Set(routes).size, 8);
  assert.deepEqual(
    routes,
    capabilities.map((c) => `/capabilities/${c.slug}/`),
  );
  assert.deepEqual(
    all.map((c) => c.index),
    ["01", "02", "03", "04", "05", "06", "07", "08"],
  );
});
