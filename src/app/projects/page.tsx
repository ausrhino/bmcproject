import type { Metadata } from "next";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { ProjectGallery } from "@/components/project-gallery";
import { SectionHeading } from "@/components/section-heading";
import { yearsDelivering } from "@/data/claims";
import { projects } from "@/data/projects";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Our Experience",
  description:
    "Technically complex projects delivered to the highest safety and quality standards — power, water, oil and gas, renewables and infrastructure across Victoria and beyond.",
  path: "/projects/",
});

export default function ProjectsPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        eyebrow="Our experience"
        title="A track record measured in decades, not deliverables"
        lead={`Having delivered exceptional results for more than ${yearsDelivering.count} years, BMC has earned a reputation for delivering technically complex projects to the highest safety and quality standards.`}
        image="/assets/images/projects/bmc-group-project-loy-yang-a-electrical-services.webp"
      />

      <section className="pb-16 pt-14 sm:pb-24 sm:pt-16">
        <Container>
          <SectionHeading
            eyebrow="Selected projects"
            title="Recent and ongoing works"
            lead="Long-term agreements and repeat engagements are the strongest proof of trust — many of these relationships span a decade or more."
          />
          <ProjectGallery projects={projects} />
        </Container>
      </section>

      <CtaBanner
        title="Want the full project history?"
        copy="Our capability statement covers contracts, clients and scopes across fabrication, mechanical, civil, E&I, transmission and shutdowns."
      />
    </main>
  );
}
