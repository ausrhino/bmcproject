import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { Eyebrow } from "@/components/eyebrow";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import {
  certificationList,
  established,
  headcount,
  monadelphous,
  yearsDelivering,
} from "@/data/claims";
import { guidingPrinciples, site, values } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Who We Are",
  description: `BMC Group is a maintenance and construction services contractor delivering positive project outcomes across Victoria for more than ${yearsDelivering.count} years.`,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="Who we are"
        title={`More than ${yearsDelivering.count} years of positive project outcomes`}
        lead={`BMC Group is a maintenance and construction services contractor that has successfully delivered across Victoria for more than ${yearsDelivering.count} years — with the personnel, knowledge, experience, facilities and equipment to execute projects from the ground up.`}
        image="/assets/images/general/bmc-group-team-group-photo.webp"
      />

      {/* Guiding principles */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="01"
            eyebrow="Guiding principles"
            title="What you can hold us to"
          />
          <div className="mt-10 grid gap-px overflow-hidden rounded-lg border border-border bg-border md:grid-cols-3">
            {guidingPrinciples.map((p, i) => (
              <div
                key={p.title}
                className="group bg-background p-8 transition-all duration-300 ease-in-out hover:bg-accent"
              >
                <p className="font-mono text-xs text-highlight">0{i + 1}</p>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight">
                  {p.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {p.copy}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionHeading
            index="02"
            eyebrow="Our values"
            title="A compass at the core of our culture"
            lead="Our values are the documented standards and principles central to how things are done at BMC."
            align="center"
          />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {values.map((v) => (
              <Card
                key={v.name}
                className="border-border text-center transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardContent className="flex flex-col items-center gap-4">
                  <div className="flex size-16 items-center justify-center rounded-[1.35rem] bg-secondary text-foreground">
                    <v.icon className="size-11" />
                  </div>
                  <p className="font-display text-sm font-semibold tracking-tight">
                    {v.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Monadelphous backing */}
      <section className="dark relative overflow-hidden bg-background py-20 text-foreground sm:py-28">
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-50" />
        <Container className="relative grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <Eyebrow index="03">National backing</Eyebrow>
            <h2 className="mt-5 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              A wholly owned subsidiary of the Monadelphous Group
            </h2>
            <p className="mt-5 max-w-xl leading-relaxed text-muted-foreground">
              For over {monadelphous.years} years, Monadelphous has been trusted to
              deliver engineering construction, maintenance and industrial
              services to leading companies in the resources, energy and
              infrastructure sectors across Australia and overseas — with
              engineers, tradespeople and problem-solvers who construct and
              maintain critical assets across all stages of the asset lifecycle.
            </p>
            <p className="mt-4 max-w-xl leading-relaxed text-muted-foreground">
              BMC remains locally based and strongly connected to the Latrobe
              Valley, with the added backing, systems and resources of a Tier 1
              Australian company.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png"
                alt="Monadelphous Group"
                width={1030}
                height={131}
                className="h-8 w-auto"
              />
              <Button
                asChild
                variant="outline"
                className="transition-all duration-300 ease-in-out"
              >
                <a href={site.monadelphousUrl} target="_blank" rel="noopener">
                  monadelphous.com.au
                  <ArrowUpRight />
                </a>
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            {[
              { value: monadelphous.yearsDisplay, label: "Years of Monadelphous" },
              { value: monadelphous.peopleDisplay, label: "People incl. subcontractors" },
              { value: established.display, label: "BMC established" },
              { value: headcount.display, label: `BMC ${headcount.label}` },
            ].map((stat) => (
              <div key={stat.label} className="bg-card p-7">
                <Stat value={stat.value} label={stat.label} size="lg" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Cross links */}
      <section className="py-16 sm:py-20">
        <Container className="grid gap-4 md:grid-cols-2">
          {[
            {
              href: "/people/",
              title: "Meet our people",
              copy: "Experienced leadership, excellent retention and a growing apprentice program.",
            },
            {
              href: "/how-we-work/",
              title: "How we work",
              copy: `Safety as culture, ${certificationList} certification and systems that integrate with yours.`,
            },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="group">
              <Card className="h-full border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5">
                <CardContent className="flex items-center justify-between gap-6">
                  <div>
                    <h3 className="font-display text-xl font-semibold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                      {item.copy}
                    </p>
                  </div>
                  <ArrowRight className="size-5 shrink-0 text-primary transition-all duration-300 ease-in-out group-hover:translate-x-1.5" />
                </CardContent>
              </Card>
            </Link>
          ))}
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
