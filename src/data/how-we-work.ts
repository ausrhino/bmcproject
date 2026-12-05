/**
 * The How We Work page's section copy in one reviewable place: the safety
 * pillars under the HSE narrative and the quality bullets under the welding
 * narrative. Both read their figures from the claim set, so this module owns
 * the wording and never a number.
 *
 * Kept free of `@/` aliases and runtime dependencies so `node --test` can load
 * it directly.
 */

import {
  Award,
  ClipboardCheck,
  Gauge,
  GraduationCap,
  Network,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { audits, hydrostaticTesting } from "./claims.ts";

export type SafetyPillar = {
  icon: LucideIcon;
  /** Card heading; sentence case, no numbering. */
  title: string;
  copy: string;
};

export type QualityBullet = {
  icon: LucideIcon;
  copy: string;
};

/** The four cards under the health, safety and environment narrative. */
export const safetyPillars: readonly SafetyPillar[] = [
  {
    icon: ShieldCheck,
    title: "Nine golden safety rules",
    copy: "Clear, non-negotiable rules applied across every site and every job.",
  },
  {
    icon: GraduationCap,
    title: "Qualified people",
    copy: "Workforce qualifications, training and site-based compliance checked before work starts.",
  },
  {
    icon: Users,
    title: "Subcontractor controls",
    copy: "Subcontractor requirements and expectations held to the same standard as our own crews.",
  },
  {
    icon: ClipboardCheck,
    title: "Independent auditing",
    copy: `Safety systems independently audited ${audits.perYearWords}.`,
  },
];

/** The four bullets under the quality and welding narrative. */
export const qualityBullets: readonly QualityBullet[] = [
  {
    icon: Award,
    copy: "Candidate welders tested under conditions replicating the actual restrictions of the work front, supervised by AS/NZS 1796 Certificate 10 qualified supervisors.",
  },
  {
    icon: Network,
    copy: "Supported by the Monadelphous Central Welding Group: technical welding support for productivity, compliance and cost.",
  },
  {
    icon: ClipboardCheck,
    copy: "Radiographic and mechanical testing performed by NATA-endorsed third parties for impartial, repeatable results.",
  },
  {
    icon: Gauge,
    copy: hydrostaticTesting,
  },
];
