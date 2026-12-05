import { Stat } from "@/components/stat";
import { cn } from "@/lib/utils";

export type StatItem = { value: string; label: string };

/**
 * A strip of figures laid out as a divided row: two across on a phone, four
 * from `md`, with the cells separated by the page's border colour rather than
 * boxes.
 *
 * The markup sat hand-composed in two pages - the grid, the `divide-` splits
 * and the centred cell padding - so the two strips differed only by accident.
 *
 * `divider` picks how the figures are split:
 * - `rule` - a one-pixel column rule between the cells (`md:divide-x`)
 * - `gap`  - no rule; used when the strip has its own edge, such as the
 *            hairline band the contact page sets above it
 * `size` follows `Stat`'s scale. `label` names the strip for assistive
 * technology when the figures need context ("Workforce").
 */
export function StatStrip({
  stats,
  divider = "rule",
  size = "md",
  label,
  className,
}: {
  stats: StatItem[];
  divider?: "rule" | "gap";
  size?: "sm" | "md" | "lg";
  label?: string;
  className?: string;
}) {
  return (
    <div
      role={label ? "group" : undefined}
      aria-label={label}
      className={cn(
        "grid grid-cols-2 md:grid-cols-4",
        divider === "rule" && "divide-border md:divide-x",
        className,
      )}
    >
      {stats.map((stat) => (
        <div key={stat.label} className="px-4 py-8 text-center md:px-6">
          <Stat
            value={stat.value}
            label={stat.label}
            size={size}
            className="mx-auto"
          />
        </div>
      ))}
    </div>
  );
}
