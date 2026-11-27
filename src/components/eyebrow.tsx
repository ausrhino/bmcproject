import { cn } from "@/lib/utils";

/**
 * The section label. It used to lead with the logo's green curve, standing in
 * for the old `02 / SECTION` numbering; the curve was retired because it did
 * not read at label size (#50), and the label stands on its own.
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
      {children}
    </p>
  );
}
