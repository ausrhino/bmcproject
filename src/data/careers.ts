/**
 * The roles BMC hires for, grouped the way Monadelphous recruits, so a visitor
 * scans for their job title rather than for a service line. The groups are
 * written once here and read by /careers/.
 *
 * Titles come from the 2026 capability statement and the Monadelphous careers
 * trades and site management pages; the leadership roles are inferred from the
 * statement's branch and operations managers (p.23) and are marked [REVIEW].
 * See .docs/CONTENT-REVIEW.md before publishing.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

export type RoleGroup = {
  /** Heading; sentence case, no numbering. */
  title: string;
  /** One or two sentences ahead of the role list. */
  copy: string;
  /** Job titles, as people search for them. */
  roles: string[];
  /** The capability carrying the work, linked as evidence. */
  capabilitySlug?: string;
};

export const roleGroups: readonly RoleGroup[] = [
  {
    title: "Civil and earthworks",
    copy: "Local crews delivering earthworks, concrete, roads, pipelines and remediation across Victorian sites.",
    roles: [
      "Plant operators",
      "Concrete workers",
      "Steelfixers",
      "Pipelayers",
      "Polywelders",
      "Labourers and trade assistants",
    ],
    capabilitySlug: "civil",
  },
  {
    title: "Mechanical and fabrication",
    copy: "Workshop and site trades in our Morwell fabrication and machining workshops, welding structural steel, piping, tanks and equipment.",
    roles: [
      "Boilermaker welders",
      "Special class welders",
      "Mechanical fitters",
      "Pipefitters",
      "Machinists",
      "Welding and workshop supervisors",
    ],
    capabilitySlug: "structural-mechanical-piping",
  },
  {
    title: "Electrical and instrumentation",
    copy: "Industrial electrical, HV and LV work in live switchyards, power stations and gas plants, from installation through to testing and commissioning.",
    roles: [
      "Electricians",
      "HV and LV testing and commissioning technicians",
      "HV and LV RICs",
      "Instrument technicians",
      "Inlec technicians",
      "NDT technicians",
    ],
    capabilitySlug: "electrical-instrumentation",
  },
  {
    title: "Fleet and workshop",
    copy: "Heavy diesel and light vehicle mechanics keeping our own fleet and our customers' equipment on the road and on site.",
    roles: [
      "Heavy diesel mechanics",
      "Light vehicle mechanics",
      "Auto electricians",
      "Service technicians",
    ],
    capabilitySlug: "plant-equipment-servicing",
  },
  {
    // [REVIEW] Project management and project controls are inferred from the
    // statement's branch and operations managers (p.23); confirm with the client.
    title: "Project and site leadership",
    copy: "The people who plan the work, run the site and keep the client informed, from estimating through to handover.",
    roles: [
      "Project managers",
      "Project engineers",
      "Site supervisors",
      "Planners and project controls",
      "Estimators",
      "HSE advisers",
    ],
  },
] as const;

/** The lead above the role groups on /careers/. */
export const careersRolesIntro =
  "Our crews cover the full build, from earthworks to energisation. If you are trade-qualified, newly qualified or still deciding, there is a place here.\n\nAll BMC roles are advertised through Monadelphous Careers.";
