import type { Metadata } from "next";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { PageSection } from "@/components/page-section";
import { Photo } from "@/components/photo";
import { ProjectGallery } from "@/components/project-gallery";
import { brandLogos } from "@/data/brand";
import { yearsDelivering } from "@/data/claims";
import { projects } from "@/data/projects";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { skipTarget } from "@/lib/skip-target";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Experience",
  description:
    "Technically complex projects delivered to the highest safety and quality standards: power, water, oil and gas, renewables and infrastructure across Victoria and beyond.",
  path: "/projects/",
});

export default function ProjectsPage() {
  return (
    <main {...skipTarget(mainContentId)}>
      <PageHero
        title="A track record measured in decades, not deliverables"
        lead={`Having delivered exceptional results for more than ${yearsDelivering.count} years, BMC has earned a reputation for delivering technically complex projects to the highest safety and quality standards.`}
        image="/assets/images/projects/bmc-group-project-loy-yang-a-electrical-services.webp"
        imageAlt="Electrical services work at Loy Yang A power station"
      />

      <PageSection
        spacing="lead"
        heading="Recent and ongoing works"
        lead="Long-term agreements and repeat engagements are the strongest proof of trust, and many of these relationships span a decade or more."
        action={
          <Photo
            asset={brandLogos.bmcPrimary}
            transform={false}
            ariaHidden
            className="hidden h-28 w-auto shrink-0 sm:block"
          />
        }
      >
        <ProjectGallery projects={projects} />
      </PageSection>

      <CtaBanner
        title="Want the full project history?"
        copy="Our capability statement covers contracts, clients and scopes across fabrication, mechanical, civil, E&I, transmission and shutdowns."
      />
    </main>
  );
}
