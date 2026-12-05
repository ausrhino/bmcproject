import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Container } from "@/components/container";
import { SectionHeading } from "@/components/section-heading";
import { cn } from "@/lib/utils";

/**
 * The page section, the module every route composes its body from.
 *
 * `SectionHeading` and `Container` were already shared, but the section that
 * puts them together was not: eleven pages typed the same padding string, the
 * same band surfaces and the same heading/action row by hand, so the page
 * rhythm could drift one file at a time. This owns that composition.
 *
 * `tone` is the surface and its default padding scale:
 * - `page`   - the page's own surface, the standard padded section
 * - `card`   - the white card surface above it
 * - `muted`  - the muted note surface
 * - `dark`   - the deep-teal band, with the blueprint texture painted in
 * `spacing` picks a step of `PAD_SCALES`, which holds the whole vocabulary of
 * paddings the pages used to type: `lead` under a hero, `compact` for a single
 * call-to-action band, `none` when the section brings its own. The default
 * follows the tone - the page's own sections take `standard`, the ink bands
 * `loose`.
 *
 * The heading/action row exists once, here: `heading` and `action` are laid out
 * on one flex row at every breakpoint, opening on the section heading, so no
 * page writes `flex flex-wrap items-end justify-between gap-6` again. Sections
 * whose heading and lead live in a wider composition (a two-column grid) pass
 * their content as `children` instead.
 *
 * The `id` and the keyboard/AT attributes land on the `<section>`, because that
 * is the element the in-page anchor scrolls to, and `sectionClassName` is for the
 * one-off border or anchor clearance a particular page adds. The band clips at
 * the viewport width, so a photograph can bleed past the content column without
 * the page scrolling sideways. That clip is deliberately horizontal only: a
 * vertical one would make the band the scroll port for a card's `scroll-mt`
 * anchor, and would swallow a margin on a card, changing the page height.
 *
 * Every section renders a heading level 2 inside, through `SectionHeading`, or
 * gives its content its own level-2 heading. The band never takes the page's
 * `h1`, which belongs to the hero.
 */

/**
 * The one padding scale. A section picks a step rather than typing a padding
 * string, so the page rhythm is a vocabulary rather than eleven private
 * values:
 * - `standard` - a section under a card or dark band
 * - `loose`    - the same band a step tighter, for a section with its own edge
 * - `lead`     - the first section under a page hero
 * - `aside`    - a section that steps down from a hero to an aside
 * - `hero`     - the home hero's own opening, under a large headline
 * - `teaser`   - the short band that closes the home page
 * - `tight`    - the tightest full section, under a short hero
 * - `compact`  - a single call-to-action band
 * - `full`     - the deepest band, a standalone editorial section
 * - `none`     - the section brings its own padding
 */
const PAD_SCALES = {
  standard: "py-16 sm:py-24",
  loose: "py-16 sm:py-20",
  lead: "pb-16 pt-14 sm:pb-24 sm:pt-16",
  aside: "pb-14 pt-10 sm:pb-20 sm:pt-14",
  hero: "pb-20 pt-14 sm:pb-28 sm:pt-16",
  teaser: "pt-6 pb-16 sm:pt-10 sm:pb-20",
  tight: "pb-14 pt-12 sm:pb-20 sm:pt-14",
  compact: "py-8 sm:py-12",
  full: "py-20 sm:py-28",
  none: "",
} as const;

const sectionVariants = cva("", {
  variants: {
    tone: {
      page: "",
      card: "bg-card",
      muted: "bg-muted",
      dark: "dark bg-background bg-blueprint text-foreground",
    },
    spacing: PAD_SCALES,
  },
  defaultVariants: {
    tone: "page",
    spacing: null,
  },
});

type PageSectionProps = Omit<
  React.HTMLAttributes<HTMLElement>,
  "title" | "className" | "children"
> &
  Omit<VariantProps<typeof sectionVariants>, "tone" | "spacing"> & {
    tone?: "page" | "card" | "muted" | "dark";
    spacing?: keyof typeof PAD_SCALES;
    heading?: string;
    lead?: string;
    action?: React.ReactNode;
    /** The content, inside the shared `Container`. */
    children?: React.ReactNode;
    /** Classes for the content column, usually the one-off grid. */
    className?: string;
    /** Classes for the `<section>` itself, usually a border or `scroll-mt`. */
    sectionClassName?: string;
  };

export function PageSection({
  tone = "page",
  spacing,
  heading,
  lead,
  action,
  children,
  className,
  sectionClassName,
  ...sectionProps
}: PageSectionProps) {
  // The default scale follows the band: the ink tones run tighter than the
  // page's own sections. An explicit `spacing` always wins.
  const pad = spacing ?? (tone === "page" ? "standard" : "loose");

  return (
    <section
      {...sectionProps}
      className={cn(
        // Horizontal only: a vertical clip would capture the band as the scroll
        // port for a card's `scroll-mt` anchor and swallow its margin. The
        // section also has to stay taller than its absolutely positioned
        // content, so a band that carries a full-bleed photograph takes its
        // padding here through `spacing`, not on the content column.
        "isolate overflow-x-hidden",
        sectionVariants({ tone, spacing: pad }),
        sectionClassName,
      )}
    >
      <Container className={className}>
        {heading ? (
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading title={heading} lead={lead} />
            {action}
          </div>
        ) : null}
        {children}
      </Container>
    </section>
  );
}
