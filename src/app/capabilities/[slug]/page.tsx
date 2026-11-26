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

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const cap = getCapability((await params).slug);
  if (!cap) return {};
  return buildPageMetadata({
    title: cap.name,
    description: cap.intro,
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
    <main id={mainContentId}>
      <PageHero
        index={cap.index}
        eyebrow="Capability"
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
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <SectionHeading
              eyebrow="Overview"
              title="What we deliver"
              lead={cap.intro}
            />
            <div className="mt-8 border-l-2 border-highlight bg-secondary/50 p-6">
              <p className="text-xs font-medium text-muted-foreground">
                The outcome
              </p>
              <p className="mt-2.5 text-foreground">
                {cap.outcome}
              </p>
            </div>
          </div>

          <Card className="h-fit border-border">
            <CardContent>
              <h3 className="text-xs font-medium text-muted-foreground">
                Services include
              </h3>
              <ul className="mt-5 space-y-3">
                {cap.services.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 size-4 shrink-0 text-link" />
                    {s}
                  </li>
                ))}
              </ul>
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
          <SectionHeading eyebrow="On the job" title="Recent works in the field" />
          <CapabilityGallery images={cap.gallery} title={cap.name} />
        </Container>
      </section>

      {/* Related capabilities */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Explore more" title="Related capabilities" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {related.map((c) => (
              <ActionLink
                key={c.slug}
                href={capabilityHref(c.slug)}
                variant="card"
              >
                <Card className="h-full border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5">
                  <CardContent>
                    <p className="text-xs font-medium text-link">
                      {c.index}
                    </p>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight">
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
        copy="Tell us about the scope, the site and the timeline — we'll bring the local knowledge and the right crew."
      />
    </main>
  );
}
