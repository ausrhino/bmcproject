import {
  civil,
  hydrostaticTestingShort,
  hvPlant,
  monadelphous,
  ropeAccess,
  testing,
} from "./claims.ts";
import {
  capabilityContactIntent,
  contactAction,
  serviceLabel,
  type ContactAction,
} from "./contact.ts";
import { imageAsset, type ImageAsset } from "./image-assets.ts";
import type { MarketName } from "./markets.ts";

export type ServiceGroup = {
  /** Heading for a group of service lines, e.g. "Power transformers". */
  title: string;
  services: string[];
};

/**
 * The two shapes a capability's service menu takes, tagged so the page can
 * switch on `menu.kind` and the type system rules out setting both:
 *
 * - `list` is the flat service list, used where the statement publishes no
 *   menu.
 * - `groups` is an ordered set of named groups, used where the statement
 *   publishes a menu by asset class. The capability page renders one heading
 *   per group instead of the flat list.
 */
export type ServiceMenu =
  | { kind: "list"; services: string[] }
  | { kind: "groups"; groups: ServiceGroup[] };

/**
 * The home grid splits its capabilities into two bands: the `core` trades,
 * each taking a photograph card, and the `supporting` services, which take a
 * compact tile in the band beneath because they back the core trades rather
 * than standing beside them. Published capabilities in client order fill both.
 */
export type HomeGridPlacement = "core" | "supporting";

export type Capability = {
  slug: string;
  name: string;
  shortName: string;
  /** Only published capabilities are built, linked or listed. */
  published: boolean;
  /** Where the home grid puts the capability. See `HomeGridPlacement`. */
  featured: HomeGridPlacement;
  /** Short description for navigation, footer and menus. */
  navDescription: string;
  tagline: string;
  intro: string;
  outcome: string;
  /** The service menu, flat or grouped; a capability carries exactly one. */
  menu: ServiceMenu;
  heroImage: ImageAsset;
  /**
   * Home tile photograph, when the hero crops badly in the band's compact tile.
   * Falls back to `heroImage`, which is what the six core cards show.
   */
  homeImage?: ImageAsset;
  gallery: ImageAsset[];
  markets: MarketName[];
  /**
   * The call to action under the service list. Derived from the capability's
   * contact intent when the list is published, so a capability page never
   * chooses an inbox at the call site.
   */
  cta?: ContactAction;
};

/**
 * The single list of capabilities, in the client's order. Every place that
 * lists capabilities — navigation, footer, sitemap, related cards and the home
 * grid — derives from this list. Publishing a capability is one edit here: set
 * `published`, give it a `featured` band and one `menu` shape.
 *
 * Items marked [REVIEW] are placeholder content pending the capability content
 * tickets — see .docs/CONTENT-REVIEW.md before publishing. The service lists
 * aligned with the 2026 capability statement are pending client sign-off.
 */
export const capabilities: Capability[] = [
  {
    slug: "fabrication",
    name: "Fabrication",
    shortName: "Fabrication",
    published: true,
    featured: "core",
    navDescription: "Structural, piping, tank and vessel fabrication",
    tagline: "Workshop fabrication for structural steel, piping, tanks and pressure vessels.",
    intro:
      "BMC fabricates structural steel, piping systems, tanks, pressure vessels and complex assemblies at our Morwell workshops, in a range of materials including exotic alloys. Work is welded, assembled and tested under workshop conditions, then delivered to site on a controlled program.",
    outcome: `Our customers get workshop-controlled quality, less site time and items that arrive tested and ready to install, backed by over ${monadelphous.years} years of Monadelphous industry best practice.`,
    // [REVIEW] Service list aligned with the 2026 statement — client sign-off
    // pending; see .docs/CONTENT-REVIEW.md rows 15–16.
    menu: {
      kind: "list",
      services: [
        "Structural steel fabrication, including conveyors, chutes, pipe racks and walkways",
        "Piping systems and pipe spooling",
        "Tanks, pressure vessels and repairs",
        "Boiler panels, tube bundles and headers",
        "Gas plant and facility piping skids, fabricated, assembled and pre-commissioned",
        "Pig launchers, pig traps and liquid collectors",
        "Desalination plant pipe spooling",
        "Poly welding: extrusion, electrofusion and butt welding",
        "Welding in exotic alloys and specialist materials",
        "Non-destructive testing and heat treatment",
        hydrostaticTestingShort,
        "Workshop surface preparation and coating application",
        "A stainless only work area, quarantined against carbon steel contamination",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
      "Fabricated valve skids for the EGP Reversal and Expansion Project",
    ),
    gallery: [
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-egp-pipe-welding.webp", "EGP Reversal & Expansion Project, pipe welding"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-skid-fabrication-assembly.webp", "Skid fabrication and assembly"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-materials-control.webp", "Workshop materials control"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding-01.webp", "Workshop welding, pipe grinding"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding-02.webp", "Workshop welding, arc welding close-up"),
      imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-workshop-welding.webp", "Workshop welding, pipe spool fabrication"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "civil",
    name: "Civil",
    shortName: "Civil",
    published: true,
    featured: "core",
    navDescription: "Earthworks, concrete, roads and site remediation",
    tagline: "In-house civil capability from bulk earthworks to precision concrete.",
    intro:
      "BMC offers a broad range of in-house civil capabilities, delivered by local crews who understand Victorian sites and conditions. From bulk earthworks, non-destructive digging and in-situ concrete works through to precast concrete fabrication and installation, we deliver integrated civil scopes that keep programs moving.",
    outcome:
      "Our customers get fewer contractor interfaces, responsive local crews, and civil works sequenced around live operating environments.",
    // [REVIEW] Service list aligned with the 2026 statement — client sign-off
    // pending; see .docs/CONTENT-REVIEW.md rows 15 and 19.
    menu: {
      kind: "list",
      services: [
        "Bulk and detailed earthworks on Trimble GPS guidance",
        "Paving, roads and hardstand",
        "Drainage, swales, detention ponds and dam wall lifts",
        `Concrete construction, remediation and precast, including continuous pours of up to ${civil.largestPour.display}`,
        "Pipeline and conduit installation",
        "Site remediation and rehabilitation",
        "Hydro excavation and non-destructive digging",
        "Civil works inside live switchyards, terminal stations and gas plants, with VESI-trained crews",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/civil/bmc-group-civil-concrete-pour-at-dusk.webp",
      "BMC civil crew placing concrete during a dusk pour",
    ),
    gallery: [
      imageAsset("/assets/images/services/civil/bmc-group-civil-excavator-site-works-victoria.webp", "Webster Street APA civil works"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp", "Road crew in action"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-pipeline-installation-victoria.webp", "Pipeline installation"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-tank-bund-construction.webp", "Tank bund construction"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-crane-lift-rural-project.webp", "Crane lift on rural project"),
      imageAsset("/assets/images/services/civil/bmc-group-civil-reinforcement-concrete-works.webp", "Reinforcement and concrete works"),
    ],
    markets: ["Infrastructure", "Renewable Energy", "Power", "Water"],
  },
  {
    slug: "structural-mechanical-piping",
    name: "Structural, Mechanical & Piping",
    shortName: "SMP",
    published: true,
    featured: "core",
    navDescription: "Structural, mechanical and piping installation and maintenance",
    // [REVIEW] Tagline and outcome drafted for the SMP split (#17, REC-06);
    // awaiting client approval. The intro is the review's supplied wording.
    tagline: "Structural steel, mechanical equipment and piping for new builds and brownfield works.",
    intro:
      "BMC is a leader in the safe delivery of Structural, Mechanical and Piping (SMP) services across the power, oil & gas, utility, water and renewable energy sectors. Our capabilities span greenfield construction, brownfield maintenance and sustaining capital projects, including structural steel erection, mechanical equipment installation, piping installation and plant modifications, delivered by experienced site teams with certainty, precision and an unwavering commitment to safety.",
    outcome:
      "Our customers get coordinated site delivery across structural, mechanical and piping scopes, with less downtime and one accountable team.",
    menu: {
      kind: "list",
      services: [
        "Structural steel erection",
        "Mechanical equipment installation and overhauls",
        "Piping installation, remediation and repair",
        "Corrosion inspection, testing and repair",
        "Site corrosion repair and protective coatings",
        "In-service welding: hot tapping, Type B repair sleeves, PetroSleeve and golden welds",
        "Shutdowns and outages",
        "Plant modifications and sustaining capital works",
        "Fabric maintenance: passive fire protection, insulation and cladding",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-welding-sparks-close-up.webp",
      "Welding sparks close-up during structural, mechanical and piping works",
    ),
    gallery: [
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-welding-in-workshop.webp", "Welding in the workshop"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-overhead-welding.webp", "Overhead welding"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-iona-gas-plant-shutdown.webp", "Iona Gas Plant shutdown works"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-pipeline-relocation.webp", "Webster Street APA pipeline relocation"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-apa-works.webp", "Webster Street APA pipeline works"),
      imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-franna-crane-operator.webp", "Franna crane operator"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Pulp & Paper"],
  },
  {
    slug: "electrical-instrumentation",
    name: "Electrical & Instrumentation",
    shortName: "E&I",
    published: true,
    featured: "core",
    navDescription: "HV/LV installation, maintenance and testing",
    // [REVIEW] Tagline redrafted without the 24/7 response claim (#17); the
    // emergency-response service line below stays.
    tagline: "Registered electrical contractor for HV and LV installation, maintenance and testing.",
    intro:
      "BMC delivers Electrical and Instrumentation (E&I) services across the power, oil & gas, water, utility and renewable energy sectors. Our capabilities span greenfield construction, brownfield maintenance and sustaining capital projects, LV installations, cable systems, instrumentation, testing, commissioning and plant modifications, delivered by experienced teams committed to safety, quality and project certainty.",
    outcome:
      "Our customers get faster response to failures, safer outage and shutdown execution, and one accountable partner across HV, LV and instrumentation.",
    menu: {
      kind: "list",
      services: [
        "Industrial electrical installations, maintenance, fault finding and repairs",
        "Outage and shutdown works",
        "HV and LV electrical inspections",
        "HV cable trenching, installation, termination, repairs and testing",
        "Cable joining of LV and HV cables, including rubber flexibles, XLPE and armoured, with XLPE to PILC HV transitions",
        "Fire and gas protection systems",
        "HVAC systems",
        "Lighting installation, upgrades and site routines",
        "Instrumentation installation and maintenance",
        "Hazardous area wiring installations, inspections and repair",
        "Emergency response to electrical failures of infrastructure, plant and equipment",
        "Motor installation and maintenance: MCCs, VSDs, DC and AC systems",
        "PLCs, DCS, ICMS and HMI platforms",
        "Registered electrical contractor, approved High Voltage Distribution Networks contractor and VicRoads Assets contractor",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/electrical-instrumentation/bmc-group-ei-substation-line-work.webp",
      "Electrical and instrumentation crew working on substation lines",
    ),
    gallery: [
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-industrial-cable-installation.webp", "Industrial electrical installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-switchboard-installation.webp", "Switchboard installation"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-arc-flash-upgrade.webp", "Arc flash upgrade works"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-wooreen-bess-switchgear.webp", "BESS switchgear installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-transmission-line-installation.webp", "Transmission line installation"),
      imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-cable-tray-installation.webp", "Cable tray installation"),
    ],
    markets: ["Power", "Renewable Energy", "Oil & Gas", "Infrastructure"],
  },
  {
    slug: "high-voltage-plant-services",
    name: "High Voltage Plant Services",
    shortName: "HV Plant",
    published: true,
    featured: "core",
    navDescription: "Transformer and high voltage plant maintenance",
    // [REVIEW] Client-supplied intro, kept verbatim. The service list follows
    // the 2026 capability statement's high voltage plant section (p.11) and
    // adds the transformer ranges from p.12 and the test compound from p.5.
    // The transformer ranges are read from the claim set.
    tagline: "High voltage plant maintenance, from transformers to switchyard equipment.",
    intro:
      "BMC delivers specialised High Voltage Plant Services across the power generation, transmission and distribution sectors. Supporting clients through network expansions, asset upgrades and life extension programs, our experienced teams provide transformer and switchgear installation, refurbishment, testing and maintenance services that enhance the reliability of critical electrical infrastructure.\n\n" +
      "BMC delivers comprehensive transformer workshop & site services, including refurbishment, repair, testing and end-of-life asset processing for power generation, transmission and distribution networks.",
    outcome:
      "Our customers get plant returned to service with inspection, testing and refurbishment handled by one electrical team.",
    menu: {
      kind: "list",
      services: [
        "Transformer installation, refurbishment and repair",
        `Transformers from ${hvPlant.workshopTransformerKva.display} pole mount distribution units to ${hvPlant.workshopTransformerMva.display} power transformers`,
        `On-site power transformer repairs and maintenance up to ${hvPlant.onSiteTransformerMva.display}`,
        "Transformer oil regeneration",
        "On-load tap changer repairs and overhaul",
        "Workshop transformer rebuilds and repairs",
        "On-site transformer and switchyard works",
        "SF6 gas insulated switchgear and switchyard maintenance, storage and handling",
        "HV switchgear, transformer and protection equipment installation",
        "HV maintenance and installation of field equipment",
        "Progressive HV and MV switchgear retrofit, avoiding asset replacement and operator retraining",
        "HV terminations and splicing for fault repair and new installations",
        "Routine maintenance of transmission and distribution assets",
        "Repair and overhaul of major serviceable components",
        "End-of-life transformer processing",
        "Bushing replacement and insulator testing",
        "High voltage plant condition assessment",
        `HV test compound and ${hvPlant.testCompoundKv.display} test facilities at Morwell`,
        "Life extension and asset upgrade programs",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop-operations.webp",
      "High-voltage transformer work in the BMC workshop",
    ),
    gallery: [
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-inspection.webp", "Transformer inspection"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-pole-mount-transformers.webp", "Pole mount transformers"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop-operations.webp", "Transformer workshop operations"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-workshop.webp", "Workshop transformer refurbishment"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-electrical-technician.webp", "Insulator inspection by an electrical technician"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-energyaustralia-bushing-replacement.webp", "Bushing replacement at an EnergyAustralia terminal"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-transformer-internal-inspection.webp", "Internal transformer inspection"),
      imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-insulator-bushing-testing.webp", "Insulator and bushing testing"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Oil & Gas"],
  },
  {
    slug: "testing-commissioning",
    name: "Testing and Commissioning Services",
    shortName: "T&C",
    published: true,
    featured: "core",
    navDescription: "Testing, commissioning and test result reporting",
    // [REVIEW] Client-supplied intro, kept verbatim for the tender writer —
    // including "BMC's Testing Group". "state-of-the-art voltage asset
    // protection" is flagged as possible missing words. The opening paragraph
    // is also the page's meta description, so it stays first and unchanged.
    // The two paragraphs after it are ours, drawn from the statement's testing
    // section (p.12), the test compound rating (p.5) and the project records;
    // they are pending client sign-off. The menu below is the capability
    // statement's own testing section (p.12), grouped by asset class so the
    // groups render as headings on the page.
    tagline: "Testing and commissioning support for new and upgraded electrical assets.",
    intro:
      "BMC's Testing Group provides comprehensive testing and diagnostic services for both primary plant and secondary systems, with a focus on predictive and preventative maintenance to optimise productivity and reliability of high voltage assets. Having invested in state-of-the-art voltage asset protection during maintenance, retrofit, and refurbishment, BMC also provides commissioning and technical support for HV assets, including protection and control equipment.\n\n" +
      `That covers both the plant that carries the power and the systems that control it: power transformers and bushings, high voltage cables, rotating machines, switchboards and circuit breakers, and the protection, metering, SCADA and instrumentation behind them. Testing runs from our Morwell workshop and ${hvPlant.testCompoundKv.display} test compound and onto site through shutdowns, outages and commissioning programs.\n\n` +
      "Work follows the asset through its life: acceptance testing on new and upgraded plant, diagnostic testing before maintenance or life extension, and re-testing after repair, retrofit or refurbishment. Recent work includes Basslink transformer testing, bushing replacement and electrical testing at EnergyAustralia's Jeeralang stations, and generator and rotor testing for Origin.",
    outcome:
      "Our customers get assets verified before energisation, with test results and defects captured in one handover record.",
    // The grouped menu replaces the flat list: the tagged `groups` shape, so
    // the page renders these groups as headings.
    menu: {
      kind: "groups",
      groups: [
        {
          title: "Power transformers",
          services: [
            "Sweep frequency response analysis (SFRA)",
            "Dielectric response analysis (DIRANA)",
            "Winding dielectric loss angle (DLA)",
            "HV bushing dielectric loss angle (DLA)",
            "Winding insulation resistance and polarisation index",
            "Winding resistance through taps, HV",
            "Low voltage impedance",
            "Low voltage no-load loss",
            "Separate source and single phase excitation through taps",
            "Surge arrestor insulation resistance and DLA",
            "Winding and oil temperature indicator calibration",
            "Auxiliary controls and visual inspection",
            "Condition monitoring report",
          ],
        },
        {
          title: "High voltage cables",
          services: [
            "Insulation resistance",
            "AC high potential, power frequency and VLF",
            "DC high potential",
            "Fault locating",
          ],
        },
        {
          title: "Rotating machines",
          services: [
            "Stator core: ELCID and ring flux with thermography",
            "Stator winding: insulation resistance and polarisation index",
            `Stator winding: dielectric loss angle up to ${testing.statorWindingTestKv.display}`,
            `Stator winding: offline partial discharge up to ${testing.statorWindingTestKv.display}`,
            "Stator winding: DC resistance, and AC and DC high potential",
            "Rotor winding: recurrent surge oscillograph (RSO), offline at standstill or speed",
            "Rotor winding: insulation resistance, resistance, impedance and AC high potential",
            "Rotor winding: pole balance",
          ],
        },
        {
          title: "Switchboard and apparatus",
          services: [
            "High voltage testing of switchboard apparatus",
            "Certification of HV operating equipment",
            "Ductor testing",
            "Circuit breaker commissioning and testing",
          ],
        },
        {
          title: "Secondary systems and protection",
          services: [
            "Protection relay programming and scheme testing",
            "Protection relay maintenance",
            "Primary and secondary injection",
            "Current and voltage transformer testing",
            "Insulation resistance testing",
            "SCADA interface testing",
            "Metering equipment commissioning and testing",
            "On-load measurement of current and voltage",
            "Earth resistance testing and fault finding",
            "Battery discharge and energy measurement",
            "Instrumentation functionality and calibration",
          ],
        },
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/testing-commissioning/bmc-group-tc-test-results-review.webp",
      "Testing and commissioning technicians reviewing test results",
    ),
    gallery: [
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-basslink-transformer-testing.webp", "Basslink transformer testing"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-technician-service-van.webp", "Testing technician on site"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-substation-panel-operation.webp", "Substation panel operation"),
      imageAsset("/assets/images/services/testing-commissioning/bmc-group-tc-arc-flash-upgrade.webp", "Arc flash upgrade works"),
    ],
    markets: ["Power", "Renewable Energy", "Infrastructure", "Water"],
  },
  {
    slug: "access-solutions",
    name: "Access Solutions",
    shortName: "Access",
    published: true,
    featured: "supporting",
    navDescription: "Scaffolding and rope access for shutdown and turnaround work",
    // [REVIEW] Client-supplied copy, kept verbatim for the tender writer. The
    // service list is inferred from the capability statement's access section
    // (p.13) and still needs sign-off, along with the tagline and outcome.
    tagline: "Scaffolding and specialist rope access for maintenance, shutdown and turnaround work.",
    intro:
      "BMC delivers safe, flexible and cost-effective access solutions for maintenance, construction, shutdown and turnaround activities. Our capabilities include comprehensive scaffolding services and specialist rope access solutions, enabling efficient access to complex and challenging work areas while minimising disruption to operations.\n\n" +
      "Supported by experienced, multidisciplined personnel and a strong safety culture, we provide reliable access solutions tailored to the needs of clients across the Energy and Infrastructure sectors.",
    outcome:
      "Our customers get the right access method for each job, whether scaffold or rope, with disruption to operations kept to a minimum.",
    menu: {
      kind: "list",
      services: [
        "Scaffolding management, supervision and labour",
        "Scaffold planning, erection and dismantling",
        "Scaffold inventory, including prefabricated structures and tube and fittings",
        "Rope access inspection, maintenance and repair",
        "Rope access fabric maintenance and mechanical works",
        "Access planning and method selection",
        "Shutdown and turnaround access support",
        "Work at height on complex and restricted plant and structures",
        `IRATA certified rope access, under ${ropeAccess.holder}'s membership ${ropeAccess.membershipNumber}`,
      ],
    },
    heroImage: imageAsset(
      "/assets/images/services/access-solutions/bmc-group-access-rope-access-team.webp",
      "BMC rope access crew working inside a tank",
    ),
    gallery: [
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-plant.webp", "Rope access maintenance on industrial plant"),
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-vessel-inspection.webp", "Internal vessel inspection by rope access"),
      imageAsset("/assets/images/services/access-solutions/bmc-group-access-rope-access-team.webp", "Rope access crew working inside a tank"),
    ],
    markets: ["Oil & Gas", "Power", "Water", "Infrastructure"],
  },
  {
    slug: "plant-equipment-servicing",
    name: "Plant & Equipment Servicing",
    shortName: "plant and equipment",
    published: true,
    featured: "supporting",
    navDescription: "Heavy equipment and vehicle servicing in Morwell",
    tagline: "Two decades servicing heavy fleet, now available to your equipment.",
    intro:
      "With two decades' experience servicing our internal equipment fleet, including an extensive range of heavy equipment and light vehicles, BMC is well equipped with a team of experienced mechanics ready to service your fleet from our Morwell service centre or on site.",
    outcome:
      "Our customers get their fleet back in service faster, with diagnostics, breakdown response and structural repairs handled by one local team.",
    // [REVIEW] Service list aligned with the 2026 statement — client sign-off
    // pending; see .docs/CONTENT-REVIEW.md row 15.
    menu: {
      kind: "list",
      services: [
        "Fleet vehicle management",
        "Scheduled logbook servicing",
        "Onsite servicing, diagnostics and breakdown repair",
        "Prime mover, truck and trailer servicing and repair, including Asian, European and USA trucks",
        "Trailer repairs by qualified welders",
        "Earthmoving equipment servicing and repair",
        "Site pick-up and delivery of heavy earthmoving equipment",
        "Suspension repairs and maintenance",
        "Engine rebuilds and replacement",
        "Hydraulics",
        "Auto electrical services",
        "Modifications and fabrication",
        "Structural repairs and hard facing",
        "Air-conditioning re-gassing services",
      ],
    },
    heroImage: imageAsset(
      "/assets/images/equipment/bmc-group-plant-and-equipment-fleet.webp",
      "BMC plant and equipment fleet at the Morwell workshop",
    ),
    // The hero is 2.1:1, which crops to a sliver in the compact home tile; the
    // workshop shot reads better at that shape.
    homeImage: imageAsset(
      "/assets/images/equipment/bmc-group-equipment-fleet-servicing-workshop.webp",
      "Plant and equipment being serviced in the BMC workshop",
    ),
    // The heavy-vehicle servicing shot was withdrawn (consent removed by the
    // person in it) — do not restore it or re-crop it.
    gallery: [
      imageAsset("/assets/images/equipment/bmc-group-equipment-prime-mover-workshop.webp", "Prime mover workshop"),
      imageAsset("/assets/images/equipment/bmc-group-equipment-fleet-servicing-workshop.webp", "Plant and equipment servicing workshop"),
    ],
    markets: ["Infrastructure", "Power", "Oil & Gas"],
  },
];

export type RetiredCapability = {
  /** A slug that was published once and still has incoming links. */
  slug: string;
  /** The current slug that carries the same capability. */
  replacedBy: string;
};

/**
 * Slugs this site has published and then moved. A slug is stable once
 * published: renaming a capability adds a permanent redirect rather than
 * orphaning bookmarks, emailed links and search results. `public/_redirects`
 * carries both slash forms, and `src/lib/redirects.test.ts` fails if any entry
 * here is left without one.
 */
export const retiredCapabilities: readonly RetiredCapability[] = [
  { slug: "fleet-servicing", replacedBy: "plant-equipment-servicing" },
];

/**
 * Every service line a capability publishes, in the order its page shows them:
 * the flat list as-is, or each group's lines appended in group order. Structured
 * data and `llms.txt` both describe the capability line by line, so they read
 * this rather than each deciding how a grouped menu flattens.
 */
export function serviceLines(menu: ServiceMenu): string[] {
  return menu.kind === "list" ? menu.services : menu.groups.flatMap((group) => group.services);
}

/**
 * The capabilities that are built, linked and listed, in client order. Each
 * one carries the call to action its contact intent resolves to; the service
 * capabilities only get one because that intent writes to the service centre
 * inbox, where every other capability opens the contact page instead.
 */
export function publishedOnly(list: Capability[]): Capability[] {
  return list
    .filter((c) => c.published)
    .map((c) =>
      capabilityContactIntent(c.slug) === "service"
        ? {
            ...c,
            cta: {
              ...contactAction("service"),
              label: serviceLabel(c.shortName),
            },
          }
        : c,
    );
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
