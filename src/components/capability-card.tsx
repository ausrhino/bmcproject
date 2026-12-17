import { ImageCard } from "@/components/image-card";
import { Photo } from "@/components/photo";
import { CardContent } from "@/components/ui/card";
import { ActionLink, CardTextLink } from "@/components/ui/link";
import { capabilityHref, type Capability } from "@/data/capabilities";
import { brandMark } from "@/data/brand";
import { IMAGE_SIZES } from "@/lib/images";
import { MOTION } from "@/lib/motion";

/**
 * The photograph card the home grid and the capabilities landing page share:
 * image, name, tagline, the one arrow, and the mark closing the card's
 * bottom-right corner. The whole card is the link, so the photograph and the
 * mark are decorative and the heading carries the name.
 */
export function CapabilityCard({ capability }: { capability: Capability }) {
  return (
    <ActionLink href={capabilityHref(capability.slug)} variant="card">
      <ImageCard
        hover="group"
        shadow="xl"
        className="flex h-full min-h-[360px] flex-col gap-0 overflow-hidden py-0"
      >
        <div className="relative h-48 shrink-0 overflow-hidden">
          <Photo
            asset={capability.heroImage}
            sizes={IMAGE_SIZES.card}
            ariaHidden
            className={`size-full object-cover ${MOTION} group-hover:scale-105`}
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
            <CardTextLink>View capability</CardTextLink>
            <Photo
              asset={brandMark}
              transform={false}
              ariaHidden
              className="h-12 w-auto shrink-0"
            />
          </div>
        </CardContent>
      </ImageCard>
    </ActionLink>
  );
}
