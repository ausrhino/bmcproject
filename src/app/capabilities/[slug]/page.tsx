import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow, linkVariants } from "@/components/ui/link";
import { CapabilityGallery } from "@/components/capability-gallery";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import {
  capabilityHref,
  getCapability,
  publishedCapabilities,
  relatedCapabilities,
} from "@/data/capabilities";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { cn } from "@/lib/utils";

export function generateStaticParams() {
  return publishedCapabilities.map((c) => ({ slug: c.slug }));
}

/** One checked service line per item, shared by the flat and grouped lists. */
function ServiceLines({
  services,
  className,
}: {
  services: string[];
  className?: string;
}) {
  return (
    <ul className={cn("space-y-3", className)}>
      {services.map((service) => (
        <li key={service} className="flex items-start gap-3 text-sm">
          <Check className="mt-0.5 size-4 shrink-0 text-link" />
          {service}
        </li>
      ))}
    </ul>
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const cap = getCapability((await params).slug);
  if (!cap) return {};
  return buildPageMetadata({
    title: cap.name,
    // Lead paragraphs are separated by a blank line; the opening one is the summary.
    description: cap.intro.split(/\n{2,}/)[0],
    path: capabilityHref(cap.slug),
  });
}

export default async function CapabilityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const cap = getCapability((await params).slug);
  if (!cap) notFound();

  const related = relatedCapabilities(cap.slug);

  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title={cap.name}
        lead={cap.tagline}
        image={cap.heroImage.src}
      >
        <div className="mt-7 flex flex-wrap gap-2">
          {cap.markets.map((m) => (
            <Badge
              key={m}
              variant="outline"
              className="text-xs"
            >
              {m}
            </Badge>
          ))}
        </div>
      </PageHero>

      {/* Intro + outcome */}
      <section className="pb-16 pt-14 sm:pb-24 sm:pt-16">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHeading
              title="What we deliver"
              lead={cap.intro}
            />
            <div className="mt-8 border-l-2 border-highlight bg-secondary/50 p-6">
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                The outcome
              </h3>
              <p className="mt-2.5 text-foreground">
                {cap.outcome}
              </p>
            </div>
          </div>

          <Card className="h-fit border-border">
            <CardContent>
              <h3 className="text-base font-semibold tracking-tight text-foreground">
                Services include
              </h3>
              {cap.serviceGroups?.length ? (
                <div className="mt-5 space-y-6">
                  {cap.serviceGroups.map((group) => (
                    <div key={group.title}>
                      <h4 className="text-sm font-semibold tracking-tight text-foreground">
                        {group.title}
                      </h4>
                      <ServiceLines
                        services={group.services}
                        className="mt-3"
                      />
                    </div>
                  ))}
                </div>
              ) : (
                <ServiceLines
                  services={cap.services ?? []}
                  className="mt-5"
                />
              )}
              {cap.cta ? (
                <ActionLink
                  href={cap.cta.href}
                  variant="primary"
                  arrow
                  className="mt-7 w-full"
                >
                  {cap.cta.label}
                </ActionLink>
              ) : null}
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* Gallery */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionHeading title="Recent works in the field" />
          <CapabilityGallery images={cap.gallery} title={cap.name} />
        </Container>
      </section>

      {/* Related capabilities */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading title="Related capabilities" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {related.map((c) => (
              <ActionLink
                key={c.slug}
                href={capabilityHref(c.slug)}
                variant="card"
              >
                <Card className="h-full border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5">
                  <CardContent>
                    <h3 className="text-lg font-semibold tracking-tight">
                      {c.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {c.tagline}
                    </p>
                    <span
                      className={cn(
                        linkVariants({ variant: "text" }),
                        "mt-4 group-hover:underline",
                      )}
                    >
                      View capability
                      <LinkArrow />
                    </span>
                  </CardContent>
                </Card>
              </ActionLink>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner
        title={`Need ${cap.shortName} support on your site?`}
        copy="Tell us about the scope, the site and the timeline, and we'll bring the local knowledge and the right crew."
      />
    </main>
  );
}
