import type { Metadata } from "next";
import { AnimatedStat } from "@/components/animated-stat";
import {
  Building2,
  Droplets,
  FlaskConical,
  Flame,
  HeartHandshake,
  ShieldCheck,
  Trees,
  Warehouse,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow, linkVariants } from "@/components/ui/link";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { Eyebrow } from "@/components/eyebrow";
import { LogoMarquee } from "@/components/logo-marquee";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { TestimonialCard } from "@/components/testimonial-card";
import { capabilityHref, publishedCapabilities } from "@/data/capabilities";
import {
  apprentices,
  audits,
  buildProofBar,
  impactStats,
  monadelphous,
  snapshotStats,
  workshopCopy,
  workshopFacts,
  yearsDelivering,
} from "@/data/claims";
import { howWeWork, markets, site, testimonials } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { cn } from "@/lib/utils";

const marketIcons: Record<string, LucideIcon> = {
  Wind,
  Zap,
  Droplets,
  FlaskConical,
  Flame,
  Building2,
  Trees,
};

const homeTileSpan = {
  wide: "md:col-span-2",
  small: "md:col-span-1",
} as const;

const proofBar = buildProofBar();

export const metadata: Metadata = buildPageMetadata({
  description: site.description,
  path: "/",
});

export default function Home() {
  return (
    <main id={mainContentId}>
      {/* ============ HERO ============ */}
      <section className="dark relative overflow-hidden bg-background text-foreground">
        {[
          "general/bmc-group-team-overlooking-industrial-facility.webp",
          "general/bmc-group-team-on-industrial-site.webp",
          "general/bmc-group-team-site-walkthrough.webp",
          "general/bmc-group-team-walking-on-site.webp",
          "general/bmc-group-team-members-on-site.webp",
          "services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
          "services/civil/bmc-group-civil-road-crew-in-action.webp",
        ].map((image, index) => (
          <div
            key={image}
            aria-hidden
            className="hero-rotating-image absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(/assets/images/${image})`,
              animationDelay: `${index * 10}s`,
            }}
          />
        ))}
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-background from-0% via-background/95 via-65% to-transparent lg:bg-linear-to-r lg:from-background lg:from-0% lg:via-background/90 lg:via-70% lg:to-transparent"
        />

        <Container className="relative pb-16 pt-24 sm:pb-24 sm:pt-32">
          <Eyebrow>BMC, A Monadelphous Business</Eyebrow>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl xl:max-w-3xl">
            Seamless project delivery for major industry and key utilities.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            BMC delivers specialist civil, structural, mechanical and HV
            electrical expertise from Morwell, Victoria, combining local
            knowledge, responsive delivery and {yearsDelivering.display} years&rsquo;
            experience with the backing of a leading national engineering
            company.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <ActionLink href="/contact/" variant="primary" size="lg" arrow>
              Discuss your project
            </ActionLink>
            <ActionLink
              href={capabilityHref("structural-mechanical-piping")}
              variant="secondary"
              size="lg"
              arrow
            >
              Explore our capabilities
            </ActionLink>
          </div>

          {/* Delivery snapshot — minimalist spec-sheet frame */}
          <div className="relative mt-16 max-w-3xl border border-border bg-card/95 backdrop-blur-sm">
            <span aria-hidden className="absolute -left-px -top-px size-2 border-l-2 border-t-2 border-highlight" />
            <span aria-hidden className="absolute -right-px -top-px size-2 border-r-2 border-t-2 border-highlight" />
            <span aria-hidden className="absolute -bottom-px -left-px size-2 border-b-2 border-l-2 border-highlight" />
            <span aria-hidden className="absolute -bottom-px -right-px size-2 border-b-2 border-r-2 border-highlight" />
            <p className="border-b border-border px-6 py-3 text-xs font-medium text-muted-foreground">
              Delivery snapshot
            </p>
            <div className="grid grid-cols-1 divide-border sm:grid-cols-3 sm:divide-x">
              {snapshotStats.map((s) => (
                <div key={s.label} className="px-6 py-5">
                  <Stat value={s.value} label={s.label} />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ============ PROOF BAR ============ */}
      <section className="border-b border-border bg-card">
        <Container>
          <div className="grid grid-cols-1 divide-border sm:grid-cols-3 sm:divide-x">
            {proofBar.map((s) => (
              <div key={s.label} className="px-4 py-8 text-center md:px-6">
                {s.animate ? (
                  <AnimatedStat
                    value={s.value}
                    label={s.label}
                    className="mx-auto"
                  />
                ) : (
                  <Stat value={s.value} label={s.label} className="mx-auto" />
                )}
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ============ BENTO GRID — WHAT WE DO ============ */}
      <section className="py-20 sm:py-28" id="what-we-do">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              index="01"
              eyebrow="What we do"
              title="A true turnkey partner, from the ground up"
              lead="Integrated civil, structural, mechanical, HV electrical and instrumentation capability, whole-of-life asset support from small repair works to major projects."
            />
            <ActionLink
              href={site.capabilityStatement}
              variant="secondary"
              arrow
              newTab
              fileType="PDF"
            >
              Capability statement
            </ActionLink>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {publishedCapabilities.map((cap) => (
              <ActionLink
                key={cap.slug}
                href={capabilityHref(cap.slug)}
                variant="card"
                className={homeTileSpan[cap.homeTile]}
              >
                <Card className="flex h-[360px] flex-col gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10">
                  <div className="relative h-48 shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={cap.heroImage.src}
                      alt=""
                      width={cap.heroImage.width}
                      height={cap.heroImage.height}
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
                      <p className="text-xs font-medium text-link">
                        {cap.index}
                      </p>
                      <h3 className="mt-2 text-lg font-semibold tracking-tight">
                        {cap.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {cap.tagline}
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
            ))}

            {/* Safety culture card */}
            <ActionLink href="/how-we-work/" variant="card" className="md:col-span-1">
              <Card className="flex h-[360px] flex-col justify-between border-border bg-secondary text-secondary-foreground transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
                <CardContent className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <ShieldCheck className="size-7 text-link" />
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">
                      The Safe Way is the Only Way
                    </h3>
                    <p className="mt-2 text-xs opacity-80">
                      Nine golden safety rules, independent audits{" "}
                      {audits.perYearWords}, and a culture where people must be
                      kept safe.
                    </p>
                  </div>
                  <span
                    className={cn(
                      linkVariants({ variant: "text" }),
                      "mt-3 group-hover:underline",
                    )}
                  >
                    How we work
                    <LinkArrow />
                  </span>
                </CardContent>
              </Card>
            </ActionLink>

            {/* Workshop capacity card */}
            <ActionLink href="/contact/" variant="card" className="md:col-span-2">
              <Card className="dark h-full gap-0 overflow-hidden border-border bg-background py-0 text-foreground transition-all duration-300 ease-in-out hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/20">
                <CardContent className="relative flex h-full flex-col justify-between p-6">
                  <div aria-hidden className="absolute inset-0 bg-blueprint opacity-40" />
                  <div className="relative flex items-start justify-between gap-4">
                    <div>
                      <Warehouse className="size-7 text-highlight" />
                      <h3 className="mt-4 text-xl font-semibold tracking-tight">
                        {workshopCopy.heading}
                      </h3>
                      <p className="mt-2.5 max-w-md text-sm text-muted-foreground">
                        {workshopCopy.cardBody}
                      </p>
                    </div>
                  </div>
                  <div className="relative mt-6 flex flex-wrap gap-x-8 gap-y-3">
                    <Stat value={workshopFacts.undercoverArea} label="Workshop floor" />
                    <Stat value={workshopFacts.hardstandArea} label="Hardstand & laydown" />
                  </div>
                </CardContent>
              </Card>
            </ActionLink>
          </div>
        </Container>
      </section>

      {/* ============ MARKETS ============ */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionHeading
            index="02"
            eyebrow="Our markets"
            title="Built for critical sectors"
            align="center"
          />
          <div className="mt-10 flex flex-wrap justify-center gap-3">
            {markets.map((m) => {
              const Icon = marketIcons[m.icon];
              return (
                <div
                  key={m.name}
                  className="flex items-center gap-2.5 rounded-md border border-border bg-background px-4 py-2.5 transition-all duration-300 ease-in-out hover:border-link hover:shadow-md hover:shadow-primary/5"
                >
                  <Icon className="size-4 text-link" />
                  <span className="text-sm font-medium">{m.name}</span>
                </div>
              );
            })}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            With electrical, mechanical, civil and fabrication capability, BMC is
            positioned for the energy transition, wind farms, batteries,
            transformers, industrial fitouts and emerging critical
            infrastructure, including future data centre development.
          </p>
        </Container>
      </section>

      {/* ============ HOW WE WORK ============ */}
      <section className="py-20 sm:py-28">
        <Container>
          <SectionHeading
            index="03"
            eyebrow="How we work"
            title="Outcomes, not just capabilities"
            lead="Customers work with BMC to reduce risk, meet timelines and keep critical assets operating. Here's how work moves from first conversation to safe delivery."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {howWeWork.map((step) => (
              <div
                key={step.title}
                className="group bg-background p-6 transition-all duration-300 ease-in-out hover:bg-accent"
              >
                <p className="text-xs font-medium text-link">
                  {step.step}
                </p>
                <h3 className="mt-3 text-base font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* ============ SOCIAL PROOF ============ */}
      <section className="pb-20 sm:pb-28">
        <Container className="pb-12">
          <SectionHeading
            index="04"
            eyebrow="Who we work with"
            title="A trusted delivery partner"
            lead="Much of BMC's growth has come through repeat work, referrals and long-standing customer relationships, trust built through safe delivery and practical problem solving."
          />
        </Container>
        <LogoMarquee />
        <Container className="mt-12">
          <div className="grid gap-4 md:grid-cols-3">
            {testimonials.map((t) => (
              <TestimonialCard key={t.attribution} {...t} />
            ))}
          </div>
        </Container>
      </section>

      {/* ============ IMPACT CALLOUT ============ */}
      <section className="dark relative overflow-hidden bg-background py-20 text-foreground sm:py-28">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-30"
          style={{
            backgroundImage:
              "url(/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp)",
          }}
        />
        <Container className="relative">
          <div className="grid gap-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
            <div>
              <Eyebrow index="05">Our difference</Eyebrow>
              <h2 className="mt-5 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
                Local delivery.
                <br />
                National backing.
              </h2>
              <p className="mt-6 max-w-lg text-muted-foreground">
                BMC remains locally based and strongly connected to the Latrobe
                Valley, with the added backing, systems and resources of
                Monadelphous, trusted for over {monadelphous.years} years to
                deliver engineering construction, maintenance and industrial
                services across Australia and overseas.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-6">
                <ActionLink href={site.monadelphousUrl} variant="plain" newTab>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png"
                    alt="Monadelphous"
                    width={1030}
                    height={131}
                    className="h-8 w-auto"
                  />
                </ActionLink>
                <ActionLink href="/about/" variant="secondary" arrow>
                  Our story
                </ActionLink>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-3">
              {impactStats.map((s) => (
                <div key={s.label} className="bg-card p-7">
                  <Stat value={s.value} label={s.label} size="lg" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ============ COMMUNITY TEASER ============ */}
      <section className="border-b border-border py-16 sm:py-20">
        <Container>
          <ActionLink
            href="/community/"
            variant="card"
            className="overflow-hidden rounded-xl border border-border bg-card transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10"
          >
            <div className="grid md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
              <div className="relative min-h-64 overflow-hidden md:min-h-80">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/assets/images/general/bmc-group-team-group-photo.webp"
                  alt="BMC team gathered together"
                  className="absolute inset-0 size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                  loading="lazy"
                />
                <div
                  aria-hidden
                  className="absolute inset-0 bg-linear-to-t from-foreground/15 to-transparent"
                />
              </div>
              <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-12">
                <div className="flex size-12 items-center justify-center rounded-md bg-secondary">
                  <HeartHandshake className="size-6 text-secondary-foreground" />
                </div>
                <h2 className="mt-6 max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">
                  Part of the community, not just located in it
                </h2>
                <p className="mt-3 max-w-xl text-sm text-muted-foreground sm:text-base">
                  Local employment, {apprentices.current} apprentices, sporting club
                  sponsorships and support for youth organisations across Morwell
                  and Gippsland.
                </p>
                <span
                  className={cn(
                    linkVariants({ variant: "text" }),
                    "mt-7 group-hover:underline",
                  )}
                >
                  Our community
                  <LinkArrow />
                </span>
              </div>
            </div>
          </ActionLink>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
