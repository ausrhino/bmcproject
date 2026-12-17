import type { Metadata } from "next";
import { ActionLink } from "@/components/ui/link";
import { CapabilityCard } from "@/components/capability-card";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { PageSection } from "@/components/page-section";
import {
  capabilitiesHref,
  capabilitiesPage,
  publishedCapabilities,
} from "@/data/capabilities";
import { site } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { skipTarget } from "@/lib/skip-target";

export const metadata: Metadata = buildPageMetadata({
  title: "Capabilities",
  description: capabilitiesPage.metaDescription,
  path: capabilitiesHref,
});

export default function CapabilitiesPage() {
  return (
    <main {...skipTarget(mainContentId)}>
      <PageHero
        title="Capabilities"
        lead={capabilitiesPage.intro}
        image="/assets/images/general/bmc-group-team-on-industrial-site.webp"
        imageAlt="BMC team members on an industrial site"
      />

      <PageSection
        spacing="lead"
        heading="What we do"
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
          {publishedCapabilities.map((capability) => (
            <CapabilityCard key={capability.slug} capability={capability} />
          ))}
        </div>
      </PageSection>

      <CtaBanner />
    </main>
  );
}
