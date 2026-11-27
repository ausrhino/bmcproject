import { hydrostaticTestingShort, monadelphous } from "./claims.ts";
import { contact, mailtoHref } from "./contact.ts";
import { imageAsset, type ImageAsset } from "./image-assets.ts";

export type Capability = {
  slug: string;
  name: string;
  shortName: string;
  /** Only published capabilities are built, linked or listed. */
  published: boolean;
  /** Short description for navigation, footer and menus. */
  navDescription: string;
  tagline: string;
  intro: string;
  outcome: string;
  services: string[];
  heroImage: ImageAsset;
  /**
   * Home tile photograph, when the hero crops badly in the band's compact tile.
   * Falls back to `heroImage`, which is what the six core cards show.
   */
  homeImage?: ImageAsset;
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
    published: true,
    navDescription: "Structural, piping, tank and vessel fabrication",
    tagline: "Workshop fabrication for structural steel, piping, tanks and pressure vessels.",
    intro:
      "BMC fabricates structural steel, piping systems, tanks, pressure vessels and complex assemblies at our Morwell workshops, in a range of materials including exotic alloys. Work is welded, assembled and tested under workshop conditions, then delivered to site on a controlled program.",
    outcome: `Customers get workshop-controlled quality, less site time and items that arrive tested and ready to install, backed by over ${monadelphous.years} years of Monadelphous industry best practice.`,
    services: [
      "Structural steel fabrication",
      "Piping systems and pipe spooling",
      "Tanks and pressure vessels",
      "Complex assemblies and skid fabrication",
      "Welding in exotic alloys and specialist materials",
      "Surface preparation and protective coatings",
      hydrostaticTestingShort,
    ],
    heroImage: imageAsset(
      "/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
      4032,
      3024,
    ),
    gallery: [
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-egp-pipe-welding.webp", 1272, 1272, "EGP Reversal & Expansion Project, pipe welding"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-skid-fabrication-assembly.webp", 3024, 4032, "Skid fabrication and assembly"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-materials-control.webp", 700, 400, "Workshop materials control"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding-01.webp", 700, 400, "Workshop welding, pipe grinding"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding-02.webp", 2400, 1621, "Workshop welding, arc welding close-up"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding.webp", 700, 400, "Workshop welding, pipe spool fabrication"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "civil",
    name: "Civil",
    shortName: "Civil",
    published: true,
    navDescription: "Earthworks, concrete, roads and site remediation",
    tagline: "In-house civil capability from bulk earthworks to precision concrete.",
    intro:
      "BMC offers a broad range of in-house civil capabilities, delivered by local crews who understand Victorian sites and conditions. From bulk earthworks, non-destructive digging and in-situ concrete works through to precast concrete fabrication and installation, we deliver integrated civil scopes that keep programs moving.",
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
      imageAsset("/assets/images/services/civil/bmc-group-civil-excavator-site-works-victoria.webp", 1848, 4000, "Webster Street APA civil works"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp", 2592, 1944, "Road crew in action"),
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
    navDescription: "Structural, mechanical and piping installation and maintenance",
    // [REVIEW] Tagline and outcome drafted for the SMP split (#17, REC-06);
    // awaiting client approval. The intro is the review's supplied wording.
    tagline: "Structural steel, mechanical equipment and piping for new builds and brownfield works.",
    intro:
      "BMC is a leader in the safe delivery of Structural, Mechanical and Piping (SMP) services across the power, oil & gas, utility, water and renewable energy sectors. Our capabilities span greenfield construction, brownfield maintenance and sustaining capital projects, including structural steel erection, mechanical equipment installation, piping installation and plant modifications, delivered by experienced site teams with certainty, precision and an unwavering commitment to safety.",
    outcome:
      "Customers get coordinated site delivery across structural, mechanical and piping scopes, with less downtime and one accountable team.",
    services: [
      "Mechanical servicing and overhauls",
      "Corrosion inspection, testing and repairs",
      "Pipe and structural fabrication, remediation and installation",
      "Surface preparation and protective coatings",
      "Specialist welding: hot tapping, PetroSleeve installation, golden welds and exotic materials",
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
    // [REVIEW] Tagline redrafted without the 24/7 response claim (#17); the
    // emergency-response service line below stays.
    tagline: "Registered electrical contractor for HV and LV installation, maintenance and testing.",
    intro:
      "BMC delivers Electrical and Instrumentation (E&I) services across the power, oil & gas, water, utility and renewable energy sectors. Our capabilities span greenfield construction, brownfield maintenance and sustaining capital projects, LV installations, cable systems, instrumentation, testing, commissioning and plant modifications, delivered by experienced teams committed to safety, quality and project certainty.",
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
      "Motor installation and maintenance: MCCs, VSDs, DC and AC systems",
      "PLCs, DCS, ICMS and HMI platforms",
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
    published: true,
    navDescription: "Transformer and high voltage plant maintenance",
    // [REVIEW] Client-supplied intro. The service list is inferred from that copy
    // and still needs sign-off, along with the tagline and outcome below.
    tagline: "High voltage plant maintenance, from transformers to switchyard equipment.",
    intro:
      "BMC delivers specialised High Voltage Plant Services across the power generation, transmission and distribution sectors. Supporting clients through network expansions, asset upgrades and life extension programs, our experienced teams provide transformer and switchgear installation, refurbishment, testing and maintenance services that enhance the reliability of critical electrical infrastructure.\n\n" +
      "BMC delivers comprehensive transformer workshop & site services, including refurbishment, repair, testing and end-of-life asset processing for power generation, transmission and distribution networks.",
    outcome:
      "Customers get plant returned to service with inspection, testing and refurbishment handled by one electrical team.",
    services: [
      "Transformer installation, refurbishment and repair",
      "Transformer and switchgear testing",
      "Workshop transformer rebuilds and repairs",
      "On-site transformer and switchyard works",
      "End-of-life transformer processing",
      "Bushing replacement and insulator testing",
      "High voltage plant condition assessment",
      "Pole mount and distribution transformer works",
      "Life extension and asset upgrade programs",
    ],
    heroImage: imageAsset(
      "/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop-operations.webp",
      3780,
      2521,
    ),
    gallery: [
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-inspection.webp", 2521, 3780, "Transformer inspection"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-pole-mount-transformers.webp", 3780, 2521, "Pole mount transformers"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop-operations.webp", 3780, 2521, "Transformer workshop operations"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop.webp", 3780, 2521, "Workshop transformer refurbishment"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-electrical-technician.webp", 700, 400, "Insulator inspection by an electrical technician"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-energyaustralia-bushing-replacement.webp", 322, 430, "Bushing replacement at an EnergyAustralia terminal"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-internal-inspection.webp", 3024, 4032, "Internal transformer inspection"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-insulator-bushing-testing.webp", 3024, 4032, "Insulator and bushing testing"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Oil & Gas"],
  },
  {
    slug: "testing-commissioning",
    name: "Testing and Commissioning Services",
    shortName: "T&C",
    published: true,
    navDescription: "Testing, commissioning and test result reporting",
    // [REVIEW] Client-supplied intro, kept verbatim for the tender writer —
    // including "BMC's Testing Group". "state-of-the-art voltage asset
    // protection" is flagged as possible missing words. The service list is
    // inferred from the capability statement's test menu (p.12) and still needs
    // sign-off, along with the tagline and outcome.
    tagline: "Testing and commissioning support for new and upgraded electrical assets.",
    intro:
      "BMC's Testing Group provides comprehensive testing and diagnostic services for both primary plant and secondary systems, with a focus on predictive and preventative maintenance to optimise productivity and reliability of high voltage assets. Having invested in state-of-the-art voltage asset protection during maintenance, retrofit, and refurbishment, BMC also provides commissioning and technical support for HV assets, including protection and control equipment.",
    outcome:
      "Customers get assets verified before energisation, with test results and defects captured in one handover record.",
    services: [
      "Predictive and preventative maintenance testing programs",
      "Power transformer testing: SFRA, DIRANA, DLA and winding resistance",
      "High voltage cable testing: AC and DC high potential and fault locating",
      "Rotating machine testing: ELCID, partial discharge and RSO",
      "High voltage switchboard apparatus testing",
      "Certification of HV operating equipment",
      "Protection relay programming, scheme testing and maintenance",
      "Primary and secondary injection testing",
      "Current and voltage transformer testing",
      "Circuit breaker commissioning and testing",
      "SCADA interface and metering equipment testing",
      "Battery discharge, energy measurement and instrumentation checks",
      "Earth resistance testing and fault finding",
      "Condition monitoring and test result reporting",
      "Commissioning and technical support for protection and control equipment",
    ],
    heroImage: imageAsset(
      "/assets/images/services/testing-commissioning/bmc-group-tc-test-results-review.webp",
      7277,
      4854,
    ),
    gallery: [
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-basslink-transformer-testing.webp", 2682, 3576, "Basslink transformer testing"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-technician-service-van.webp", 8181, 5457, "Testing technician on site"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-substation-panel-operation.webp", 2048, 1365, "Substation panel operation"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-arc-flash-upgrade.webp", 3024, 4032, "Arc flash upgrade works"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Water"],
  },
  {
    slug: "access-solutions",
    name: "Access Solutions",
    shortName: "Access",
    published: true,
    navDescription: "Scaffolding and rope access for shutdown and turnaround work",
    // [REVIEW] Client-supplied copy, kept verbatim for the tender writer. The
    // service list is inferred from the capability statement's access section
    // (p.13) and still needs sign-off, along with the tagline and outcome.
    tagline: "Scaffolding and specialist rope access for maintenance, shutdown and turnaround work.",
    intro:
      "BMC delivers safe, flexible and cost-effective access solutions for maintenance, construction, shutdown and turnaround activities. Our capabilities include comprehensive scaffolding services and specialist rope access solutions, enabling efficient access to complex and challenging work areas while minimising disruption to operations.\n\n" +
      "Supported by experienced, multidisciplined personnel and a strong safety culture, we provide reliable access solutions tailored to the needs of clients across the Energy and Infrastructure sectors.",
    outcome:
      "Customers get the right access method for each job, whether scaffold or rope, with disruption to operations kept to a minimum.",
    services: [
      "Scaffolding management, supervision and labour",
      "Scaffold planning, erection and dismantling",
      "Scaffold inventory, including prefabricated structures and tube and fittings",
      "Rope access inspection, maintenance and repair",
      "Rope access fabric maintenance and mechanical works",
      "Access planning and method selection",
      "Shutdown and turnaround access support",
      "Work at height on complex and restricted plant and structures",
    ],
    heroImage: imageAsset(
      "/assets/images/services/access-solutions/bmc-group-access-rope-access-team.webp",
      3508,
      2339,
    ),
    gallery: [
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-plant.webp", 3024, 4032, "Rope access maintenance on industrial plant"),
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-vessel-inspection.webp", 1080, 1080, "Internal vessel inspection by rope access"),
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-team.webp", 3508, 2339, "Rope access crew working inside a tank"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "fleet-servicing",
    name: "Fleet Servicing",
    shortName: "Fleet",
    published: true,
    navDescription: "Heavy equipment and vehicle servicing in Morwell",
    tagline: "Two decades servicing heavy fleet, now available to your equipment.",
    intro:
      "With two decades' experience servicing our internal equipment fleet, including an extensive range of heavy equipment and light vehicles, BMC is well equipped with a team of experienced mechanics ready to service your fleet from our Morwell service centre or on site.",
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
    // The hero is 2.1:1, which crops to a sliver in the compact home tile; the
    // workshop shot reads better at that shape.
    homeImage: imageAsset(
      "/assets/images/equipment/bmc-group-equipment-fleet-servicing-workshop.webp",
      2345,
      1212,
    ),
    gallery: [
      imageAsset("/assets/images/equipment/bmc-group-equipment-heavy-vehicle-servicing.webp", 8099, 5402, "Heavy vehicle servicing"),
      imageAsset("/assets/images/equipment/bmc-group-equipment-prime-mover-workshop.webp", 1017, 1407, "Prime mover workshop"),
      imageAsset("/assets/images/equipment/bmc-group-equipment-fleet-servicing-workshop.webp", 2345, 1212, "Fleet servicing workshop"),
    ],
    markets: ["Infrastructure", "Power", "Oil & Gas"],
    cta: {
      label: "Enquire about fleet servicing",
      href: mailtoHref(contact.email.serviceCentre, {
        subject: "Fleet servicing enquiry",
      }),
    },
  },
];

/** The capabilities that are built, linked and listed, in client order. */
export function publishedOnly(list: Capability[]): Capability[] {
  return list.filter((c) => c.published);
}

export const publishedCapabilities: Capability[] = publishedOnly(capabilities);

/**
 * [REVIEW] The capabilities landing page's intro and meta description, drafted
 * for client approval (#17, Q-23). See .docs/CONTENT-REVIEW.md.
 */
export const capabilitiesPage = {
  intro:
    "BMC brings together the trades, workshops and local crews that keep Victorian industry and utilities running. Explore the capabilities below to see what each team delivers, the markets it serves and recent works in the field.",
  metaDescription:
    "BMC brings together the trades, workshops and local crews that keep Victorian industry and utilities running. Explore all eight capabilities.",
};

/** The capabilities landing page. */
export const capabilitiesHref = "/capabilities/";

/** The public URL for a capability's page. */
export function capabilityHref(slug: string): string {
  return `/capabilities/${slug}/`;
}

export type CapabilityNavigationItem = {
  title: string;
  href: string;
  description: string;
};

/**
 * The capability menu list, alphabetical by name so the bar, the mobile sheet
 * and the footer column read the same way. The capabilities landing page keeps
 * the editorial order in `publishedCapabilities`.
 */
export const capabilityNavigation: CapabilityNavigationItem[] =
  publishedCapabilities
    .map((c) => ({
      title: c.name,
      href: capabilityHref(c.slug),
      description: c.navDescription,
    }))
    .sort((a, b) => a.title.localeCompare(b.title));

/**
 * The next three published capabilities after `slug` in list order, wrapping
 * around at the end and never including `slug` itself.
 */
export function relatedCapabilities(slug: string): Capability[] {
  if (!publishedCapabilities.some((c) => c.slug === slug)) return [];

  const currentIndex = publishedCapabilities.findIndex((c) => c.slug === slug);
  const count = Math.min(3, publishedCapabilities.length - 1);

  return Array.from(
    { length: count },
    (_, i) => publishedCapabilities[(currentIndex + 1 + i) % publishedCapabilities.length],
  );
}

export function getCapability(slug: string): Capability | undefined {
  return publishedCapabilities.find((c) => c.slug === slug);
}
