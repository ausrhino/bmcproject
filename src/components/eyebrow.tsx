import { CurveMotif } from "@/components/curve-motif";
import { cn } from "@/lib/utils";

/**
 * The section label. It leads with the logo's green curve, which replaced the
 * old `02 / SECTION` numbering.
 */
export function Eyebrow({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 text-xs font-medium text-link",
        className
      )}
    >
      <CurveMotif />
      {children}
    </p>
  );
}
