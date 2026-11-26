import { imageAsset, type ImageAsset } from "./image-assets.ts";

export type Capability = {
  slug: string;
  name: string;
  shortName: string;
  /** Only published capabilities are built, linked or listed. */
  published: boolean;
  /** Short description for navigation, footer and menus. */
  navDescription: string;
  /** Size of the capability's tile in the home grid. */
  homeTile: "wide" | "small";
  tagline: string;
  intro: string;
  outcome: string;
  services: string[];
  heroImage: ImageAsset;
  gallery: ImageAsset[];
  markets: string[];
  cta?: { label: string; href: string };
};

/**
 * The single list of capabilities, in the client's order. Every place that
 * lists capabilities — navigation, footer, sitemap, related cards and the home
 * grid — derives from this list. Publishing a capability is one edit here.
 *
 * Items marked [REVIEW] are placeholder content pending the capability content
 * tickets — see .docs/CONTENT-REVIEW.md before publishing.
 */
export const capabilities: Capability[] = [
  {
    slug: "fabrication",
    name: "Fabrication",
    shortName: "Fabrication",
    published: false,
    navDescription: "Workshop fabrication, welding and skid assembly",
    homeTile: "wide",
    // [REVIEW] Placeholder copy for the Fabrication content ticket.
    tagline: "In-house workshop fabrication, welding and assembly.",
    intro:
      "BMC Group fabricates pipe spools, structural steel and skids in our Morwell workshops, with welding and assembly completed offsite before delivery to site.",
    outcome:
      "Customers get workshop-controlled quality, less site time and fewer interfaces between fabrication and installation.",
    services: [
      "Pipe and structural fabrication",
      "Workshop welding and assembly",
      "Skid and module fabrication",
      "Materials control and traceability",
      "Surface preparation and protective coatings",
    ],
    heroImage: imageAsset(
      "/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
      4032,
      3024,
    ),
    gallery: [
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-egp-pipe-welding.webp", 1272, 1272, "Pipe welding in the workshop"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-skid-fabrication-assembly.webp", 3024, 4032, "Skid fabrication and assembly"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding-02.webp", 2400, 1621, "Workshop welding"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "civil",
    name: "Civil",
    shortName: "Civil",
    published: true,
    navDescription: "Earthworks, concrete, roads and site remediation",
    homeTile: "wide",
    tagline: "In-house civil capability from bulk earthworks to precision concrete.",
    intro:
      "BMC Group offers a broad range of in-house civil capability, executed by local crews who understand Victorian sites and conditions. From bulk earthworks to in-situ concrete and non-destructive digging, we deliver civil scopes that keep larger programs moving.",
    outcome:
      "Customers get fewer contractor interfaces, responsive local crews, and civil works sequenced around live operating environments.",
    services: [
      "Bulk and detailed earthworks",
      "Paving, roads and hardstand",
      "Pipeline and conduit installation",
      "In-situ and pre-cast concrete solutions",
      "Site remediation and rehabilitation",
      "Hydro excavation and non-destructive digging",
    ],
    heroImage: imageAsset(
      "/assets/images/services/civil/bmc-group-civil-concrete-pour-at-dusk.webp",
      2626,
      1969,
    ),
    gallery: [
      imageAsset("/assets/images/services/civil/bmc-group-civil-excavator-site-works-victoria.webp", 1848, 4000, "Excavator site works in Victoria"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp", 5184, 3888, "Road crew in action"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-pipeline-installation-victoria.webp", 1848, 4000, "Pipeline installation"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-tank-bund-construction.webp", 3264, 2448, "Tank bund construction"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-crane-lift-rural-project.webp", 3000, 2000, "Crane lift on rural project"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-reinforcement-concrete-works.webp", 6000, 4000, "Reinforcement and concrete works"),
    ],
    markets: ["Infrastructure", "Renewable Energy", "Power", "Water"],
  },
  {
    slug: "structural-mechanical-piping",
    name: "Structural, Mechanical & Piping",
    shortName: "SMP",
    published: true,
    navDescription: "Fabrication, welding, piping and mechanical services",
    homeTile: "wide",
    tagline: "Fabrication and mechanical delivery, from $10k works to major packages.",
    intro:
      "BMC Group is a leader in safely delivering comprehensive mechanical, fabrication, piping and welding services for major industries and key utilities. From smaller fabrication requirements through to larger scoped packages, work is prepared across our Morwell workshops and delivered to site with controlled precision.",
    outcome:
      "Customers get less downtime, better use of offsite fabrication and staging, and a single accountable team from workshop to commissioning.",
    services: [
      "Mechanical servicing and overhauls",
      "Corrosion inspection, testing and repairs",
      "Pipe and structural fabrication, remediation and installation",
      "Surface preparation and protective coatings",
      "Access solutions including rope access and scaffold services",
      "Specialist welding — hot tapping, PetroSleeve installation, golden welds and exotic materials",
    ],
    heroImage: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-welding-sparks-close-up.webp",
      2000,
      1333,
    ),
    gallery: [
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-welding-in-workshop.webp", 3780, 2521, "Welding in the workshop"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-overhead-welding.webp", 784, 1181, "Overhead welding"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-iona-gas-plant-shutdown.webp", 2763, 2072, "Iona Gas Plant shutdown works"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-pipeline-relocation.webp", 4624, 2604, "Webster Street APA pipeline relocation"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-apa-works.webp", 6145, 4097, "Webster Street APA pipeline works"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-franna-crane-operator.webp", 3780, 2521, "Franna crane operator"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Pulp & Paper"],
  },
  {
    slug: "electrical-instrumentation",
    name: "Electrical & Instrumentation",
    shortName: "E&I",
    published: true,
    navDescription: "HV/LV installation, maintenance and testing",
    homeTile: "wide",
    tagline: "Registered electrical contractor for HV and LV assets, with 24/7 response.",
    intro:
      "As a registered electrical contractor, BMC Group offers installation and maintenance for customers with high and low voltage assets, plus 24/7 electrical maintenance for large industrial sites with technically complex assets. Our teams hold site authorisations across the Latrobe Valley's major generators.",
    outcome:
      "Customers get faster response to failures, safer outage and shutdown execution, and one accountable partner across HV, LV and instrumentation.",
    services: [
      "Industrial electrical installations, maintenance, fault finding and repairs",
      "Outage and shutdown works",
      "HV and LV electrical inspections",
      "HV cable trenching, installation, termination, repairs and testing",
      "Cable joining of LV & HV cables",
      "Fire and gas protection systems",
      "HVAC systems",
      "Lighting installation, upgrades and site routines",
      "Instrumentation installation and maintenance",
      "Hazardous area wiring installations, inspections and repair",
      "Emergency response to electrical failures of infrastructure, plant and equipment",
      "Motor installation and maintenance — MCCs, VSDs, DC and AC systems",
      "PLCs, DCS, ICMS and HMI platforms",
      "Transformer refurbishment",
    ],
    heroImage: imageAsset(
      "/assets/images/services/electrical-instrumentation/bmc-group-ei-substation-line-work.webp",
      2040,
      1530,
    ),
    gallery: [
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-industrial-cable-installation.webp", 5328, 4000, "Industrial electrical installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-switchboard-installation.webp", 2728, 1604, "Switchboard installation"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-arc-flash-upgrade.webp", 3024, 4032, "Arc flash upgrade works"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-wooreen-bess-switchgear.webp", 1512, 2016, "BESS switchgear installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-transmission-line-installation.webp", 1652, 1239, "Transmission line installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-cable-tray-installation.webp", 1024, 683, "Cable tray installation"),
    ],
    markets: ["Power", "Renewable Energy", "Oil & Gas", "Infrastructure"],
  },
  {
    slug: "high-voltage-plant-services",
    name: "High Voltage Plant Services",
    shortName: "HV Plant",
    published: false,
    navDescription: "Transformer and high voltage plant maintenance",
    homeTile: "wide",
    // [REVIEW] Placeholder copy for the High Voltage Plant Services content ticket.
    tagline: "High voltage plant maintenance, from transformers to switchyard equipment.",
    intro:
      "BMC Group maintains and refurbishes high voltage plant for generators, networks and large industrial sites, including transformers, bushings and associated electrical equipment.",
    outcome:
      "Customers get plant returned to service with inspection, testing and refurbishment handled by one electrical team.",
    services: [
      "Transformer inspection, maintenance and refurbishment",
      "Bushing replacement and insulator testing",
      "High voltage plant condition assessment",
      "Workshop and on-site transformer works",
      "Pole mount and distribution transformer works",
    ],
    heroImage: imageAsset(
      "/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop-operations.webp",
      3780,
      2521,
    ),
    gallery: [
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-inspection.webp", 2521, 3780, "Transformer inspection"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-insulator-bushing-testing.webp", 3024, 4032, "Insulator and bushing testing"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-pole-mount-transformers.webp", 3780, 2521, "Pole mount transformers"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Oil & Gas"],
  },
  {
    slug: "testing-commissioning",
    name: "Testing and Commissioning Services",
    shortName: "T&C",
    published: false,
    navDescription: "Testing, commissioning and test result reporting",
    homeTile: "wide",
    // [REVIEW] Placeholder copy for the Testing and Commissioning Services content ticket.
    tagline: "Testing and commissioning support for new and upgraded electrical assets.",
    intro:
      "BMC Group provides testing and commissioning services for electrical plant, protection systems and substation equipment, with results documented and reviewed against project requirements.",
    outcome:
      "Customers get assets verified before energisation, with test results and defects captured in one handover record.",
    services: [
      "Primary and secondary injection testing",
      "Transformer and switchgear testing",
      "Protection relay testing and commissioning",
      "Substation commissioning support",
      "Test results review and reporting",
    ],
    heroImage: imageAsset(
      "/assets/images/services/testing-commissioning/bmc-group-tc-test-results-review.webp",
      7277,
      4854,
    ),
    gallery: [
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-basslink-transformer-testing.webp", 2682, 3576, "Basslink transformer testing"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-substation-panel-operation.webp", 2048, 1365, "Substation panel operation"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-arc-flash-upgrade.webp", 3024, 4032, "Arc flash upgrade works"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Water"],
  },
  {
    slug: "access-solutions",
    name: "Access Solutions",
    shortName: "Access",
    published: false,
    navDescription: "Rope access for inspection, maintenance and repair",
    homeTile: "small",
    // [REVIEW] Placeholder copy for the Access Solutions content ticket.
    tagline: "Rope access for inspection, maintenance and repair at height.",
    intro:
      "BMC Group provides rope access teams for work at height on industrial plant, structures and vessels, supporting inspection, maintenance and repair scopes.",
    outcome:
      "Customers get access without heavy scaffolding, with work planned and delivered by trained rope access technicians.",
    services: [
      "Rope access inspection and maintenance",
      "Work at height on plant and structures",
      "Vessel and tank internal inspection",
      "Access support for testing and repair works",
    ],
    heroImage: imageAsset(
      "/assets/images/services/access-solutions/bmc-group-access-rope-access-team.webp",
      3508,
      2339,
    ),
    gallery: [
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-plant.webp", 3024, 4032, "Rope access on industrial plant"),
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-vessel-inspection.webp", 1080, 1080, "Vessel inspection by rope access"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "fleet-servicing",
    name: "Fleet Servicing",
    shortName: "Fleet",
    published: true,
    navDescription: "Heavy equipment and vehicle servicing in Morwell",
    homeTile: "small",
    tagline: "Two decades servicing heavy fleet, now available to your equipment.",
    intro:
      "With two decades' experience servicing our internal equipment fleet — including an extensive range of heavy equipment and light vehicles — BMC Group is well equipped with a team of experienced mechanics ready to service your fleet from our Morwell service centre or on site.",
    outcome:
      "Customers get their fleet back in service faster, with diagnostics, breakdown response and structural repairs handled by one local team.",
    services: [
      "Fleet vehicle management",
      "Onsite servicing, diagnostics and breakdown repair",
      "Prime mover, truck and trailer servicing and repair",
      "Earthmoving equipment servicing and repair",
      "Suspension repairs and maintenance",
      "Engine rebuilds and replacement",
      "Structural repairs and hard facing",
      "Air-conditioning re-gassing services",
    ],
    heroImage: imageAsset(
      "/assets/images/equipment/bmc-group-plant-and-equipment-fleet.webp",
      4032,
      1908,
    ),
    gallery: [
      imageAsset("/assets/images/equipment/bmc-group-equipment-heavy-vehicle-servicing.webp", 8099, 5402, "Heavy vehicle servicing"),
      imageAsset("/assets/images/equipment/bmc-group-equipment-prime-mover-workshop.webp", 1017, 1407, "Prime mover workshop"),
      imageAsset("/assets/images/equipment/bmc-group-equipment-fleet-servicing-workshop.webp", 2345, 1212, "Fleet servicing workshop"),
    ],
    markets: ["Infrastructure", "Power", "Oil & Gas"],
    cta: { label: "Enquire about fleet servicing", href: "/contact/" },
  },
];

export type NumberedCapability = Capability & { index: string };

/** The capabilities that are built, linked and listed, in client order. */
export function publishedOnly(list: Capability[]): Capability[] {
  return list.filter((c) => c.published);
}

/**
 * Numbers capabilities 01, 02, … by their position in the given (published)
 * list, so the display index always matches what the site actually shows.
 */
export function numberCapabilities(list: Capability[]): NumberedCapability[] {
  return list.map((c, position) => ({
    ...c,
    index: String(position + 1).padStart(2, "0"),
  }));
}

export const publishedCapabilities: NumberedCapability[] = numberCapabilities(
  publishedOnly(capabilities),
);

/** The public URL for a capability's page. */
export function capabilityHref(slug: string): string {
  return `/capabilities/${slug}/`;
}

export type CapabilityNavigationItem = {
  title: string;
  href: string;
  description: string;
};

export const capabilityNavigation: CapabilityNavigationItem[] =
  publishedCapabilities.map((c) => ({
    title: c.name,
    href: capabilityHref(c.slug),
    description: c.navDescription,
  }));

/**
 * The next three published capabilities after `slug` in list order, wrapping
 * around at the end and never including `slug` itself.
 */
export function relatedCapabilities(slug: string): NumberedCapability[] {
  if (!publishedCapabilities.some((c) => c.slug === slug)) return [];

  const currentIndex = publishedCapabilities.findIndex((c) => c.slug === slug);
  const count = Math.min(3, publishedCapabilities.length - 1);

  return Array.from(
    { length: count },
    (_, i) => publishedCapabilities[(currentIndex + 1 + i) % publishedCapabilities.length],
  );
}

export function getCapability(slug: string): NumberedCapability | undefined {
  return publishedCapabilities.find((c) => c.slug === slug);
}
