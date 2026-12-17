import * as React from "react";
import NextLink from "next/link";
import { cva, type VariantProps } from "class-variance-authority";

import {
  buttonVariants,
  type ButtonSize,
  type ButtonVariant,
} from "@/components/ui/button";
import { MOTION } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The one link treatment.
 *
 * Text links use the contrast-safe teal; navigation links take the teal cue
 * on hover and on the current page; quiet links stay muted until hover; plain
 * links are for logos. Every variant carries the same focus ring and the one
 * documented transition, so keyboard focus is visible on white and on `.dark`
 * sections.
 *
 * The variant strings are exported as a record as well as built into the `cva`
 * table, so a rule about a link treatment (the nav row's type size, the teal
 * hover cue on the current page) is asserted against the class a visitor gets
 * rather than the file's formatting.
 */
export const linkVariantClasses = {
  text: "inline-flex items-center gap-1.5 rounded-sm text-sm font-medium text-link underline-offset-4 hover:underline",
  inline:
    "rounded-sm font-medium text-link underline-offset-4 hover:underline",
  nav: "inline-flex h-9 items-center whitespace-nowrap rounded-md px-4 text-lg font-medium text-foreground hover:text-link aria-[current=page]:text-link aria-expanded:text-link",
  quiet: "text-sm text-muted-foreground hover:text-link",
  plain: "inline-flex rounded-sm hover:opacity-80",
  card: "group block rounded-xl",
} as const;

const linkVariants = cva(
  `outline-none ${MOTION} focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`,
  {
    variants: {
      variant: linkVariantClasses,
    },
    defaultVariants: {
      variant: "text",
    },
  },
);

/** The single arrow glyph. Decorative; the link says what it does in text. */
function LinkArrow({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        `${MOTION} group-hover:translate-x-0.5`,
        className,
      )}
    >
      →
    </span>
  );
}

type LinkVariant = NonNullable<VariantProps<typeof linkVariants>["variant"]>;

type ActionLinkProps = Omit<
  React.AnchorHTMLAttributes<HTMLAnchorElement>,
  "href" | "children" | "className"
> & {
  href: string;
  children: React.ReactNode;
  /** Button variants render the button primitive; the rest render a text link. */
  variant?: ButtonVariant | LinkVariant;
  /** Button padding scale. Ignored by text-link variants. */
  size?: ButtonSize;
  /** Append the one arrow glyph after the label. */
  arrow?: boolean;
  /** Open in a new tab and announce it to screen readers. */
  newTab?: boolean;
  /** File type announced to screen readers, e.g. "PDF". */
  fileType?: string;
  /** Accessible name for icon-only links. */
  srLabel?: string;
  className?: string;
};

function isButtonVariant(value: string): value is ButtonVariant {
  return value === "primary" || value === "secondary" || value === "tertiary";
}

function ActionLink({
  href,
  children,
  variant = "text",
  size = "default",
  arrow = false,
  newTab = false,
  fileType,
  srLabel,
  className,
  ...props
}: ActionLinkProps) {
  const classes = cn(
    "group",
    isButtonVariant(variant)
      ? buttonVariants({ variant, size })
      : linkVariants({ variant: variant as LinkVariant }),
    className,
  );

  const hint = [fileType, newTab ? "opens in new tab" : null]
    .filter(Boolean)
    .join(", ");
  const screenReaderText = [srLabel, hint ? `(${hint})` : null]
    .filter(Boolean)
    .join(" ");

  const content = (
    <>
      {children}
      {arrow ? (
        <LinkArrow className={variant === "inline" ? "ml-1" : undefined} />
      ) : null}
      {screenReaderText ? (
        <span className="sr-only">{` ${screenReaderText}`}</span>
      ) : null}
    </>
  );

  const newTabProps = newTab
    ? { target: "_blank", rel: "noopener noreferrer" }
    : {};

  // Pages go through the client router; files and external destinations are
  // plain anchors so a PDF is never treated as an app route. Prefetching is
  // off: the static export's per-segment prefetch files added a burst of
  // requests to the first load (and were the source of the Lighthouse 404s),
  // while a click still fetches the route payload for client navigation.
  const isFile = /\.[a-z0-9]{2,5}(?:[?#]|$)/i.test(href);
  const isAppRoute = (href.startsWith("/") || href.startsWith("#")) && !isFile;

  if (isAppRoute) {
    return (
      <NextLink
        href={href}
        prefetch={false}
        className={classes}
        {...props}
        {...newTabProps}
      >
        {content}
      </NextLink>
    );
  }

  return (
    <a href={href} className={classes} {...props} {...newTabProps}>
      {content}
    </a>
  );
}

/**
 * The quiet text action that closes a card: "View capability", "How we work",
 * "Open page", with the one arrow, underlined when the whole card is hovered.
 *
 * It sat hand-composed in six files as `linkVariants({ variant: "text" })`
 * plus a raw `LinkArrow`, which is why it lives here: the arrow belongs to the
 * primitive, and a card only has to name its label.
 */
function CardTextLink({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(linkVariants({ variant: "text" }), "group-hover:underline", className)}>
      {children}
      <LinkArrow />
    </span>
  );
}

export {
  ActionLink,
  CardTextLink,
  LinkArrow,
  linkVariants,
};
export type { ActionLinkProps };

// A navigation row reads the current route, which is a client hook, so the row
// lives in its own client module and is re-exported here where call sites
// already look for the one link treatment.
export { NavLink } from "@/components/nav-link";
