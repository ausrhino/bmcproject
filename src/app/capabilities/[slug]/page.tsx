import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, CardTextLink } from "@/components/ui/link";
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
import { contactAction } from "@/data/contact";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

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
            {/*
              A quiet closing note, not a banner. The client read the green,
              white-on-green panel as too loud (ADR 0007, 2026-12-04 revision),
              so it sits on the muted surface with a hairline edge instead of a
              shadow, its heading drops to the note scale, and the copy is ink.
              The four-blade mark left the top-right corner; the paragraph ends
              in the one action the block has to offer.
            */}
            <div className="mt-8 rounded-lg border border-border bg-muted p-5 sm:p-6">
              <h3 className="text-xl font-semibold tracking-tight text-link">
                The outcome
              </h3>
              <p className="mt-3 text-lg text-foreground">
                {cap.outcome}
              </p>
              <ActionLink
                href={contactAction("start").href}
                variant="text"
                arrow
                className="mt-4"
              >
                Contact us to get started
              </ActionLink>
            </div>
          </div>

          <Card className="h-fit border-border shadow-lg shadow-overlay/15">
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
                /*
                  The mailto CTA's label is the longest on the site, and the
                  button tier is nowrap by default: on phones that label ran
                  wider than the card and pushed the whole page sideways. Like
                  the drawer rows, this button wraps instead; `h-auto` lets it
                  grow to two lines and `min-h-10` keeps the 40px height while
                  it still fits on one.
                */
                <ActionLink
                  href={cap.cta.href}
                  variant="primary"
                  arrow
                  className="mt-7 h-auto min-h-10 w-full whitespace-normal"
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
                <Card className={`h-full border-border ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5`}>
                  <CardContent>
                    <h3 className="text-lg font-semibold tracking-tight">
                      {c.name}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {c.tagline}
                    </p>
                    <CardTextLink className="mt-4">View capability</CardTextLink>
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
