import { imageAsset, type ImageAsset } from "./image-assets.ts";

export type Project = {
  client: string;
  title: string;
  location: string;
  period: string;
  market: string;
  description: string;
  image: ImageAsset;
};

/** From BMC Combined Capability Statement 2026, pp.16–18. */
export const projects: Project[] = [
  {
    client: "AGL",
    title: "Loy Yang A Electrical Services Agreement",
    location: "Latrobe Valley, VIC",
    period: "2016 – Current",
    market: "Power",
    description:
      "Mechanical, electrical and instrumentation services including HV and LV under an ongoing agreement — with 10 HV/LV RICs authorised on site, capital projects, shutdowns and rapid mobilisation for unplanned outages.",
    image: imageAsset("/assets/images/projects/bmc-group-project-loy-yang-a-electrical-services.webp", 3024, 3024),
  },
  {
    client: "Alinta Energy",
    title: "Loy Yang B Technical Labour Hire",
    location: "Latrobe Valley, VIC",
    period: "2019 – Current",
    market: "Power",
    description:
      "Experienced LV and HV trades and supervision for ongoing maintenance and outages — HV electrical maintenance and capital works across the power station and mine, HV testing and transformer refurbishments.",
    image: imageAsset("/assets/images/projects/bmc-group-project-2-loy-yang-b-tech-labour-hire.webp", 752, 430),
  },
  {
    client: "Jemena",
    title: "EGP Reversal & Expansion",
    location: "Longford VIC; Mila & Michaelgo NSW",
    period: "2025 – 2029",
    market: "Oil & Gas",
    description:
      "Awarded the project facilities' SMPE&I construction scope across all three locations — construction, fabrication, installation, inspection and testing — enabling reverse gas flow from NSW and the ACT back to Victoria.",
    image: imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-egp-pipe-welding.webp", 1272, 1272),
  },
  {
    client: "Snowy Hydro",
    title: "Valley Power Mechanical & Electrical Services",
    location: "Latrobe Valley, VIC",
    period: "2020 – 2025",
    market: "Power",
    description:
      "Fabrication, installation and HV electrical scope for the gas yard, plus lighting upgrades, EEHA audit, tank inspections and HV maintenance and testing.",
    image: imageAsset("/assets/images/projects/bmc-group-project-valley-power-mechanical-electrical.webp", 1229, 923),
  },
  {
    client: "EnergyAustralia",
    title: "220kV Bushing Replacement — Six Unit Transformers",
    location: "Jeeralang, VIC",
    period: "2025",
    market: "Power",
    description:
      "Comprehensive bushing replacement program across Jeeralang A and B Power Stations — cable bolt modification, bushing replacement, electrical testing and oil sampling, executed with precision to maintain transformer integrity.",
    image: imageAsset("/assets/images/services/high-voltage-plant-services/bmc-group-hv-plant-energyaustralia-bushing-replacement.webp", 322, 430),
  },
  {
    client: "Watersure",
    title: "Victorian Desalination Plant Ongoing Services",
    location: "Wonthaggi, VIC",
    period: "2012 – Current",
    market: "Water",
    description:
      "Over ten years on site — from initial workshop fabrication through construction and commissioning to ongoing mechanical, fabrication, structural and electrical maintenance at the 150GL/year plant.",
    image: imageAsset("/assets/images/projects/bmc-group-project-6-vic-desal-plant.webp", 1193, 734),
  },
  {
    client: "Lochard Energy",
    title: "Iona Gas Plant Maintenance, Projects & Shutdowns",
    location: "Port Campbell, VIC",
    period: "2016 – 2025",
    market: "Oil & Gas",
    description:
      "15+ years at the Iona Gas Plant supporting fluctuating resource demands and technical requirements of major shutdowns and expansion projects, alongside ongoing maintenance and stay-in-business works.",
    image: imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-iona-gas-plant-shutdown.webp", 2763, 2072),
  },
  {
    client: "APA Group",
    title: "In-Service Welding Panel",
    location: "Various, VIC",
    period: "2024 – Current",
    market: "Oil & Gas",
    description:
      "Preferred supplier for in-service welding and repair sleeve installations — hot tapping, golden welds, Type B repair sleeves and Tremco PetroSleeve installation, with yearly APA qualifications maintained.",
    image: imageAsset("/assets/images/projects/bmc-group-project-8-in-service-weld-panel.webp", 600, 471),
  },
  {
    client: "Zenviron",
    title: "Wooreen BESS Civil & Electrical Works",
    location: "Latrobe Valley, VIC",
    period: "2026",
    market: "Renewable Energy",
    description:
      "Civil and earthworks plus electrical and overhead transmission scopes for a landmark four-hour, 350MW utility-scale battery — enough to power ~230,000 homes and strengthen grid stability.",
    image: imageAsset("/assets/images/services/electrical-instrumentation/bmc-group-ei-wooreen-bess-installation.webp", 2856, 2142),
  },
  {
    client: "GranSolar",
    title: "Fulham Solar Farm BESS Project",
    location: "Fulham, VIC",
    period: "2025 – 2026",
    market: "Renewable Energy",
    description:
      "Civil and earthworks for the BESS foundation and screw piles, plus substation HV installation, for an 80MW solar farm DC-coupled with up to 128MWh of battery storage.",
    image: imageAsset("/assets/images/projects/bmc-group-project-fulham-solar-farm.webp", 862, 485),
  },
  {
    client: "APA Group",
    title: "T16 Relocation — Webster St Crossing Removal",
    location: "Dandenong, VIC",
    period: "2025 – 2026",
    market: "Infrastructure",
    description:
      "Relocation and diversion of APA's DN750 gas transmission pipeline — 300m of below-ground pipeline including stringing, welding, NDT, hydrotesting, hot tap fittings, in-service welding, tie-ins and removal of ~70m of abandoned pipeline.",
    image: imageAsset("/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-apa-works.webp", 6145, 4097),
  },
  {
    client: "Origin Energy",
    title: "Roma Power Station Electrical Maintenance",
    location: "Roma, QLD",
    period: "2023 – 2025",
    market: "Power",
    description:
      "Circuit breaker retrofit, HV generator and rotor testing, HV electrical maintenance and protection relay validation testing across generator, transformer and feeder systems.",
    image: imageAsset("/assets/images/projects/bmc-group-project-roma-power-station.webp", 4000, 2667),
  },
];

/**
 * A stable in-page anchor for a project card, so the markets strip can point
 * at the work it names instead of the whole project wall. Derived from the
 * title rather than stored, which keeps `projects` free of URL detail; the
 * data test holds titles unique so the anchors cannot collide.
 */
export function projectAnchor(title: string): string {
  return title
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
