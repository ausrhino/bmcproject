/**
 * The approved claim set. Every published figure, certification and workshop
 * fact on the site is written here once and read everywhere else. Edit a claim
 * here — never in a page — and mark items still awaiting client approval
 * [REVIEW], per .docs/CONTENT-REVIEW.md.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

import { companyAddress } from "./company.ts";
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
  intakePerYear: "3-4", // [REVIEW]
  intakeWords: "three to four", // [REVIEW]
} as const;

export const audits = {
  perYear: "3-4",
  perYearWords: "three to four times per year",
  display: "3-4×",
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
export const bsiMarkAlt = `BSI Mark of Trust: ${certificationList}, AS/NZS 4801`;

/**
 * The assurance figures: the three certifications in claim-set order, then the
 * welding library. They sit in the dark band between the health and safety and
 * quality sections on How We Work, so they read as the systems that assure both
 * halves rather than as a footnote to quality. Labels reuse each standard's
 * approved scope, so the figures never introduce wording of their own.
 */
export const assuranceTiles: ReadonlyArray<{ value: string; label: string }> = [
  ...certifications.map(({ code, scope }) => ({ value: code, label: scope })),
  { value: weldingProcedures.display, label: "Welding procedures" },
];

/**
 * The client's approved HSE narrative for the How We Work page, kept here
 * rather than on the page because it names the certifications: one place still
 * decides what BMC is certified to. The standard labels are the client's own
 * wording, so they read slightly differently from the `scope` strings above
 * ("Occupational Health & Safety Management" against "Work health and safety
 * management"); both are approved, and the certification codes still match.
 */
export const safetyNarrative: readonly string[] = [
  "At BMC, no business objective takes precedence over the health and safety of our people. Our commitment to protecting our workforce, the environment and the communities in which we operate is underpinned by accredited management systems certified to ISO 45001 Occupational Health & Safety Management and ISO 14001 Environmental Management standards.",
  "These systems are embedded throughout our operations and supported by a culture of accountability, risk management and continuous improvement, enabling us to consistently deliver safe, environmentally responsible outcomes while maintaining the highest standards of operational performance.",
];

/**
 * The client's quality copy, supplied for the How We Work page and adapted
 * only so the standard and the figures are read from the claim set. It opens
 * on ISO 9001 alone because the HSE narrative above names 45001 and 14001;
 * naming them twice on one page reads as padding.
 */
export const qualityNarrative: readonly string[] = [
  `BMC maintains a Quality Management System certified to ${certifications[0].standard}. This certification underpins our commitment to quality, consistency and continuous improvement, ensuring robust governance, disciplined work practices, and the reliable delivery of high-quality outcomes for our clients.`,
  `Supporting this framework is an extensive library of more than ${weldingProcedures.count.toLocaleString("en-AU")} qualified welding procedures and processes, backed by over ${monadelphous.years} years of Monadelphous industry best practice.`,
];

/**
 * Hydrostatic testing is carried out by third-party laboratories, so the
 * claim sits against the laboratory's accreditation, never BMC's own.
 * [REVIEW] confirm the laboratory and its ISO/IEC 17025 scope before launch
 * — see .docs/CONTENT-REVIEW.md.
 */
export const hydrostaticTesting =
  "Hydrostatic testing through NATA-accredited laboratories operating to ISO/IEC 17025, with results reported independently.";

/**
 * The same claim at bullet length, for capability service lists. Kept next to
 * the sentence it is cut from so "NATA-accredited" is still written once.
 */
export const hydrostaticTestingShort =
  "Hydrostatic testing through NATA-accredited laboratories";

/**
 * A rating as it is published: the number and its unit, with the display string
 * derived, so the figure on a page cannot drift from the value approved here.
 */
const rating = (value: number, unit: string) =>
  ({ value, unit, display: `${value} ${unit}` }) as const;

/**
 * [REVIEW] Civil's largest continuous concrete pour. The capability statement
 * (p.10) records "large concrete foundations of up to 740m3 placed in one
 * continuous pour"; confirm the volume is still current and the client is
 * happy to publish a capacity figure. See .docs/CONTENT-REVIEW.md.
 */
export const civil = {
  largestPour: rating(740, "m³"),
} as const;

/**
 * [REVIEW] Rope access certification. The IRATA certificate is held by
 * Monadelphous at group level, not by BMC, so the copy says so. The capability
 * statement (p.13) certifies the parent group through the Industrial Rope
 * Access Trade Association (IRATA), and the membership number is stored below.
 * Confirm the membership is current before publishing, and see
 * .docs/CONTENT-REVIEW.md.
 */
export const ropeAccess = {
  certification: "IRATA",
  holder: "Monadelphous",
  membershipNumber: "4021/OT",
} as const;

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
    address: companyAddress,
    floorAreaSqm: 1800,
    hardstandAreaSqm: 8000,
    image: imageAsset(
      "/assets/images/locations/bmc-group-electrical-workshop-and-branch-office.webp",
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
    ),
  },
  {
    name: "Fitting & Machining Workshop",
    address: "6A McQuade Street, Morwell VIC 3840",
    floorAreaSqm: 2000,
    image: imageAsset(
      "/assets/images/locations/bmc-group-machining-and-fitting-workshop.webp",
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
  cardBody: `${workshopFacts.undercoverArea} of undercover workshop area and ${workshopFacts.hardstandArea} of hardstand and laydown, so we can prepare, fabricate and stage offsite, then deliver to site on a controlled program.`,
  contactTitle: `${workshopFacts.countWord} major workshops. ${workshopFacts.acresWord} acres.`,
  contactLead: `Our Morwell workshops let us prepare, fabricate, test and stage work before it goes to site, with local crews and the right equipment. ${workshopFacts.hardstandArea} of hardstand and laydown supports that work, so deliveries reach site on a controlled program.`,
  contactMeta: `Talk to BMC about your project: ${workshopFacts.countWordLower} major workshops on a ${workshopFacts.acres}-acre site in Morwell, Victoria, with crews ready for sites across the state and beyond.`,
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

/**
 * Delivery snapshot: the one stat strip on the landing page. Six figures —
 * local headcount, workshop count, certification, tenure, undercover area and
 * welding procedures — in the order they read in the hero.
 */
export const snapshotStats = [
  { value: headcount.display, label: `Local ${headcount.label}` },
  { value: String(workshopFacts.count), label: "Morwell workshops" },
  { value: "ISO", label: certificationCodes },
  { value: established.display, label: established.label },
  { value: workshopFacts.undercoverArea, label: "Undercover workshop area" },
  { value: weldingProcedures.display, label: "Welding procedures" },
] as const;

/** Impact callout — no on-time percentage. */
export const impactStats = [
  { value: headcount.display, label: "people employed in the Latrobe Valley" },
  { value: String(apprentices.current), label: "apprentices building local skills" },
  { value: monadelphous.peopleDisplay, label: "people across Monadelphous" },
] as const;

/** The shape of one published figure; `StatStrip` renders these. */
export type Stat = { value: string; label: string };

/**
 * The contact page's strip, under the hero: local headcount, the apprentice
 * programme today and its yearly intake, then tenure. Every value is read from
 * its claim above, so the strip cannot carry a figure the claim set does not.
 */
export const contactStats: readonly Stat[] = [
  { value: headcount.display, label: `Local ${headcount.label}` },
  { value: String(apprentices.current), label: "Apprentices today" },
  { value: apprentices.intakePerYear, label: "New apprentices each year" },
  { value: yearsDelivering.display, label: "Years of local delivery" },
];

/** The careers page's strip: local headcount, tenure, workshops and the group. */
export const careersStats: readonly Stat[] = [
  { value: headcount.display, label: `Local ${headcount.label}` },
  { value: yearsDelivering.display, label: yearsDelivering.label },
  { value: String(workshopFacts.count), label: "Morwell workshops" },
  { value: monadelphous.peopleDisplay, label: "Monadelphous network" },
];

/** Every stat strip the site publishes, in the order the guard reads them. */
export const publishedStats: ReadonlyArray<readonly Stat[]> = [
  snapshotStats,
  impactStats,
  contactStats,
  careersStats,
];

/**
 * The apprentice claim as prose. Pages that mention the programme read this
 * template rather than restating the numbers, so the figures are written once
 * and the sentence stays the same on every page.
 */
export const apprenticeCopy = {
  /** For a sentence that runs on into the phrase's own verb. */
  programme: `${apprentices.current} apprentices across the business and ${apprentices.intakePerYear} taken on each year`,
  /** e.g. "...: 16 apprentices across the business today, with three to four ...". */
  intake: `${apprentices.current} apprentices across the business today, with ${apprentices.intakeWords} new apprentices taken on each year`,
  localInvestment: `Building future skills for the Latrobe Valley and Morwell area, with ${apprentices.intakePerYear} new apprentices taken on each year.`,
} as const;

/**
 * The three cards under "Sustainable, inclusive, local" on /community/. Kept
 * here so the apprentice sentence is built from the claim above, not typed by
 * hand on the page.
 */
export const communityTiles = [
  {
    title: "Sustainability",
    copy: "Locally focused community engagement, operationally driven environmental initiatives, and improvements in how we handle energy, water, resources and waste.",
  },
  {
    title: "Diversity & inclusion",
    copy: "Equal opportunity for all people. Our workforce embraces diverse cultures, backgrounds and skillsets, supported by Indigenous Engagement, Gender Diversity and Apprenticeship programs.",
  },
  {
    title: "Local investment",
    copy: apprenticeCopy.localInvestment,
  },
] as const;

/**
 * High Voltage Plant Services ratings.
 * [REVIEW] from the client's 2026 capability statement — confirm before launch.
 *
 * The workshop range and the on-site limit are statement p.12 ("overhaul,
 * repair, and refurbish transformers from 5KVA pole mount distribution
 * transformers, up to 80MVA power transformers. Repairs and maintenance of
 * power transformers up to 600MVA are carried out on site"). The test compound
 * is statement p.5, in the HV & electrical workshop list.
 */
export const hvPlant = {
  workshopTransformerKva: rating(5, "kVA"),
  workshopTransformerMva: rating(80, "MVA"),
  onSiteTransformerMva: rating(600, "MVA"),
  testCompoundKv: rating(100, "kV"),
} as const;

/**
 * Testing and Commissioning ratings.
 * [REVIEW] from the client's 2026 capability statement, p.12: stator winding
 * dielectric loss angle and offline partial discharge are each tested "up to
 * 25kV AC power frequency".
 */
export const testing = {
  statorWindingTestKv: rating(25, "kV AC"),
} as const;
