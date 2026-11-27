import { cn } from "@/lib/utils";

/**
 * `layout="row"` pairs the figure and label on one line for narrow panels,
 * where a three-up strip would clip the widest published figure. The value
 * column is sized for that figure at the `lg` size.
 */
export function Stat({
  value,
  label,
  size = "md",
  layout = "stacked",
  className,
}: {
  value: string;
  label: string;
  size?: "sm" | "md" | "lg";
  layout?: "stacked" | "row";
  className?: string;
}) {
  const valueClass = cn(
    "font-semibold tracking-tight text-foreground",
    size === "lg"
      ? "text-4xl sm:text-5xl"
      : size === "md"
        ? "text-2xl sm:text-3xl"
        : "text-xl leading-none sm:text-2xl"
  );

  if (layout === "row") {
    return (
      <div
        className={cn(
          "grid min-w-0 gap-1 sm:grid-cols-[9.5rem_1fr] sm:items-start sm:gap-x-5",
          className
        )}
      >
        <p className={valueClass}>{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    );
  }

  return (
    <div className={cn("min-w-0", className)}>
      <p className={valueClass}>{value}</p>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
