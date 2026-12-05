import type { IconType } from "react-icons";
import { BsFillBarChartLineFill } from "react-icons/bs";
import {
  FaHandshakeAngle,
  FaHelmetSafety,
  FaPeopleGroup,
  FaTruckFast,
  FaThumbsUp,
} from "react-icons/fa6";
import { brandLine, brandName, monadelphousUrls } from "./company.ts";
import { imageAsset } from "./image-assets.ts";
import { workshopCopy } from "./claims.ts";
import { resolveCapabilityStatementUrl } from "../lib/downloads.ts";

/**
 * Central site content. Items marked [REVIEW] are placeholders or claims
 * pending client approval — see .docs/CONTENT-REVIEW.md before publishing.
 */

// Served from the R2 downloads host: the file is larger than the Pages
// per-file limit. `NEXT_PUBLIC_DOWNLOADS_BASE_URL` overrides the host, and the
// literal access here is what lets Next inline it into the static export.
const capabilityStatementUrl = resolveCapabilityStatementUrl(
  process.env.NEXT_PUBLIC_DOWNLOADS_BASE_URL,
);

export const site = {
  /** Short brand name, e.g. title suffixes and body copy. */
  name: brandName,
  /** Full brand line, for default titles and image alt text. */
  fullName: brandLine,
  description:
    "BMC helps major industry and utility customers deliver critical works safely, reliably and with confidence. Based in Morwell and backed by Monadelphous.",
  /**
   * [REVIEW] Client review item 5: name the custodians of the Gippsland region
   * instead of speaking about them generally. Gunaikurnai is the Registered
   * Aboriginal Party for most of Gippsland, including the Morwell base;
   * Bunurong covers the Mornington Peninsula, Western Port and part of
   * south-west Gippsland. "Across Gippsland" is the widest claim the pair
   * supports — do not narrow it to the Morwell site. See CONTENT-REVIEW.md.
   */
  acknowledgementOfCountry:
    "BMC acknowledges the Gunaikurnai and Bunurong peoples as the Traditional Custodians of the lands and waters on which we live and work across Gippsland, and pays its respects to their Elders past and present. We extend that respect to all Aboriginal and Torres Strait Islander peoples.",
  monadelphousUrl: monadelphousUrls.home,
  /** The bare host of the Monadelphous site, for link labels. */
  monadelphousHost: new URL(monadelphousUrls.home).host.replace(/^www\./, ""),
  capabilityStatement: capabilityStatementUrl,
};

export const navigation = {
  /** Alphabetical by title, like the capability menu. */
  company: [
    { title: "Who We Are", href: "/about/", description: "Our story, principles and values" },
    { title: "Contact Us", href: "/contact/", description: "Talk to the team that delivers" },
    { title: "How We Work", href: "/how-we-work/", description: "Safety, quality and delivery systems" },
    { title: "Community", href: "/community/", description: "Investing back into Gippsland" },
    { title: "Governance", href: "/governance/", description: "Corporate governance and integrity" },
  ].sort((a, b) => a.title.localeCompare(b.title)),
  /**
   * Flat bar links that sit to the left of the Company menu, in bar order. The
   * desktop bar reads Home, Capabilities, Projects, Careers, Company.
   */
  beforeCompany: [
    { title: "Projects", href: "/projects/" },
    { title: "Careers", href: "/careers/" },
  ] as ReadonlyArray<{ title: string; href: string }>,
  /** Flat bar links that sit to the right of the Company menu. */
  afterCompany: [] as ReadonlyArray<{ title: string; href: string }>,
  /**
   * Policy pages, shown at the end of the Company menu in the bar and the
   * mobile sheet. They stay out of `companyNavigation` because the footer
   * already carries its own privacy link beside the copyright line.
   */
  policies: [{ title: "Privacy Policy", href: "/privacy/" }],
};

/** The Company column in the mobile sheet, footer and 404 list, in reading order. */
export const companyNavigation: ReadonlyArray<{
  title: string;
  href: string;
  description?: string;
}> = [
  ...navigation.company,
  // Projects and Careers are flattened in alphabetically here, not bar order:
  // the footer column and the mobile sheet stay sorted even though the desktop
  // bar reads Projects, Careers.
  ...[...navigation.beforeCompany, ...navigation.afterCompany].sort((a, b) =>
    a.title.localeCompare(b.title),
  ),
];

export const values = [
  {
    name: "Safety & Wellbeing",
    icon: FaHelmetSafety,
  },
  {
    name: "Achievement",
    icon: BsFillBarChartLineFill,
  },
  {
    name: "Integrity",
    icon: FaHandshakeAngle,
  },
  {
    name: "Loyalty",
    icon: FaThumbsUp,
  },
  {
    name: "Teamwork",
    icon: FaPeopleGroup,
  },
] satisfies ReadonlyArray<{ name: string; icon: IconType }>;

export const guidingPrinciples = [
  {
    title: "Reliable delivery",
    copy: "We deliver what we promise.",
    icon: FaTruckFast,
  },
  {
    title: "Scaled and skilled workforce",
    copy: "We bring deep expertise and people power to even the most demanding jobs.",
    icon: FaPeopleGroup,
  },
  {
    title: "The right way",
    copy: "No shortcuts, no compromises. We're driven by strong partnerships, safe practices, integrity and high standards.",
    icon: FaHandshakeAngle,
  },
] satisfies ReadonlyArray<{ title: string; copy: string; icon: IconType }>;

export const testimonials = [
  {
    quote:
      "Ability to manage resources, schedule and quality has exceeded expectations and has been a huge contribution to the project's success.",
    attribution: "AGL", // [REVIEW] attribution approval
    context: "Project feedback",
  },
  {
    quote:
      "We can't be happier with your team's performance and are impressed by their keen attention to safety and quality.",
    attribution: "Zinfra / Jemena", // [REVIEW]
    context: "Managing Director",
  },
  {
    quote:
      "It was a hard paced project that needed absolute commitment day and night and the team did all that I expected and more.",
    attribution: "Visy", // [REVIEW]
    context: "Project feedback",
  },
];

export const customerLogos = [
  { name: "AGL", image: imageAsset("/assets/brand/customer-logos/customer-logo-agl.webp", ) },
  {
    name: "Alinta Energy",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-alinta-energy.png", ),
  },
  {
    name: "Amplitude Energy",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-amplitude-energy.webp", ),
  },
  { name: "APA Group", image: imageAsset("/assets/brand/customer-logos/customer-logo-apa.svg", ) },
  { name: "AusNet", image: imageAsset("/assets/brand/customer-logos/customer-logo-ausnet.png", ) },
  {
    name: "EnergyAustralia",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-energy-australia.jpg", ),
  },
  { name: "Esso", image: imageAsset("/assets/brand/customer-logos/customer-logo-esso.png", ) },
  { name: "GranSolar", image: imageAsset("/assets/brand/customer-logos/customer-logo-gransolar.png", ) },
  { name: "Jemena", image: imageAsset("/assets/brand/customer-logos/customer-logo-jemena.png", ) },
  {
    name: "Lochard Energy",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-lochard-energy.svg", ),
  },
  { name: "Origin Energy", image: imageAsset("/assets/brand/customer-logos/customer-logo-origin-energy.png", ) },
  {
    name: "Potentia Energy",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-potentia-energy.webp", ),
  },
  { name: "Powercor", image: imageAsset("/assets/brand/customer-logos/customer-logo-powercor.png", ) },
  { name: "Snowy Hydro", image: imageAsset("/assets/brand/customer-logos/customer-logo-snowy-hydro.png", ) },
  { name: "Watersure", image: imageAsset("/assets/brand/customer-logos/customer-logo-watersure.webp", ) },
  { name: "WPA", image: imageAsset("/assets/brand/customer-logos/customer-logo-wpa.webp", ) },
  { name: "Zenviron", image: imageAsset("/assets/brand/customer-logos/customer-logo-zenviron.webp", ) },
  { name: "Zinfra", image: imageAsset("/assets/brand/customer-logos/customer-logo-zinfra.png", ) },
];

export const howWeWork = [
  {
    title: "Understand the environment",
    copy: "We start with your operating environment, access, timing, live-plant constraints and the outcomes that matter.",
  },
  {
    title: "Plan around safety and site",
    copy: "Work is planned around safety, access windows, shutdown schedules and site conditions before anyone mobilises.",
  },
  {
    title: "Prepare in our workshops",
    copy: `Where possible, work is fabricated and staged across ${workshopCopy.capacity}, reducing site risk and interfaces.`,
  },
  {
    title: "Integrate with your systems",
    copy: "Our teams can integrate with your project, maintenance, safety and reporting systems, we work inside your environment, not around it.",
  },
  {
    title: "Improve every time",
    copy: "Lessons learned feed back into our procedures, tools and training, so every delivery is sharper than the last.",
  },
];

export const communitySponsorship = [
  "Traralgon Swimming Club",
  "Boolarra Football Netball Club",
  "Pax Hill Junior Football Club",
  "Gippsland Youth Spaces",
  "Morwell Youth Club",
  "Traralgon Railway Reservoir Conservation Reserve",
];

export const communityRelationships = [
  "South Gippsland Bass Coast Local Learning & Employment Network",
  "Tradeswomen Australia",
  "Gippsland Women in New Energy",
];
