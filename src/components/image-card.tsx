import * as React from "react";
import { Card } from "@/components/ui/card";
import { MOTION } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The hover-card shell: the white card that lifts one pixel step and takes the
 * link border and a soft shadow when it is hovered, the treatment that makes a
 * card read as pressable. It sat hand-typed at a dozen call sites - sometimes
 * on hover and sometimes, inside a card link, on `group-hover` - so the border,
 * the radius, the lift and the one `MOTION` transition drifted between
 * near-identical cards.
 *
 * `hover` picks which event fires the treatment:
 * - `self`  - the card is hovered
 * - `group` - the card sits inside an `ActionLink variant="card"`, which
 *             carries `group`, so hovering the link lifts the card
 * `focus` adds the border for a card holding a button that receives focus
 * (the leadership grid); a card that is not itself interactive stays quiet on
 * focus, because every focusable thing inside it already draws its own ring.
 *
 * `accent` is a card that carries no resting shadow; it is off for a card that
 * already styles its own surface.
 * `shadow` keeps each card's resting and hovered shadow, the part of the shell
 * the call sites genuinely varied by content - a photograph card carries `xl`,
 * a compact tint card `xs` - so the module unifies the shell without flattening
 * that hierarchy. `lift` is off for a card that should not move.
 *
 * Class overrides (`className`) land last, so a card that needs its own gap or
 * padding keeps it without re-typing the shell.
 */
const SHADOWS = {
  xs: "shadow-sm hover:shadow-xl hover:shadow-primary/10",
  sm: "shadow-sm hover:shadow-lg hover:shadow-primary/5",
  xl: "shadow-xl shadow-primary/10 hover:shadow-xl hover:shadow-primary/10",
  testimonial:
    "shadow-lg shadow-overlay/20 hover:shadow-xl hover:shadow-primary/10",
} as const;

/** Re-scopes a card's own `hover:` utilities onto a wrapping `group`. */
function asGroup(hover: string): string {
  return hover
    .split(" ")
    .map((utility) =>
      utility.startsWith("hover:") ? `group-${utility}` : utility,
    )
    .join(" ");
}

/** The shadow set a card uses, re-scoped onto a wrapping link when needed. */
function shadowSet(shadow: keyof typeof SHADOWS, hover: "self" | "group") {
  const value = SHADOWS[shadow];
  return hover === "group" ? asGroup(value) : value;
}

export function ImageCard({
  hover = "self",
  focus = false,
  shadow = "sm",
  lift = true,
  accent = false,
  className,
  children,
  ...props
}: React.ComponentProps<typeof Card> & {
  hover?: "self" | "group";
  focus?: boolean;
  shadow?: keyof typeof SHADOWS;
  lift?: boolean;
  accent?: boolean;
}) {
  const shadowed = shadowSet(shadow, hover);
  const scope = hover === "group" ? "group-hover" : "hover";

  return (
    <Card
      {...props}
      className={cn(
        "border-border",
        shadowed,
        accent && "shadow-none",
        MOTION,
        lift && `${scope}:-translate-y-1`,
        `${scope}:border-link`,
        focus && "focus-within:border-link",
        className,
      )}
    >
      {children}
    </Card>
  );
}
