/**
 * The markets strip on the home page: the seven sectors named in the client's
 * brief, each with the one sentence its panel shows. Kept apart from
 * `site.ts` so the data test can import it without pulling in React icons.
 *
 * Items marked [REVIEW] are waiting on client sign-off — see
 * .docs/CONTENT-REVIEW.md before publishing.
 */

/** The company-wide line under the strip, in the client's own wording from the home page review. */
export const marketsSummary =
  "With integrated civil, electrical, mechanical and fabrication capabilities, BMC delivers end-to-end project solutions across the power, renewable energy, oil & gas and industrial sectors. Combining experienced site teams with specialist workshop capabilities, we support the delivery of critical infrastructure.";

export const markets = [
  {
    name: "Renewable Energy",
    icon: "Wind",
    // [REVIEW] Grounded in the Wooreen BESS and Fulham Solar Farm scopes.
    line: "Civil, substation HV and overhead transmission scopes on solar and battery storage projects.",
  },
  {
    name: "Power",
    icon: "Zap",
    // [REVIEW] Grounded in the AGL, Alinta, Snowy Hydro, EnergyAustralia and Origin scopes.
    line: "Maintenance, shutdowns and capital works across coal and gas generation, with HV testing and transformer refurbishment.",
  },
  {
    name: "Water",
    icon: "Droplets",
    // [REVIEW] Grounded in the Watersure desalination plant scope.
    line: "Fabrication, construction and ongoing mechanical and electrical maintenance at water and desalination plants.",
  },
  {
    name: "Petrochemical",
    icon: "FlaskConical",
    // [REVIEW] No project or capability in the repo evidences this market yet.
    line: "Fabrication, mechanical and electrical scopes for processing and petrochemical facilities.",
  },
  {
    name: "Oil & Gas",
    icon: "Flame",
    // [REVIEW] Grounded in the Jemena EGP, Lochard Iona and APA scopes.
    line: "Pipeline welding and in-service repairs, gas plant maintenance, shutdowns and expansion works.",
  },
  {
    name: "Infrastructure",
    icon: "Building2",
    // [REVIEW] Grounded in the APA T16 relocation and the civil capability.
    line: "Pipeline relocation and diversion, civil earthworks and underground utility works.",
  },
  {
    name: "Pulp & Paper",
    icon: "Trees",
    // [REVIEW] Only the mechanical capability and the Visy testimonial support this market.
    line: "Mechanical maintenance, shutdowns and workshop fabrication support for paper and packaging plants.",
  },
] as const;

export type Market = (typeof markets)[number];
