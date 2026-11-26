import { cn } from "@/lib/utils";

export function Stat({
  value,
  label,
  size = "md",
  className,
}: {
  value: string;
  label: string;
  size?: "md" | "lg";
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p
        className={cn(
          "font-semibold tracking-tight text-foreground",
          size === "lg" ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
        )}
      >
        {value}
      </p>
      <p className="mt-1.5 text-xs font-medium text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
