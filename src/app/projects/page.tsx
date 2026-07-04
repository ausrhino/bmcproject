import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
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
    <main id={mainContentId}>
      <PageHero
        eyebrow="Our experience"
        title="A track record measured in decades, not deliverables"
        lead="Having delivered exceptional results for more than 20 years, BMC Group has earned a reputation for delivering technically complex projects to the highest safety and quality standards."
        image="/assets/images/projects/bmc-group-project-loy-yang-a-electrical-services.webp"
      />

      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            eyebrow="Selected projects"
            title="Recent and ongoing works"
            lead="Long-term agreements and repeat engagements are the strongest proof of trust — many of these relationships span a decade or more."
          />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <Card
                key={`${p.client}-${p.title}`}
                className="group gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="relative h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.image.src}
                    alt={`${p.client} — ${p.title}`}
                    width={p.image.width}
                    height={p.image.height}
                    className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <Badge className="absolute left-3 top-3 font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                    {p.market}
                  </Badge>
                </div>
                <CardContent className="flex flex-1 flex-col p-6">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-primary">
                    {p.client}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {p.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {p.location}
                    </p>
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {p.period}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner
        title="Want the full project history?"
        copy="Our capability statement covers contracts, clients and scopes across fabrication, mechanical, civil, E&I, transmission and shutdowns."
      />
    </main>
  );
}
