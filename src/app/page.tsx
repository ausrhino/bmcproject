import type { Metadata } from "next";
import {
  HeartHandshake,
  ShieldCheck,
  Warehouse,
} from "lucide-react";
import { ActionLink, CardTextLink } from "@/components/ui/link";
import { CapabilityCard } from "@/components/capability-card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { Eyebrow } from "@/components/eyebrow";
import { HeroSlides } from "@/components/hero-slides";
import { HowWeWorkSteps } from "@/components/how-we-work-steps";
import { ImageCard } from "@/components/image-card";
import { LogoMarquee } from "@/components/logo-marquee";
import { PageSection } from "@/components/page-section";
import { Photo } from "@/components/photo";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { TestimonialCard } from "@/components/testimonial-card";
import { MarketSelector } from "@/components/market-selector";
import {
  capabilitiesHref,
  capabilityHref,
  publishedCapabilities,
} from "@/data/capabilities";
import {
  apprentices,
  impactStats,
  monadelphous,
  snapshotStats,
  workshopCopy,
  workshopFacts,
  yearsDelivering,
} from "@/data/claims";
import { brandLogos } from "@/data/brand";
import { contactAction } from "@/data/contact";
import { imageAsset } from "@/data/image-assets";
import { marketSectors, marketsBackdrop, marketsSummary } from "@/data/markets";
import { site, testimonials } from "@/data/site";
import { IMAGE_SIZES } from "@/lib/images";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { skipTarget } from "@/lib/skip-target";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

/**
 * The home grid reads each capability's `featured` placement: the core trades
 * take a photograph card and the supporting services a compact tile in the
 * band under the grid. Order still follows the client's list.
 */
const coreCapabilities = publishedCapabilities.filter(
  (capability) => capability.featured === "core",
);

const supportingCapabilities = publishedCapabilities.filter(
  (capability) => capability.featured === "supporting",
);

export const metadata: Metadata = buildPageMetadata({
  description: site.description,
  path: "/",
});

export default function Home() {
  return (
    <main {...skipTarget(mainContentId)}>
      {/* ============ HERO ============ */}
      <PageSection tone="dark" spacing="none" sectionClassName="relative">
        <HeroSlides />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-background/90 from-0% via-background/80 via-50% to-background/25 lg:bg-linear-to-r lg:from-background lg:from-0% lg:via-background/90 lg:via-50% lg:to-transparent"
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
            <ActionLink
              href={contactAction("start").href}
              variant="primary"
              size="lg"
              arrow
            >
              Discuss your project
            </ActionLink>
            <ActionLink
              href={capabilitiesHref}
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
            <div className="grid grid-cols-2 gap-px bg-border lg:grid-cols-3">
              {snapshotStats.map((s) => (
                <div key={s.label} className="bg-card px-4 py-2.5 sm:px-6">
                  <Stat value={s.value} label={s.label} size="sm" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </PageSection>

      {/* ============ BENTO GRID — WHAT WE DO ============ */}
      <PageSection
        id="what-we-do"
        spacing="hero"
        heading="A true turnkey partner, from the ground up"
        lead="Fabrication, civil, structural, mechanical, electrical, high voltage plant and testing and commissioning, with rope access and plant and equipment servicing behind the core trades."
        action={
          <ActionLink
            href={site.capabilityStatement}
            variant="secondary"
            arrow
            newTab
            fileType="PDF"
          >
            Capability statement
          </ActionLink>
        }
      >
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {coreCapabilities.map((cap) => (
            <CapabilityCard key={cap.slug} capability={cap} />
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
                  <div className={`flex h-full flex-col gap-4 bg-background p-6 ${MOTION} hover:bg-accent`}>
                    <div>
                      <h3 className="text-lg font-semibold tracking-tight">
                        {cap.name}
                      </h3>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {cap.tagline}
                      </p>
                    </div>
                    <div className="relative min-h-32 flex-1 overflow-hidden rounded-xl sm:min-h-24">
                      <Photo
                        asset={tileImage}
                        sizes={IMAGE_SIZES.card}
                        ariaHidden
                        className={`size-full object-cover ${MOTION} group-hover:scale-105`}
                      />
                    </div>
                    <CardTextLink>View capability</CardTextLink>
                  </div>
                </ActionLink>
              );
            })}

            {/* Safety culture tile */}
            <ActionLink href="/how-we-work/" variant="card">
              <div className={`flex h-full flex-col justify-between gap-6 bg-background p-6 ${MOTION} hover:bg-accent`}>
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
                <CardTextLink>How we work</CardTextLink>
              </div>
            </ActionLink>

            {/* Workshop capacity tile */}
            <ActionLink href={contactAction("start").href} variant="card">
              <div className={`flex h-full flex-col justify-between gap-6 bg-background p-6 ${MOTION} hover:bg-accent`}>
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
                <CardTextLink>Contact the team</CardTextLink>
              </div>
            </ActionLink>
          </div>
        </div>
      </PageSection>

      {/* ============ MARKETS ============ */}
      <MarketSelector
        title="Built for critical sectors"
        sectors={marketSectors}
        summary={marketsSummary}
        backdrop={marketsBackdrop}
      />

      {/* ============ SOCIAL PROOF ============ */}
      <PageSection spacing="teaser">
        <div className="pb-12">
          <SectionHeading
            title="A trusted delivery partner"
            lead="Much of BMC's growth has come through repeat work, referrals and long-standing customer relationships, trust built through safe delivery and practical problem solving."
          />
        </div>
      </PageSection>
      {/* The logo strip is its own band, so it runs edge to edge like the ink
          bands; the heading and the testimonials keep the content column. */}
      <LogoMarquee />
      <PageSection spacing="teaser">
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {testimonials.map((t) => (
            <TestimonialCard key={t.attribution} {...t} />
          ))}
        </div>
      </PageSection>

      {/* ============ IMPACT CALLOUT ============ */}
      <PageSection
        tone="dark"
        spacing="hero"
        sectionClassName="relative isolate [overflow-y:clip]"
      >
        {/* The photograph is the band's, not the content column's: it is placed
            against the positioned section and scaled up so it reaches across the
            full width, rather than sitting as a card inside the column with the
            grid showing around it. */}
        <Photo
          asset={imageAsset(
            "/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
            "Fabricated valve skids for the EGP Reversal and Expansion Project",
          )}
          ariaHidden
          sizes={IMAGE_SIZES.hero}
          className="absolute inset-0 size-full scale-125 object-cover object-center opacity-30"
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
                  <Photo
                    asset={brandLogos.monadelphous}
                    transform={false}
                    className="h-8 w-auto"
                  />
                </ActionLink>
                <ActionLink href="/about/" variant="primary" arrow>
                  Our story
                </ActionLink>
              </div>
            </div>
            <div className="relative grid gap-px overflow-hidden rounded-lg border border-border bg-border">
              {impactStats.map((s) => (
                <div key={s.label} className="bg-card px-6 py-5 sm:px-7">
                  <Stat value={s.value} label={s.label} size="lg" layout="row" />
                </div>
              ))}
            </div>
          </div>
        </Container>
      </PageSection>

      {/* ============ HOW WE WORK ============ */}
      <PageSection
        spacing="aside"
        heading="Outcomes, not just capabilities"
        lead="Customers work with BMC to reduce risk, meet timelines and keep critical assets operating. Here's how work moves from first conversation to safe delivery."
      >
        <HowWeWorkSteps />
      </PageSection>

      <CtaBanner />

      {/* ============ COMMUNITY TEASER ============ */}
      <PageSection spacing="loose" sectionClassName="border-b border-border">
        <ActionLink href="/community/" variant="card">
          <ImageCard hover="group" shadow="xl" accent className="overflow-hidden">
            <div className="grid md:grid-cols-[minmax(16rem,0.8fr)_minmax(0,1.2fr)]">
              <div className="relative min-h-64 overflow-hidden md:min-h-80">
              {/* The photo fills the card's own top-left corner at every
                    breakpoint; the smaller rounded corner belongs to the card. */}
                <Photo
                  asset={imageAsset(
                    "/assets/images/general/bmc-group-team-group-photo.webp",
                    "BMC team gathered together",
                  )}
                  sizes={IMAGE_SIZES.half}
                  className={`absolute inset-0 size-full rounded-[0.6875rem] object-cover md:rounded-l-xl md:rounded-tr-[0.6875rem] ${MOTION} group-hover:scale-105`}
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
                <CardTextLink className="mt-7">Our community</CardTextLink>
              </div>
            </div>
          </ImageCard>
        </ActionLink>
      </PageSection>
    </main>
  );
}
