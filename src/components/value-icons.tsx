import type { ComponentType, SVGProps } from "react";

export type ValueIconComponent = ComponentType<SVGProps<SVGSVGElement>>;

const baseProps = {
  fill: "none",
  stroke: "currentColor",
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  strokeWidth: 2.6,
  viewBox: "0 0 64 64",
};

export function AchievementValueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden {...baseProps} {...props}>
      <path d="M12 50h40" />
      <path d="M18 50V35" />
      <path d="M28 50V29" />
      <path d="M38 50V22" />
      <path d="M48 50V15" />
      <path d="M16 37 46 13" />
      <path d="M39 13h7v7" />
    </svg>
  );
}

export function IntegrityValueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden {...baseProps} {...props}>
      <path d="m18 19-6 8a3 3 0 0 0 .6 4.2l4.4 3.4" />
      <path d="m46 19 6 8a3 3 0 0 1-.6 4.2L47 34.8" />
      <path d="m22 17-5 8 9 5 4-5h7l10 9-8 9-8.5-7.1-4.2 4.2a4.6 4.6 0 0 1-6.2.2L13 34.7" />
      <path d="m42 17 5 8-9 5" />
      <path d="m22 42 4.5-5.5" />
      <path d="m29 45 4.5-5.5" />
      <path d="m36 44 4-4.8" />
    </svg>
  );
}

export function LoyaltyValueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden {...baseProps} {...props}>
      <path d="M18 49V27h9l6-12a7.2 7.2 0 0 1 6.4-4H42v12h7.5a5.5 5.5 0 0 1 5.5 5.5v4a10.5 10.5 0 0 1-10.5 10.5H31l-8.5-4H18Z" />
      <path d="M10 26h8v23h-8z" />
      <path d="M42 30h8" />
      <path d="M41 37h7" />
      <path d="M39 43h6" />
      <path d="M18 27v22" />
    </svg>
  );
}

export function SafetyValueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden {...baseProps} {...props}>
      <path d="M18 31a14 14 0 0 1 28 0" />
      <path d="M15 31h34v6H15z" />
      <path d="M24 22 21.5 12" />
      <path d="M40 22 42.5 12" />
      <path d="M18 37h28" />
      <path d="M18 37v7.5a5 5 0 0 0 5 5h5.5v-5.5a3.5 3.5 0 0 1 7 0v5.5H41a5 5 0 0 0 5-5V37" />
      <path d="M21 37v-2.5" />
      <path d="M43 37v-2.5" />
    </svg>
  );
}

export function TeamworkValueIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg aria-hidden {...baseProps} {...props}>
      <circle cx="32" cy="18" r="5.5" />
      <path d="M24 50V38a8 8 0 0 1 16 0v12Z" />
      <circle cx="19" cy="23" r="4" />
      <circle cx="45" cy="23" r="4" />
      <path d="M12 49v-8a6 6 0 0 1 6-6h3" />
      <path d="M52 49v-8a6 6 0 0 0-6-6h-3" />
      <circle cx="9" cy="28" r="2.5" />
      <circle cx="55" cy="28" r="2.5" />
      <path d="M4.5 46v-3.5a4 4 0 0 1 4-4h2" />
      <path d="M59.5 46v-3.5a4 4 0 0 0-4-4h-2" />
    </svg>
  );
}
