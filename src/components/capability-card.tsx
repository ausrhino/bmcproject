import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow, linkVariants } from "@/components/ui/link";
import { capabilityHref, type Capability } from "@/data/capabilities";
import { cn } from "@/lib/utils";

/**
 * The photograph card the home grid and the capabilities landing page share:
 * image, name, tagline and the one arrow. The whole card is the link, so the
 * photograph is decorative and the heading carries the name.
 */
export function CapabilityCard({ capability }: { capability: Capability }) {
  return (
    <ActionLink href={capabilityHref(capability.slug)} variant="card">
      <Card className="flex h-full min-h-[360px] flex-col gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10">
        <div className="relative h-48 shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={capability.heroImage.src}
            alt=""
            width={capability.heroImage.width}
            height={capability.heroImage.height}
            className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
            loading="lazy"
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
          <span
            className={cn(
              linkVariants({ variant: "text" }),
              "mt-3 group-hover:underline",
            )}
          >
            View capability
            <LinkArrow />
          </span>
        </CardContent>
      </Card>
    </ActionLink>
  );
}
