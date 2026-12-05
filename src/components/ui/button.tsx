import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { MOTION } from "@/lib/motion"
import { cn } from "@/lib/utils"

/**
 * The one button treatment. Three tiers, one hover language (ADR 0004, colour
 * and weight per ADR 0005):
 *
 * - `primary` is the band's main action, the solid brand fill: teal on white,
 *   moss inside `.dark`. It turns the statement green on white and white on
 *   deep teal.
 * - `secondary` is the accompanying action, an outline on transparent that
 *   fills the statement green on hover and restates its label and border, so a
 *   filled outline is never left with a teal or cyan label.
 * - `tertiary` is a quiet action, the text-link treatment with the one arrow.
 *
 * Filled tiers carry semibold labels; tertiary keeps the body weight so it
 * still reads as copy with an arrow. Hover fills are tokens rather than opacity
 * modifiers, so the same class resolves to a defined step on white cards,
 * inside `.dark` blocks and over photography. The size scale stays as it is.
 *
 * The variant strings are exported as a record as well as built into the `cva`
 * table, so the rules about them (every tier declares a hover and a press, the
 * filled tiers are semibold, the outline restates its label and border) are
 * asserted against the classes a visitor receives, not against this file's
 * layout. Reordering or re-indenting the table moves neither.
 */
export const buttonVariantClasses = {
  primary:
    "font-semibold bg-primary text-primary-foreground hover:bg-primary-hover hover:text-primary-hover-foreground active:bg-primary-hover active:text-primary-hover-foreground",
  secondary:
    "border border-link bg-transparent font-semibold text-link hover:border-secondary-hover-border hover:bg-secondary-hover hover:text-secondary-hover-foreground active:border-secondary-hover-border active:bg-secondary-hover active:text-secondary-hover-foreground",
  tertiary: "text-link underline-offset-4 hover:underline",
} as const;

const buttonVariants = cva(
  `inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium outline-none ${MOTION} focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4`,
  {
    variants: {
      variant: buttonVariantClasses,
      size: {
        default: "h-10 px-5 py-2",
        sm: "h-8 px-3",
        lg: "h-11 px-6",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    /**
     * Tertiary carries no chrome, so the height and padding scales would only
     * push it away from the copy it sits with. Compound variants land after the
     * size classes, so these win in `tailwind-merge`.
     */
    compoundVariants: [
      { variant: "tertiary", className: "h-auto px-0 py-0" },
    ],
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  },
)

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>

function Button({
  className,
  variant = "primary",
  size = "default",
  ...props
}: ButtonProps) {
  return (
    <button
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
export type { ButtonProps }
export type ButtonVariant = NonNullable<
  VariantProps<typeof buttonVariants>["variant"]
>
export type ButtonSize = NonNullable<
  VariantProps<typeof buttonVariants>["size"]
>
