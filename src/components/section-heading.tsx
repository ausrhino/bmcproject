import { cn } from "@/lib/utils";
import { Eyebrow } from "@/components/eyebrow";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  align = "left",
  className,
}: {
  eyebrow?: string;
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
      {eyebrow ? (
        <Eyebrow className={cn(align === "center" && "justify-center")}>
          {eyebrow}
        </Eyebrow>
      ) : null}
      {/* Without a label the extra top margin stands in for its line, so a
          section that drops the label keeps the same spacing. */}
      <h2
        className={cn(
          "text-3xl font-semibold tracking-tight text-balance sm:text-4xl",
          eyebrow ? "mt-4" : "mt-[2.125rem]"
        )}
      >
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
