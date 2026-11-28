import { cn } from "@/lib/utils";

/**
 * Initials stand in for a headshot until professional photographs are supplied
 * (see `.docs/CONTENT-REVIEW.md`). Shared by the people page and the contact
 * page summary so the swap happens in one place.
 */
export function PersonAvatar({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const initials = name
    .split(" ")
    .map((part) => part[0])
    .join("");

  return (
    <div
      aria-hidden
      className={cn(
        "flex size-14 shrink-0 items-center justify-center rounded-md bg-primary text-lg font-semibold text-primary-foreground",
        className
      )}
    >
      {initials}
    </div>
  );
}
