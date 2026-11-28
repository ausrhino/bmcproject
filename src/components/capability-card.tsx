import { Photo } from "@/components/photo";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow, linkVariants } from "@/components/ui/link";
import { capabilityHref, type Capability } from "@/data/capabilities";
import { brandMark } from "@/data/brand";
import { IMAGE_SIZES } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The photograph card the home grid and the capabilities landing page share:
 * image, name, tagline, the one arrow, and the mark closing the card's
 * bottom-right corner. The whole card is the link, so the photograph and the
 * mark are decorative and the heading carries the name.
 */
export function CapabilityCard({ capability }: { capability: Capability }) {
  return (
    <ActionLink href={capabilityHref(capability.slug)} variant="card">
      <Card className="flex h-full min-h-[360px] flex-col gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10">
        <div className="relative h-48 shrink-0 overflow-hidden">
          <Photo
            asset={capability.heroImage}
            alt=""
            sizes={IMAGE_SIZES.card}
            className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-gradient-to-t from-foreground/20 to-transparent"
          />
        </div>
        <CardContent className="flex flex-1 flex-col justify-between p-5">
          <div>
            <h3 className="text-xl font-semibold tracking-tight">
              {capability.name}
            </h3>
            <p className="mt-2.5 text-sm text-muted-foreground">
              {capability.tagline}
            </p>
          </div>
          <div className="mt-3 flex items-end justify-between gap-4">
            <span
              className={cn(
                linkVariants({ variant: "text" }),
                "group-hover:underline",
              )}
            >
              View capability
              <LinkArrow />
            </span>
            <Photo
              asset={brandMark}
              alt=""
              transform={false}
              className="h-12 w-auto shrink-0"
            />
          </div>
        </CardContent>
      </Card>
    </ActionLink>
  );
}
