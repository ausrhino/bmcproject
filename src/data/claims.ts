/**
 * The approved claim set. Every published figure, certification and workshop
 * fact on the site is written here once and read everywhere else. Edit a claim
 * here — never in a page — and mark items still awaiting client approval
 * [REVIEW], per .docs/CONTENT-REVIEW.md.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

import { imageAsset, type ImageAsset } from "./image-assets.ts";

export const headcount = {
  count: 180,
  display: "180+",
  label: "people",
} as const;

export const established = {
  year: 2003,
  display: "2003",
  label: "Established",
} as const;

export const yearsDelivering = {
  count: 20,
  display: "20+",
  label: "Years delivering",
} as const;

export const monadelphous = {
  years: 50,
  yearsDisplay: "50+",
  people: 9000,
  peopleDisplay: "9,000+",
} as const;

export const weldingProcedures = {
  count: 2100,
  display: "2,100+",
} as const;

export const apprentices = {
  current: 16, // [REVIEW] confirm current numbers
  intakePerYear: "3–4", // [REVIEW]
  intakeWords: "three to four", // [REVIEW]
} as const;

export const audits = {
  perYear: "3–4",
  perYearWords: "three to four times per year",
  display: "3–4×",
} as const;

export type Certification = {
  /** Short code used in lists and summaries. */
  code: string;
  /** Standard as it appears on the certificate. */
  standard: string;
  /** What the standard covers. */
  scope: string;
};

export const certifications: readonly Certification[] = [
  { code: "ISO 9001", standard: "ISO 9001:2015", scope: "Quality management" },
  { code: "ISO 14001", standard: "ISO 14001", scope: "Environmental management" },
  { code: "ISO 45001", standard: "ISO 45001", scope: "Work health and safety management" },
];

const certificationCodeList = certifications.map((certification) => certification.code);

const listInProse = (items: readonly string[]) =>
  `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

/** e.g. "ISO 9001, ISO 14001 and ISO 45001". */
export const certificationList = listInProse(certificationCodeList);

/** e.g. "ISO 9001:2015, ISO 14001 and ISO 45001", each standard named once. */
export const certificationStandardList = listInProse(
  certifications.map((certification) => certification.standard),
);

/** e.g. "9001 · 14001 · 45001", for the compact ISO tile. */
export const certificationCodes = certificationCodeList
  .map((code) => code.replace(/^ISO /, ""))
  .join(" · ");

/** The footer/contact BSI mark physically shows AS/NZS 4801 as well. */
export const bsiMarkAlt = `BSI Mark of Trust — ${certificationList}, AS/NZS 4801`;

export type Workshop = {
  name: string;
  address: string;
  floorAreaSqm: number;
  hardstandAreaSqm?: number;
  /** What this site calls its external area; defaults to "Hardstand". */
  hardstandLabel?: string;
  image: ImageAsset;
};

/**
 * The three Morwell workshops. Areas are stored as numbers so totals and
 * display strings are derived, never restated by hand.
 */
export const workshops: readonly Workshop[] = [
  {
    name: "Electrical Workshop & Branch Office",
    address: "6 Minchington Road, Morwell VIC 3840",
    floorAreaSqm: 1800,
    hardstandAreaSqm: 8000,
    image: imageAsset(
      "/assets/images/locations/bmc-group-electrical-workshop-and-branch-office.webp",
      1234,
      908,
    ),
  },
  {
    name: "Fabrication & Mechanical Workshop",
    address: "5 McQuade Street, Morwell VIC 3840",
    floorAreaSqm: 3100,
    hardstandAreaSqm: 6000,
    hardstandLabel: "Laydown",
    image: imageAsset(
      "/assets/images/locations/bmc-group-fabrication-and-mechanical-workshop.webp",
      3072,
      2304,
    ),
  },
  {
    name: "Fitting & Machining Workshop",
    address: "6A McQuade Street, Morwell VIC 3840",
    floorAreaSqm: 2000,
    image: imageAsset(
      "/assets/images/locations/bmc-group-machining-and-fitting-workshop.webp",
      7898,
      5268,
    ),
  },
];

const formatArea = (squareMetres: number) =>
  `${new Intl.NumberFormat("en-AU").format(squareMetres)} m²`;

const countWords = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
] as const;

const countWord = countWords[workshops.length] ?? String(workshops.length);
const undercoverAreaSqm = workshops.reduce(
  (total, workshop) => total + workshop.floorAreaSqm,
  0,
);
const hardstandAreaSqm = workshops.reduce(
  (total, workshop) => total + (workshop.hardstandAreaSqm ?? 0),
  0,
);

export const workshopFacts = {
  count: workshops.length,
  countWord,
  countWordLower: countWord.toLowerCase(),
  /** Supplied site area; not the sum of the building footprints. */
  acres: 13,
  acresWord: "Thirteen",
  undercoverAreaSqm,
  undercoverArea: formatArea(undercoverAreaSqm),
  hardstandAreaSqm,
  hardstandArea: formatArea(hardstandAreaSqm),
} as const;

/**
 * Ready-made copy built from the facts above. Use these instead of writing
 * "13 acres of workshops" — acreage describes the site, while 6,900 m² is the
 * undercover workshop area.
 */
export const workshopCopy = {
  count: `${workshopFacts.countWordLower} Morwell workshops`,
  capacity: `${workshopFacts.countWordLower} Morwell workshops on a ${workshopFacts.acres}-acre site, with ${workshopFacts.undercoverArea} of undercover workshop area and ${workshopFacts.hardstandArea} of hardstand and laydown`,
  heading: `${workshopFacts.countWord} Morwell workshops on a ${workshopFacts.acres}-acre site`,
  cardBody: `${workshopFacts.undercoverArea} of undercover workshop area and ${workshopFacts.hardstandArea} of hardstand and laydown — prepare, fabricate and stage offsite, then deliver to site on a controlled program.`,
  contactTitle: `${workshopFacts.countWord} major workshops. ${workshopFacts.acresWord} acres. One postcode.`,
  contactLead: `${workshopFacts.hardstandArea} of hardstand and laydown lets BMC prepare and transport items to site as required, on a controlled and managed delivery program.`,
  contactMeta: `Talk to BMC Group about your project — ${workshopFacts.countWordLower} major workshops on a ${workshopFacts.acres}-acre site in Morwell, Victoria, with crews ready for sites across the state and beyond.`,
} as const;

export function workshopSpecs(
  workshop: Workshop,
): Array<{ label: string; value: string }> {
  const specs = [{ label: "Workshop", value: formatArea(workshop.floorAreaSqm) }];

  if (workshop.hardstandAreaSqm) {
    specs.push({
      label: workshop.hardstandLabel ?? "Hardstand",
      value: formatArea(workshop.hardstandAreaSqm),
    });
  }

  return specs;
}

export type ProofBarItem = {
  value: string;
  label: string;
  /** Animated counting is only meaningful for numeric figures. */
  animate: boolean;
};

export type OptionalProofFigures = {
  fleetSize: string | null;
  majorOutagesPerYear: string | null;
  peakWorkforce: string | null;
};

/** Requested in #12. Nulls are left out, never shown as placeholders. */
export const optionalProofFigures: OptionalProofFigures = {
  fleetSize: null,
  majorOutagesPerYear: null,
  peakWorkforce: null,
};

export function buildProofBar(
  figures: Partial<OptionalProofFigures> = optionalProofFigures,
): ProofBarItem[] {
  const defaults: ProofBarItem[] = [
    { value: established.display, label: established.label, animate: false },
    {
      value: workshopFacts.undercoverArea,
      label: "Undercover workshop area",
      animate: true,
    },
    {
      value: weldingProcedures.display,
      label: "Welding procedures",
      animate: true,
    },
  ];

  const supplied: Array<ProofBarItem | null> = [
    figures.fleetSize
      ? { value: figures.fleetSize, label: "Fleet size", animate: true }
      : null,
    figures.majorOutagesPerYear
      ? {
          value: figures.majorOutagesPerYear,
          label: "Major outages / year",
          animate: true,
        }
      : null,
    figures.peakWorkforce
      ? { value: figures.peakWorkforce, label: "Peak workforce", animate: true }
      : null,
  ];

  return [
    ...defaults,
    ...supplied.filter((item): item is ProofBarItem => item !== null),
  ];
}

/** Delivery snapshot: headcount, workshop count and the compact ISO tile. */
export const snapshotStats = [
  { value: headcount.display, label: `Local ${headcount.label}` },
  { value: String(workshopFacts.count), label: "Morwell workshops" },
  { value: "ISO", label: certificationCodes },
] as const;

/** Impact callout — no on-time percentage. */
export const impactStats = [
  { value: headcount.display, label: "people employed in the Latrobe Valley" },
  { value: String(apprentices.current), label: "apprentices building local skills" },
  { value: monadelphous.peopleDisplay, label: "people across the Monadelphous Group" },
] as const;
