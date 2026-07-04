export type Capability = {
  slug: string;
  name: string;
  shortName: string;
  index: string;
  tagline: string;
  intro: string;
  outcome: string;
  services: string[];
  heroImage: string;
  gallery: { src: string; alt: string }[];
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
    heroImage: "/assets/images/services/mechanical/bmc-group-mechanical-welding-sparks-close-up.webp",
    gallery: [
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-pipe-fabrication.webp", alt: "Pipe fabrication in the Morwell workshop" },
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-workshop-welding.webp", alt: "Workshop welding" },
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-lochard-energy-iona-gas-shutdown.webp", alt: "Iona Gas Plant shutdown works" },
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-pipe-installation-overhead-view.webp", alt: "Pipe installation, overhead view" },
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-webster-street-apa-works.webp", alt: "Webster Street APA pipeline works" },
      { src: "/assets/images/services/mechanical/bmc-group-mechanical-2402-industry-sc-32-ret.webp", alt: "Mechanical services on industrial site" },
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
    heroImage: "/assets/images/services/civil/bmc-group-civil-concrete-pour-at-dusk.webp",
    gallery: [
      { src: "/assets/images/services/civil/bmc-group-civil-excavator-site-works-victoria.webp", alt: "Excavator site works in Victoria" },
      { src: "/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp", alt: "Road crew in action" },
      { src: "/assets/images/services/civil/bmc-group-civil-pipeline-installation-victoria.webp", alt: "Pipeline installation" },
      { src: "/assets/images/services/civil/bmc-group-civil-tank-bund-construction.webp", alt: "Tank bund construction" },
      { src: "/assets/images/services/civil/bmc-group-civil-crane-lift-rural-project.webp", alt: "Crane lift on rural project" },
      { src: "/assets/images/services/civil/bmc-group-civil-reinforcement-concrete-works.webp", alt: "Reinforcement and concrete works" },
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
    heroImage: "/assets/images/services/electrical/bmc-group-electrical-substation-line-work.webp",
    gallery: [
      { src: "/assets/images/services/electrical/bmc-group-electrical-transformer-testing.webp", alt: "Transformer testing" },
      { src: "/assets/images/services/electrical/bmc-group-electrical-switchboard-installation.webp", alt: "Switchboard installation" },
      { src: "/assets/images/services/electrical/bmc-group-electrical-arc-flash-upgrade.webp", alt: "Arc flash upgrade works" },
      { src: "/assets/images/services/electrical/bmc-group-electrical-insulator-bushing-testing.webp", alt: "Insulator bushing testing" },
      { src: "/assets/images/services/electrical/bmc-group-electrical-powerline-upgrade-victoria.webp", alt: "Powerline upgrade in Victoria" },
      { src: "/assets/images/services/electrical/bmc-group-electrical-technician.webp", alt: "Electrical technician at work" },
    ],
    markets: ["Power", "Renewable Energy", "Oil & Gas", "Infrastructure"],
  },
  {
    slug: "fleet-servicing",
    name: "Fleet Servicing",
    shortName: "Fleet",
    index: "04",
    tagline: "Twenty years servicing heavy fleet — now available to your equipment.",
    intro:
      "With 20 years' experience servicing our internal equipment fleet — including an extensive range of heavy equipment and light vehicles — BMC Group is well equipped with a team of experienced mechanics ready to service your fleet from our Morwell service centre or on site.",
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
    heroImage: "/assets/images/equipment/bmc-group-plant-and-equipment-fleet.webp",
    gallery: [
      { src: "/assets/images/equipment/bmc-group-equipment-beccaseysportsphotography-1331.webp", alt: "Heavy equipment servicing" },
      { src: "/assets/images/equipment/bmc-group-equipment-picture1.webp", alt: "Fleet servicing workshop" },
      { src: "/assets/images/equipment/bmc-group-equipment-picture2.webp", alt: "Machining and fitting workshop" },
    ],
    markets: ["Infrastructure", "Power", "Oil & Gas"],
    cta: { label: "Enquire about fleet servicing", href: "/contact/" },
  },
];

export function getCapability(slug: string) {
  return capabilities.find((c) => c.slug === slug);
}
