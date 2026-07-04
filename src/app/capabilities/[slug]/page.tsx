import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { capabilities, getCapability } from "@/data/capabilities";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export function generateStaticParams() {
  return capabilities.map((c) => ({ slug: c.slug }));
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
    path: `/capabilities/${cap.slug}/`,
  });
}

export default async function CapabilityPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const cap = getCapability((await params).slug);
  if (!cap) notFound();

  const related = capabilities.filter((c) => c.slug !== cap.slug);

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
              className="font-mono text-[0.65rem] uppercase tracking-[0.16em]"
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
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-muted-foreground">
                The outcome
              </p>
              <p className="mt-2.5 leading-relaxed text-foreground">
                {cap.outcome}
              </p>
            </div>
          </div>

          <Card className="h-fit border-border">
            <CardContent>
              <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-muted-foreground">
                Services include
              </p>
              <ul className="mt-5 space-y-3">
                {cap.services.map((s) => (
                  <li key={s} className="flex items-start gap-3 text-sm leading-relaxed">
                    <Check className="mt-0.5 size-4 shrink-0 text-highlight" />
                    {s}
                  </li>
                ))}
              </ul>
              {cap.cta ? (
                <Button
                  asChild
                  className="mt-7 w-full transition-all duration-300 ease-in-out hover:opacity-90"
                >
                  <Link href={cap.cta.href}>
                    {cap.cta.label}
                    <ArrowRight />
                  </Link>
                </Button>
              ) : null}
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* Gallery */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="On the job" title="Recent works in the field" />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {cap.gallery.map((img) => (
              <figure
                key={img.src}
                className="group relative aspect-[4/3] overflow-hidden rounded-md border border-border"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={img.src}
                  alt={img.alt}
                  width={img.width}
                  height={img.height}
                  className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                  loading="lazy"
                />
                <figcaption className="absolute inset-x-0 bottom-0 translate-y-full bg-foreground/80 px-4 py-2.5 text-xs text-background backdrop-blur-sm transition-all duration-300 ease-in-out group-hover:translate-y-0">
                  {img.alt}
                </figcaption>
              </figure>
            ))}
          </div>
        </Container>
      </section>

      {/* Related capabilities */}
      <section className="py-16 sm:py-20">
        <Container>
          <SectionHeading eyebrow="Explore more" title="Related capabilities" />
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {related.map((c) => (
              <Link key={c.slug} href={`/capabilities/${c.slug}/`} className="group">
                <Card className="h-full border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
                  <CardContent>
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-highlight">
                      {c.index}
                    </p>
                    <h3 className="mt-3 font-display text-lg font-semibold tracking-tight">
                      {c.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {c.tagline}
                    </p>
                    <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary transition-all duration-300 ease-in-out group-hover:gap-3">
                      View capability
                      <ArrowRight className="size-3.5" />
                    </p>
                  </CardContent>
                </Card>
              </Link>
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
