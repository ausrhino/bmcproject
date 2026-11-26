import { imageAsset, type ImageAsset } from "@/data/image-assets";

export type Capability = {
  slug: string;
  name: string;
  shortName: string;
  index: string;
  tagline: string;
  intro: string;
  outcome: string;
  services: string[];
  heroImage: ImageAsset;
  gallery: ImageAsset[];
  markets: string[];
  cta?: { label: string; href: string };
};

export const capabilities: Capability[] = [
  {
    slug: "structural-mechanical-piping",
    name: "Structural, Mechanical & Piping",
    shortName: "SMP",
    index: "01",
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
    slug: "civil",
    name: "Civil",
    shortName: "Civil",
    index: "02",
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
    slug: "electrical-instrumentation",
    name: "Electrical & Instrumentation",
    shortName: "E&I",
    index: "03",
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
    slug: "fleet-servicing",
    name: "Fleet Servicing",
    shortName: "Fleet",
    index: "04",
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

export function getCapability(slug: string) {
  return capabilities.find((c) => c.slug === slug);
}
