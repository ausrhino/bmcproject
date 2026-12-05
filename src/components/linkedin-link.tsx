import { Linkedin } from "lucide-react";

import { ActionLink } from "@/components/ui/link";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

/**
 * A leader's personal LinkedIn profile as an icon-only link in a card corner.
 * It goes through `ActionLink` like every other new-tab link, so it carries the
 * same "opens in new tab" hint; the visible icon has no text, so the label
 * names the leader. Hovering fills the tile with the brand teal and turns the
 * icon white, matching the primary button. It sits above a card's stretched
 * bio button (`z-10`), so pressing the icon never opens the bio.
 */
export function LinkedInLink({
  name,
  href,
  id,
  className,
}: {
  name: string;
  href: string;
  /** Lets a nearby control point at it through `aria-describedby`. */
  id?: string;
  className?: string;
}) {
  return (
    <ActionLink
      id={id}
      href={href}
      newTab
      variant="text"
      srLabel={`${name} on LinkedIn`}
      className={cn(
        `relative z-10 inline-flex size-10 shrink-0 items-center justify-center rounded-md border border-border text-link no-underline ${MOTION} hover:border-primary hover:bg-primary hover:text-primary-foreground hover:no-underline`,
        className,
      )}
    >
      <Linkedin aria-hidden className="size-5" />
    </ActionLink>
  );
}
