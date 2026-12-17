import type { IconType } from "react-icons";
import { FaHandshakeAngle, FaPeopleGroup, FaTruckFast } from "react-icons/fa6";
import { brandLine, brandName, monadelphousUrls } from "./company.ts";
import { imageAsset, type ImageAsset } from "./image-assets.ts";
import { workshopCopy } from "./claims.ts";
import { resolveCapabilityStatementUrl } from "../lib/downloads.ts";

/**
 * Central site content. Items marked [REVIEW] are placeholders or claims
 * pending client approval — see .docs/CONTENT-REVIEW.md before publishing.
 */

// Served from the site's own export, under `public/downloads/`.
const capabilityStatementUrl = resolveCapabilityStatementUrl();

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

/**
 * The five values the client supplied artwork for. Each graphic carries its own
 * rounded tile and ink, so a call site renders it as the tile itself and must
 * not wrap it in a `bg-secondary` block: that would show a grey square inside a
 * teal one. The label underneath names the value, which makes the graphic
 * decorative and its alt text empty.
 */
export const values = [
  {
    name: "Safety & Wellbeing",
    image: imageAsset(
      "/assets/brand/icons/value-safety-wellbeing.webp",
      "Safety & Wellbeing value graphic",
    ),
  },
  {
    name: "Achievement",
    image: imageAsset(
      "/assets/brand/icons/value-achievement.webp",
      "Achievement value graphic",
    ),
  },
  {
    name: "Integrity",
    image: imageAsset(
      "/assets/brand/icons/value-integrity.webp",
      "Integrity value graphic",
    ),
  },
  {
    name: "Loyalty",
    image: imageAsset(
      "/assets/brand/icons/value-loyalty.webp",
      "Loyalty value graphic",
    ),
  },
  {
    name: "Teamwork",
    image: imageAsset(
      "/assets/brand/icons/value-teamwork.webp",
      "Teamwork value graphic",
    ),
  },
] satisfies ReadonlyArray<{ name: string; image: ImageAsset }>;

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
  {
    name: "AGL",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-agl.webp", "AGL logo"),
  },
  {
    name: "Alinta Energy",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-alinta-energy.png",
      "Alinta Energy logo",
    ),
  },
  {
    name: "Amplitude Energy",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-amplitude-energy.webp",
      "Amplitude Energy logo",
    ),
  },
  {
    name: "APA Group",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-apa.svg", "APA Group logo"),
  },
  {
    name: "AusNet",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-ausnet.png", "AusNet logo"),
  },
  {
    name: "EnergyAustralia",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-energy-australia.jpg",
      "EnergyAustralia logo",
    ),
  },
  {
    name: "Esso",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-esso.png", "Esso logo"),
  },
  {
    name: "GranSolar",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-gransolar.png",
      "GranSolar logo",
    ),
  },
  {
    name: "Jemena",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-jemena.png", "Jemena logo"),
  },
  {
    name: "Lochard Energy",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-lochard-energy.svg",
      "Lochard Energy logo",
    ),
  },
  {
    name: "Origin Energy",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-origin-energy.png",
      "Origin Energy logo",
    ),
  },
  {
    name: "Potentia Energy",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-potentia-energy.webp",
      "Potentia Energy logo",
    ),
  },
  {
    name: "Powercor",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-powercor.png", "Powercor logo"),
  },
  {
    name: "Snowy Hydro",
    image: imageAsset(
      "/assets/brand/customer-logos/customer-logo-snowy-hydro.png",
      "Snowy Hydro logo",
    ),
  },
  {
    name: "Watersure",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-watersure.webp", "Watersure logo"),
  },
  {
    name: "WPA",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-wpa.webp", "WPA logo"),
  },
  {
    name: "Zenviron",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-zenviron.webp", "Zenviron logo"),
  },
  {
    name: "Zinfra",
    image: imageAsset("/assets/brand/customer-logos/customer-logo-zinfra.png", "Zinfra logo"),
  },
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
