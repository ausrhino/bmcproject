import { cn } from "@/lib/utils";

/**
 * Section headings open their section directly: the small label that used to
 * sit above them was retired by client request, so the heading takes its line
 * rather than leaving a gap.
 */
export function SectionHeading({
  title,
  lead,
  align = "left",
  className,
}: {
  title: string;
  lead?: string;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        {title}
      </h2>
      {lead ? (
        <p className="mt-4 text-base text-muted-foreground sm:text-lg">
          {lead}
        </p>
      ) : null}
    </div>
  );
}
