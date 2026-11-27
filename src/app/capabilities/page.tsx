import type { Metadata } from "next";
import { ActionLink } from "@/components/ui/link";
import { CapabilityCard } from "@/components/capability-card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import {
  capabilitiesHref,
  capabilitiesPage,
  publishedCapabilities,
} from "@/data/capabilities";
import { site } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Capabilities",
  description: capabilitiesPage.metaDescription,
  path: capabilitiesHref,
});

export default function CapabilitiesPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title="Capabilities"
        lead={capabilitiesPage.intro}
        image="/assets/images/general/bmc-group-team-on-industrial-site.webp"
      />

      <section className="pb-16 pt-14 sm:pb-24 sm:pt-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading title="What we do" />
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
            {publishedCapabilities.map((capability) => (
              <CapabilityCard key={capability.slug} capability={capability} />
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
