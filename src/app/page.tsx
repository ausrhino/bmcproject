import type { Metadata } from "next";
import {
  HeartHandshake,
  ShieldCheck,
  Warehouse,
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
import { MarketSelector, type MarketSector } from "@/components/market-selector";
import { capabilityHref, publishedCapabilities } from "@/data/capabilities";
import {
  apprentices,
  impactStats,
  monadelphous,
  snapshotStats,
  workshopCopy,
  workshopFacts,
  yearsDelivering,
} from "@/data/claims";
import { projectAnchor, projects } from "@/data/projects";
import { markets, marketsBackdrop, marketsSummary } from "@/data/markets";
import { howWeWork, site, testimonials } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/** The seven markets with the sector line and up to three projects that prove it. */
const marketSectors: MarketSector[] = markets.map((market) => ({
  name: market.name,
  icon: market.icon,
  line: market.line,
  image: market.image,
  proof: projects
    .filter((project) => project.market === market.name)
    .slice(0, 3)
    .map((project) => ({
      client: project.client,
      title: project.title,
      href: `/projects/#${projectAnchor(project.title)}`,
    })),
}));

/**
 * Fleet Servicing and Access Solutions support the core trades rather than
 * standing beside them, so they take a compact tile in the band under the grid
 * instead of a photograph card each. Order still follows the client's list.
 */
const supportingCapabilitySlugs = ["access-solutions", "fleet-servicing"];

const coreCapabilities = publishedCapabilities.filter(
  (capability) => !supportingCapabilitySlugs.includes(capability.slug),
);

const supportingCapabilities = publishedCapabilities.filter((capability) =>
  supportingCapabilitySlugs.includes(capability.slug),
);

export const metadata: Metadata = buildPageMetadata({
  description: site.description,
  path: "/",
});

export default function Home() {
  return (
    <main id={mainContentId} tabIndex={-1}>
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

        <Container className="relative pb-14 pt-10 sm:pb-16">
          <Eyebrow>BMC, A Monadelphous Business</Eyebrow>
          <h1 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl xl:max-w-3xl">
            Seamless project delivery for major industry and key utilities.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-muted-foreground">
            BMC delivers specialist civil, structural, mechanical and HV
            electrical services from Morwell, Victoria. We combine local
            knowledge and {yearsDelivering.display} years&rsquo; experience with the
            strength of a leading national engineering company.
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
          <div className="relative mt-16 max-w-3xl border border-border bg-card">
            <span aria-hidden className="absolute -left-px -top-px size-2 border-l-2 border-t-2 border-highlight" />
            <span aria-hidden className="absolute -right-px -top-px size-2 border-r-2 border-t-2 border-highlight" />
            <span aria-hidden className="absolute -bottom-px -left-px size-2 border-b-2 border-l-2 border-highlight" />
            <span aria-hidden className="absolute -bottom-px -right-px size-2 border-b-2 border-r-2 border-highlight" />
            <p className="border-b border-border px-6 py-2 text-xs font-medium text-muted-foreground">
              Delivery snapshot
            </p>
            <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 lg:grid-cols-3">
              {snapshotStats.map((s) => (
                <div key={s.label} className="bg-card px-6 py-2.5">
                  <Stat value={s.value} label={s.label} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ============ BENTO GRID — WHAT WE DO ============ */}
      <section
        className="pb-20 pt-14 sm:pb-28 sm:pt-16"
        id="what-we-do"
      >
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              title="A true turnkey partner, from the ground up"
              lead="Fabrication, civil, structural, mechanical, electrical, high voltage plant and testing and commissioning, with rope access and fleet servicing behind the core trades."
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

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {coreCapabilities.map((cap) => (
              <ActionLink
                key={cap.slug}
                href={capabilityHref(cap.slug)}
                variant="card"
              >
                <Card className="flex h-full min-h-[360px] flex-col gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10">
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
                      <h3 className="text-xl font-semibold tracking-tight">
                        {cap.name}
                      </h3>
                      <p className="mt-2.5 text-sm text-muted-foreground">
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
          </div>

          {/* Supporting services — compact tiles so the six core trades carry the photography */}
          <div className="dark mt-4 overflow-hidden rounded-xl border border-border bg-background text-foreground">
            <div className="grid gap-px bg-border sm:grid-cols-2 lg:grid-cols-4">
              {supportingCapabilities.map((cap) => {
                const tileImage = cap.homeImage ?? cap.heroImage;

                return (
                  <ActionLink
                    key={cap.slug}
                    href={capabilityHref(cap.slug)}
                    variant="card"
                  >
                    <div className="flex h-full flex-col gap-4 bg-background p-6 transition-all duration-300 ease-in-out hover:bg-accent">
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight">
                          {cap.name}
                        </h3>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {cap.tagline}
                        </p>
                      </div>
                      <div className="relative min-h-32 flex-1 overflow-hidden rounded-xl sm:min-h-24">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={tileImage.src}
                          alt=""
                          width={tileImage.width}
                          height={tileImage.height}
                          className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                      <span
                        className={cn(
                          linkVariants({ variant: "text" }),
                          "group-hover:underline",
                        )}
                      >
                        View capability
                        <LinkArrow />
                      </span>
                    </div>
                  </ActionLink>
                );
              })}

              {/* Safety culture tile */}
              <ActionLink href="/how-we-work/" variant="card">
                <div className="flex h-full flex-col justify-between gap-6 bg-background p-6 transition-all duration-300 ease-in-out hover:bg-accent">
                  <div>
                    <ShieldCheck className="size-7 text-highlight" />
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">
                      The Safe Way is the Only Way
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      Our unwavering focus on safe work practices protects our
                      people, our partners, our customers and the communities we
                      work in.
                    </p>
                  </div>
                  <span
                    className={cn(
                      linkVariants({ variant: "text" }),
                      "group-hover:underline",
                    )}
                  >
                    How we work
                    <LinkArrow />
                  </span>
                </div>
              </ActionLink>

              {/* Workshop capacity tile */}
              <ActionLink href="/contact/" variant="card">
                <div className="flex h-full flex-col justify-between gap-6 bg-background p-6 transition-all duration-300 ease-in-out hover:bg-accent">
                  <div>
                    <Warehouse className="size-7 text-highlight" />
                    <h3 className="mt-4 text-lg font-semibold tracking-tight">
                      {workshopCopy.heading}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
                      <Stat
                        value={workshopFacts.undercoverArea}
                        label="Workshop floor"
                        size="sm"
                      />
                      <Stat
                        value={workshopFacts.hardstandArea}
                        label="Hardstand & laydown"
                        size="sm"
                      />
                    </div>
                  </div>
                  <span
                    className={cn(
                      linkVariants({ variant: "text" }),
                      "group-hover:underline",
                    )}
                  >
                    Contact the team
                    <LinkArrow />
                  </span>
                </div>
              </ActionLink>
            </div>
          </div>
        </Container>
      </section>

      {/* ============ MARKETS ============ */}
      <MarketSelector
        title="Built for critical sectors"
        sectors={marketSectors}
        summary={marketsSummary}
        backdrop={marketsBackdrop}
      />

      {/* ============ HOW WE WORK ============ */}
      <section className="pb-14 pt-10 sm:pb-20 sm:pt-14">
        <Container>
          <SectionHeading
            title="Outcomes, not just capabilities"
            lead="Customers work with BMC to reduce risk, meet timelines and keep critical assets operating. Here's how work moves from first conversation to safe delivery."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {howWeWork.map((step) => (
              <div
                key={step.title}
                className="group bg-card p-6 transition-all duration-300 ease-in-out hover:bg-accent"
              >
                <h3 className="text-base font-semibold tracking-tight">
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

      {/* ============ IMPACT CALLOUT ============ */}
      <section className="dark relative overflow-hidden bg-background pb-20 pt-14 text-foreground sm:pb-28 sm:pt-20">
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
              <h2 className="text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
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
                <ActionLink href="/about/" variant="primary" arrow>
                  Our story
                </ActionLink>
              </div>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border">
              {impactStats.map((s) => (
                <div key={s.label} className="bg-card px-6 py-5 sm:px-7">
                  <Stat value={s.value} label={s.label} size="lg" layout="row" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </section>

      {/* ============ SOCIAL PROOF ============ */}
      <section className="pb-16 sm:pb-20">
        <Container className="pb-12">
          <SectionHeading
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

      <CtaBanner />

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
    </main>
  );
}
