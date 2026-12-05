import { test } from "node:test";
import assert from "node:assert/strict";
import {
  capabilities,
  capabilitiesHref,
  capabilityHref,
  getCapability,
  publishedCapabilities,
  publishedOnly,
  relatedCapabilities,
} from "./capabilities.ts";
import { capabilityNavigation } from "./nav.ts";
import { hvPlant } from "./claims.ts";
import { contact, contactAction } from "./contact.ts";
import { civil, ropeAccess } from "./claims.ts";

const servicesOf = (slug: string) => {
  const menu = capabilities.find((c) => c.slug === slug)?.menu;
  return menu?.kind === "list" ? menu.services : [];
};

/** The asset-class groups of a capability's grouped menu, if it has one. */
const groupsOf = (slug: string) => {
  const menu = capabilities.find((c) => c.slug === slug)?.menu;
  return menu?.kind === "groups" ? menu.groups : [];
};

test("every listed capability is distinct and correctly formed", () => {
  const slugs = capabilities.map((c) => c.slug);

  assert.equal(new Set(slugs).size, slugs.length, "each slug appears once");
  assert.equal(
    new Set(capabilities.map((c) => c.name)).size,
    capabilities.length,
    "each name appears once",
  );

  for (const capability of capabilities) {
    for (const [field, value] of Object.entries({
      slug: capability.slug,
      name: capability.name,
      shortName: capability.shortName,
      navDescription: capability.navDescription,
      tagline: capability.tagline,
      intro: capability.intro,
      outcome: capability.outcome,
    })) {
      assert.ok(value.trim().length > 0, `${capability.slug} carries a ${field}`);
    }
    assert.match(capability.slug, /^[a-z0-9]+(-[a-z0-9]+)*$/, `${capability.slug} is a URL slug`);
  }
});

test("every capability is published in the order the list gives", () => {
  assert.ok(
    publishedCapabilities.length > 0,
    "the site publishes at least one capability",
  );
  assert.deepEqual(
    publishedCapabilities.map((c) => c.slug),
    capabilities.filter((c) => c.published).map((c) => c.slug),
    "the published list is the full list in client order, filtered",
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

test("every published capability is placed on exactly one home grid band", () => {
  const placements = publishedCapabilities.map((c) => c.featured);

  assert.ok(
    placements.every((placement) => placement === "core" || placement === "supporting"),
    "each capability names a band the home grid knows",
  );
  assert.ok(
    publishedCapabilities.some((c) => c.featured === "core"),
    "the grid has core trades",
  );
  assert.ok(
    publishedCapabilities.some((c) => c.featured === "supporting"),
    "the band beneath the grid has supporting services",
  );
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
    servicesOf("structural-mechanical-piping").every(
      (service) => !/rope access|scaffold/i.test(service),
    ),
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
    servicesOf("electrical-instrumentation").some((service) => /emergency response/i.test(service)),
    "emergency response stays; it makes no 24/7 promise",
  );
  assert.ok(
    servicesOf("electrical-instrumentation").every(
      (service) => !/transformer refurbishment/i.test(service),
    ),
    "transformer refurbishment belongs to High Voltage Plant Services",
  );
});

test("the plant and equipment call to action emails the service centre with a subject", () => {
  const plant = capabilities.find((c) => c.slug === "plant-equipment-servicing");
  const published = getCapability("plant-equipment-servicing");
  assert.ok(published?.cta, "the published page carries the derived action");

  assert.deepEqual(published.cta, {
    ...contactAction("service"),
    label: "Enquire about plant and equipment servicing",
  });
  assert.equal(
    published.cta.href,
    `mailto:${contact.email.serviceCentre}?subject=Plant%20and%20equipment%20servicing%20enquiry`,
  );
  assert.equal(
    `Need ${plant?.shortName} support on your site?`,
    "Need plant and equipment support on your site?",
  );
});

test("the call to action is derived, so a new list cannot ship an inbox of its own", () => {
  const derived = publishedOnly([
    {
      ...publishedCapabilities[0],
      slug: "plant-equipment-servicing",
      cta: undefined,
    },
  ]);

  assert.equal(derived[0].cta?.address, contact.email.serviceCentre);
  for (const capability of publishedCapabilities) {
    if (capability.slug !== "plant-equipment-servicing" && capability.slug !== "access-solutions") {
      assert.equal(capability.cta, undefined, `${capability.slug} opens the contact page`);
    }
  }
});

test("every service call to action names the service it is for", () => {
  const labels = publishedCapabilities
    .filter((capability) => capability.cta)
    .map((capability) => capability.cta?.label);

  assert.deepEqual(labels, [
    "Enquire about Access servicing",
    "Enquire about plant and equipment servicing",
  ]);
  for (const label of labels) {
    assert.ok(label, "a service capability carries a label");
    assert.doesNotMatch(label, /^\w+\s+servicing$/, `${label} names what it is servicing`);
  }
});

test("Fabrication lists the workshop service set from the statement", () => {
  const services = servicesOf("fabrication").join("\n");

  for (const expected of [
    /structural steel fabrication, including conveyors, chutes, pipe racks and walkways/i,
    /boiler panels, tube bundles and headers/i,
    /gas plant and facility piping skids, fabricated, assembled and pre-commissioned/i,
    /pig launchers, pig traps and liquid collectors/i,
    /desalination plant pipe spooling/i,
    /poly welding: extrusion, electrofusion and butt welding/i,
    /non-destructive testing and heat treatment/i,
    /workshop surface preparation and coating application/i,
    /stainless only work area, quarantined against carbon steel contamination/i,
  ]) {
    assert.match(services, expected);
  }

  assert.doesNotMatch(
    services,
    /offshore|marine/i,
    "offshore and marine work is group capability with no Victorian evidence",
  );
});

test("Structural, Mechanical & Piping lists the site service set from the statement", () => {
  const services = servicesOf("structural-mechanical-piping").join("\n");

  for (const expected of [
    /structural steel erection/i,
    /mechanical equipment installation and overhauls/i,
    /in-service welding: hot tapping, Type B repair sleeves, PetroSleeve and golden welds/i,
    /shutdowns and outages/i,
    /plant modifications and sustaining capital works/i,
    /fabric maintenance: passive fire protection, insulation and cladding/i,
  ]) {
    assert.match(services, expected);
  }
});

test("no service line is listed on both Fabrication and Structural, Mechanical & Piping", () => {
  const fabrication = servicesOf("fabrication");
  const smp = servicesOf("structural-mechanical-piping");

  assert.ok(fabrication.length > 0 && smp.length > 0, "both pages carry a service list");

  const duplicated = fabrication.filter((line) => smp.includes(line));
  assert.deepEqual(
    duplicated,
    [],
    `the two pages split by venue, so no line may repeat:\n${duplicated.join("\n")}`,
  );
});

test("Civil lists GPS guided earthworks and works inside live switchyards", () => {
  const services = servicesOf("civil");
  const text = services.join("\n");

  for (const expected of [
    /bulk and detailed earthworks on Trimble GPS guidance/i,
    /drainage, swales, detention ponds and dam wall lifts/i,
    /site remediation and rehabilitation/i,
    /hydro excavation and non-destructive digging/i,
    /VESI-trained crews/i,
    /live switchyards, terminal stations and gas plants/i,
  ]) {
    assert.match(text, expected);
  }

  assert.ok(
    services.includes(
      `Concrete construction, remediation and precast, including continuous pours of up to ${civil.largestPour.display}`,
    ),
    "the continuous pour reads its volume from the claim set",
  );
});

test("Access Solutions names the IRATA certification and its membership number", () => {
  const services = servicesOf("access-solutions");

  assert.equal(services.length, 9, "the eight supplied lines plus the certification line");

  const text = services.join("\n");
  assert.match(text, /IRATA certified rope access/i);
  assert.match(
    text,
    new RegExp(`under ${ropeAccess.holder}'s membership`),
    "the certificate is held by the parent at group level, not by BMC",
  );
  assert.ok(
    text.includes(ropeAccess.membershipNumber),
    "the membership number reads from the claim set",
  );
  assert.doesNotMatch(text, /marine/i, "marine access is group capability with no Victorian evidence");
});

test("the plant and equipment capability lists servicing, repairs and the truck regions", () => {
  const services = servicesOf("plant-equipment-servicing").join("\n");

  for (const expected of [
    /scheduled logbook servicing/i,
    /hydraulics/i,
    /auto electrical services/i,
    /trailer repairs by qualified welders/i,
    /site pick-up and delivery of heavy earthmoving equipment/i,
    /Asian, European and USA trucks/i,
  ]) {
    assert.match(services, expected);
  }
});

test("the re-aligned mechanical, civil and access pages carry no retired claim", () => {
  const slugs = [
    "fabrication",
    "civil",
    "structural-mechanical-piping",
    "access-solutions",
    "plant-equipment-servicing",
  ];

  for (const slug of slugs) {
    const capability = capabilities.find((c) => c.slug === slug);
    assert.ok(capability, `${slug} exists`);

    const copy = [
      capability.navDescription,
      capability.tagline,
      capability.intro,
      capability.outcome,
      ...servicesOf(slug),
    ].join("\n");

    assert.doesNotMatch(copy, /24\/7/, `${slug} makes no 24/7 promise`);
    assert.doesNotMatch(copy, /\$10,?000|\$10k/i, `${slug} carries no fabrication entry point`);
    assert.doesNotMatch(copy, /\b140\+?\b/, `${slug} claims no 140 headcount`);
    assert.doesNotMatch(copy, /\b15 apprentices?\b/i, `${slug} claims no 15 apprentices`);
  }
});

test("capability navigation lists the published capabilities alphabetically", () => {
  const titles = capabilityNavigation.map((item) => item.label);
  assert.deepEqual(
    titles,
    [...titles].sort((a, b) => a.localeCompare(b)),
    "the menu reads alphabetically",
  );
  assert.deepEqual(
    [...titles].sort(),
    [...publishedCapabilities.map((c) => c.name)].sort(),
    "the menu labels are the published names",
  );
  assert.equal(
    capabilityNavigation.length,
    publishedCapabilities.length,
    "the menu carries every published capability",
  );

  // The menu is alphabetical on purpose; the landing page keeps the editorial
  // order in `publishedCapabilities`.
  for (const item of capabilityNavigation) {
    const capability = publishedCapabilities.find(
      (c) => item.href === capabilityHref(c.slug),
    );
    assert.ok(capability, `${item.label} points at a published capability`);
    assert.equal(item.description, capability.navDescription);
  }

  const electrical = capabilityNavigation.find((item) =>
    item.href.includes("electrical-instrumentation"),
  );
  assert.ok(electrical, "E&I is in the navigation");
  assert.doesNotMatch(electrical.description ?? "", /24\/7/);
  assert.equal(electrical.label, "Electrical & Instrumentation");
});

test("each published capability shows the next three published capabilities, wrapping", () => {
  const slugs = publishedCapabilities.map((c) => c.slug);

  for (const [index, capability] of publishedCapabilities.entries()) {
    const related = relatedCapabilities(capability.slug);
    assert.equal(related.length, 3);
    assert.ok(
      related.every((c) => c.slug !== capability.slug),
      `${capability.slug} does not relate to itself`,
    );
    assert.equal(new Set(related.map((c) => c.slug)).size, 3);
    assert.ok(related.every((c) => c.published));
    assert.deepEqual(
      related.map((c) => c.slug),
      Array.from({ length: 3 }, (_, i) => slugs[(index + 1 + i) % slugs.length]),
      `${capability.slug} relates to the next three in list order`,
    );
  }
});

test("an unpublished capability is filtered out of every published surface", () => {
  const draft = {
    ...capabilities[0],
    slug: "unreleased-service",
    published: false,
  };
  const live = publishedOnly([...capabilities, draft]);

  assert.equal(live.length, publishedCapabilities.length);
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

test("publishing every capability yields one distinct route each, in client order", () => {
  const all = publishedOnly(capabilities.map((c) => ({ ...c, published: true })));

  assert.equal(all.length, capabilities.length);

  const routes = all.map((c) => capabilityHref(c.slug));
  assert.equal(new Set(routes).size, capabilities.length);
  assert.deepEqual(
    routes,
    capabilities.map((c) => `/capabilities/${c.slug}/`),
  );
});

function capabilityFor(slug: string) {
  const capability = capabilities.find((c) => c.slug === slug);
  assert.ok(capability, `${slug} is a capability`);
  return capability;
}

test("High Voltage Plant Services lists the statement's own service set", () => {
  const services = servicesOf("high-voltage-plant-services");
  assert.equal(new Set(services).size, services.length, "no service line repeats");

  const cases: Array<[string, RegExp]> = [
    ["field equipment maintenance and installation", /^HV maintenance and installation of field equipment$/],
    ["SF6 switchgear", /^SF6 gas insulated switchgear and switchyard maintenance, storage and handling$/],
    ["transformer oil regeneration", /^Transformer oil regeneration$/],
    ["on-load tap changer work", /^On-load tap changer repairs and overhaul$/],
    ["HV terminations and splicing", /^HV terminations and splicing for fault repair and new installations$/],
    ["transmission and distribution maintenance", /^Routine maintenance of transmission and distribution assets$/],
    ["major serviceable components", /^Repair and overhaul of major serviceable components$/],
  ];

  for (const [name, pattern] of cases) {
    assert.ok(
      services.some((service) => pattern.test(service)),
      `HV Plant lists ${name}`,
    );
  }

  const retrofit = services.find((service) => /^Progressive HV and MV switchgear retrofit/.test(service));
  assert.ok(retrofit, "HV Plant lists the progressive switchgear retrofit");
  assert.match(retrofit, /asset replacement/, "the retrofit line names asset replacement");
  assert.match(retrofit, /operator retraining/, "the retrofit line names operator retraining");
});

test("High Voltage Plant Services publishes the ranges from the claim set", () => {
  const services = servicesOf("high-voltage-plant-services");
  const publishes = (text: string) => services.some((service) => service.includes(text));

  assert.ok(
    services.some(
      (service) =>
        service.includes(`${hvPlant.workshopTransformerKva.display} pole mount`) &&
        service.includes(`${hvPlant.workshopTransformerMva.display} power transformers`),
    ),
    `the workshop range reads ${hvPlant.workshopTransformerKva.display} to ${hvPlant.workshopTransformerMva.display}`,
  );
  assert.ok(
    publishes(`up to ${hvPlant.onSiteTransformerMva.display}`),
    `on-site repairs read up to ${hvPlant.onSiteTransformerMva.display}`,
  );
  assert.ok(
    publishes(`${hvPlant.testCompoundKv.display} test facilities at Morwell`),
    `the test compound reads ${hvPlant.testCompoundKv.display}`,
  );
});

test("the Testing and Commissioning lead keeps the client's opening paragraph", () => {
  const paragraphs = capabilityFor("testing-commissioning").intro.split(/\n{2,}/);

  assert.equal(
    paragraphs.length,
    3,
    "the lead runs to three paragraphs, to sit alongside the long test menu",
  );

  // Client-supplied copy, kept verbatim for the tender writer — and the page's
  // meta description, which reads the first paragraph.
  assert.equal(
    paragraphs[0],
    "BMC's Testing Group provides comprehensive testing and diagnostic services for both primary plant and secondary systems, with a focus on predictive and preventative maintenance to optimise productivity and reliability of high voltage assets. Having invested in state-of-the-art voltage asset protection during maintenance, retrofit, and refurbishment, BMC also provides commissioning and technical support for HV assets, including protection and control equipment.",
  );

  for (const paragraph of paragraphs) {
    assert.ok(paragraph.trim().length > 0, "no paragraph is empty");
  }
});

const testingMenuGroupTitles = [
  "Power transformers",
  "High voltage cables",
  "Rotating machines",
  "Switchboard and apparatus",
  "Secondary systems and protection",
];

test("Testing and Commissioning publishes the menu by asset class", () => {
  const groups = groupsOf("testing-commissioning");

  assert.deepEqual(
    groups.map((group) => group.title),
    testingMenuGroupTitles,
    "the groups follow the statement's order",
  );

  for (const group of groups) {
    assert.ok(group.services.length > 0, `${group.title} lists at least one test`);
    assert.equal(
      new Set(group.services).size,
      group.services.length,
      `${group.title} has no repeated test`,
    );
  }
});

test("the testing menu carries the statement's headline tests in the right group", () => {
  const groups = groupsOf("testing-commissioning");
  const menu = groups.flatMap((group) => group.services);
  const inGroup = (title: string, pattern: RegExp) =>
    (groups.find((group) => group.title === title)?.services ?? []).some((line) =>
      pattern.test(line),
    );

  const cases: Array<[string, RegExp]> = [
    ["HV bushing DLA", /^HV bushing dielectric loss angle \(DLA\)$/],
    ["winding insulation resistance and polarisation index", /^Winding insulation resistance and polarisation index$/],
    ["low voltage impedance", /^Low voltage impedance$/],
    ["low voltage no-load loss", /^Low voltage no-load loss$/],
    ["single phase excitation", /^Separate source and single phase excitation through taps$/],
    ["surge arrestor IR and DLA", /^Surge arrestor insulation resistance and DLA$/],
    ["ductor testing", /^Ductor testing$/],
    ["rotor pole balance", /^Rotor winding: pole balance$/],
    ["ring flux with thermography", /^Stator core: ELCID and ring flux with thermography$/],
    ["on-load current and voltage measurement", /^On-load measurement of current and voltage$/],
    ["metering commissioning", /^Metering equipment commissioning and testing$/],
  ];

  for (const [name, pattern] of cases) {
    assert.ok(menu.some((line) => pattern.test(line)), `the menu carries ${name}`);
  }

  assert.ok(inGroup("Power transformers", /^HV bushing dielectric loss angle/), "bushing DLA sits with the transformers");
  assert.ok(inGroup("Switchboard and apparatus", /^Ductor testing$/), "ductor testing sits with the switchboard tests");
  assert.ok(inGroup("Rotating machines", /^Rotor winding: pole balance$/), "pole balance sits with the machines");
  assert.ok(
    inGroup("Secondary systems and protection", /^Metering equipment commissioning and testing$/),
    "metering commissioning sits with the secondary tests",
  );
});

test("each capability's menu is well formed, whichever shape it takes", () => {
  for (const capability of capabilities) {
    if (capability.menu.kind === "groups") {
      assert.ok(
        capability.menu.groups.length > 0,
        `${capability.slug} publishes at least one group`,
      );
      for (const group of capability.menu.groups) {
        assert.ok(
          group.services.length > 0,
          `${capability.slug} / ${group.title} lists at least one service`,
        );
        assert.equal(
          new Set(group.services).size,
          group.services.length,
          `${capability.slug} / ${group.title} repeats no service`,
        );
      }
      continue;
    }

    assert.ok(
      capability.menu.services.length > 0,
      `${capability.slug} carries flat service lines`,
    );
    assert.equal(
      new Set(capability.menu.services).size,
      capability.menu.services.length,
      `${capability.slug} repeats no service line`,
    );
  }
});

test("Electrical & Instrumentation publishes the PILC transition line and its approvals", () => {
  const ei = capabilityFor("electrical-instrumentation");
  const services = servicesOf("electrical-instrumentation");

  assert.ok(
    services.includes(
      "Cable joining of LV and HV cables, including rubber flexibles, XLPE and armoured, with XLPE to PILC HV transitions",
    ),
    "the cable joining line carries the XLPE to PILC transition",
  );
  assert.equal(
    services.at(-1),
    "Registered electrical contractor, approved High Voltage Distribution Networks contractor and VicRoads Assets contractor",
    "the contractor approvals close the service list",
  );

  for (const text of [ei.tagline, ei.intro, ei.navDescription, ei.outcome, ...services]) {
    assert.doesNotMatch(text, /24\/7/, "no 24/7 claim anywhere on E&I");
  }
  assert.ok(
    services.every((service) => !/transformer refurbishment/i.test(service)),
    "transformer refurbishment stays with High Voltage Plant Services",
  );
});
