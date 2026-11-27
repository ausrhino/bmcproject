import { imageAsset, type ImageAsset } from "./image-assets.ts";

/**
 * The markets band on the home page: the seven sectors named in the client's
 * brief, each with the one sentence its panel shows and the photograph that
 * fills the band while it is selected. Kept apart from `site.ts` so the data
 * test can import it without pulling in React icons.
 *
 * Items marked [REVIEW] are waiting on client sign-off — see
 * .docs/CONTENT-REVIEW.md before publishing.
 */

/** The company-wide line under the strip, in the client's own wording from the home page review. */
export const marketsSummary =
  "With integrated civil, electrical, mechanical and fabrication capabilities, BMC delivers end-to-end project solutions across the power, renewable energy, oil & gas and industrial sectors. Combining experienced site teams with specialist workshop capabilities, we support the delivery of critical infrastructure.";

/**
 * The band opens with no sector chosen, so it needs a photograph of its own.
 * The crew looking over a working facility reads as BMC across every sector.
 */
export const marketsBackdrop: ImageAsset = imageAsset(
  "/assets/images/general/bmc-group-team-overlooking-industrial-facility.webp",
  1791,
  1343,
);

export const markets = [
  {
    name: "Renewable Energy",
    icon: "Wind",
    // [REVIEW] Grounded in the Wooreen BESS and Fulham Solar Farm scopes.
    line: "Civil, substation HV and overhead transmission scopes on solar and battery storage projects.",
    image: imageAsset(
      "/assets/images/services/electrical-instrumentation/bmc-group-ei-wooreen-bess-installation.webp",
      2856,
      2142,
    ),
  },
  {
    name: "Power",
    icon: "Zap",
    // [REVIEW] Grounded in the AGL, Alinta, Snowy Hydro, EnergyAustralia and Origin scopes.
    line: "Maintenance, shutdowns and capital works across coal and gas generation, with HV testing and transformer refurbishment.",
    image: imageAsset(
      "/assets/images/projects/bmc-group-project-roma-power-station.webp",
      4000,
      2667,
    ),
  },
  {
    name: "Water",
    icon: "Droplets",
    // [REVIEW] Grounded in the Watersure desalination plant scope.
    line: "Fabrication, construction and ongoing mechanical and electrical maintenance at water and desalination plants.",
    image: imageAsset(
      "/assets/images/projects/bmc-group-project-6-vic-desal-plant.webp",
      1193,
      734,
    ),
  },
  {
    name: "Petrochemical",
    icon: "FlaskConical",
    // [REVIEW] No project or capability in the repo evidences this market yet;
    // the workshop pipe welding shot stands in until a facility photo exists.
    line: "Fabrication, mechanical and electrical scopes for processing and petrochemical facilities.",
    image: imageAsset(
      "/assets/images/services/fabrication/bmc-group-fabrication-egp-pipe-welding.webp",
      1272,
      1272,
    ),
  },
  {
    name: "Oil & Gas",
    icon: "Flame",
    // [REVIEW] Grounded in the Jemena EGP, Lochard Iona and APA scopes.
    line: "Pipeline welding and in-service repairs, gas plant maintenance, shutdowns and expansion works.",
    image: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-iona-gas-plant-shutdown.webp",
      2763,
      2072,
    ),
  },
  {
    name: "Infrastructure",
    icon: "Building2",
    // [REVIEW] Grounded in the APA T16 relocation and the civil capability.
    line: "Pipeline relocation and diversion, civil earthworks and underground utility works.",
    image: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-apa-works.webp",
      6145,
      4097,
    ),
  },
  {
    name: "Pulp & Paper",
    icon: "Trees",
    // [REVIEW] Only the mechanical capability and the Visy testimonial support
    // this market; the workshop assembly shot stands in until a plant photo exists.
    line: "Mechanical maintenance, shutdowns and workshop fabrication support for paper and packaging plants.",
    image: imageAsset(
      "/assets/images/services/fabrication/bmc-group-fabrication-skid-fabrication-assembly.webp",
      3024,
      4032,
    ),
  },
] as const;

export type Market = (typeof markets)[number];
