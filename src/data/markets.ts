import { imageAsset, type ImageAsset } from "./image-assets.ts";
import { projectAnchor, projects } from "./projects.ts";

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
      "BMC team overlooking an industrial facility",
    );

export const markets = [
  {
    name: "Renewable Energy",
    icon: "Wind",
    // [REVIEW] Grounded in the Wooreen BESS and Fulham Solar Farm scopes.
    line: "Civil, substation HV and overhead transmission scopes on solar and battery storage projects.",
    image: imageAsset(
      "/assets/images/services/electrical-instrumentation/bmc-group-ei-wooreen-bess-installation.webp",
      "Electrical installation at the Wooreen battery energy storage system",
    ),
  },
  {
    name: "Power",
    icon: "Zap",
    // [REVIEW] Grounded in the AGL, Alinta, Snowy Hydro, EnergyAustralia and Origin scopes.
    line: "Maintenance, shutdowns and capital works across coal and gas generation, with HV testing and transformer refurbishment.",
    image: imageAsset(
      "/assets/images/projects/bmc-group-project-roma-power-station.webp",
      "Roma Power Station electrical maintenance works",
    ),
  },
  {
    name: "Water",
    icon: "Droplets",
    // [REVIEW] Grounded in the Watersure desalination plant scope.
    line: "Fabrication, construction and ongoing mechanical and electrical maintenance at water and desalination plants.",
    image: imageAsset(
      "/assets/images/projects/bmc-group-project-6-vic-desal-plant.webp",
      "Works at the Victorian Desalination Plant",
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
      "Workshop pipe welding for the EGP project",
    ),
  },
  {
    name: "Oil & Gas",
    icon: "Flame",
    // [REVIEW] Grounded in the Jemena EGP, Lochard Iona and APA scopes.
    line: "Pipeline welding and in-service repairs, gas plant maintenance, shutdowns and expansion works.",
    image: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-iona-gas-plant-shutdown.webp",
      "Shutdown works at the Iona Gas Plant",
    ),
  },
  {
    name: "Infrastructure",
    icon: "Building2",
    // [REVIEW] Grounded in the APA T16 relocation and the civil capability.
    line: "Pipeline relocation and diversion, civil earthworks and underground utility works.",
    image: imageAsset(
      "/assets/images/services/structural-mechanical-piping/bmc-group-smp-webster-street-apa-works.webp",
      "APA pipeline relocation works at Webster Street",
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
      "Skid fabrication and assembly in the BMC workshop",
    ),
  },
] as const;

export type Market = (typeof markets)[number];

/** The market names, as a type every module keys against. */
export type MarketName = Market["name"];

/** A project link under a market's line: the work that proves the sector. */
export type MarketProof = {
  client: string;
  title: string;
  href: string;
};

/** How many projects one market's panel links before it stops proving. */
const PROOF_LIMIT = 3;

/**
 * The projects filed under `market`, newest first in the projects list, as the
 * links its panel shows. A sector with no filed work gets an empty list and the
 * panel leaves the line to stand alone.
 */
export function marketProof(market: MarketName): MarketProof[] {
  return projects
    .filter((project) => project.market === market)
    .slice(0, PROOF_LIMIT)
    .map((project) => ({
      client: project.client,
      title: project.title,
      href: `/projects/#${projectAnchor(project.title)}`,
    }));
}

/** One market with the proof its panel shows. */
export type MarketSector = Market & { proof: MarketProof[] };

/** The seven sectors in the order the band shows them, each with its proof. */
export const marketSectors: MarketSector[] = markets.map((market) => ({
  ...market,
  proof: marketProof(market.name),
}));
