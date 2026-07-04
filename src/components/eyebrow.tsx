import { cn } from "@/lib/utils";

/** Mono spec-sheet label, e.g. "02 / WHAT WE DO". */
export function Eyebrow({
  index,
  children,
  className,
}: {
  index?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-mono text-xs font-medium uppercase tracking-[0.28em] text-primary",
        className
      )}
    >
      <span aria-hidden className="inline-block size-1.5 bg-highlight" />
      {index ? <span className="text-muted-foreground">{index}</span> : null}
      {children}
    </p>
  );
}
