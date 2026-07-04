import type { Metadata } from "next";
import { ArrowUpRight, Linkedin, Mail, MapPin, Phone, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { site, workshops } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description:
    "Talk to BMC Group about your project — three major workshops over 13 acres in Morwell, Victoria, with crews ready for sites across the state and beyond.",
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="Contact"
        title="Talk to a team that delivers what it promises"
        lead="Whether it's an urgent breakdown, a shutdown scope or a multi-year program — start the conversation and we'll bring the right people."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="transition-all duration-300 ease-in-out hover:opacity-90"
          >
            <a href={`mailto:${site.contact.email}`}>
              <Mail />
              {site.contact.email}
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="transition-all duration-300 ease-in-out"
          >
            <a href={`tel:${site.contact.phone.replace(/\s/g, "")}`}>
              <Phone />
              {site.contact.phone}
            </a>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="transition-all duration-300 ease-in-out"
          >
            <a href={site.contact.linkedin} target="_blank" rel="noopener">
              <Linkedin />
              LinkedIn
              <ArrowUpRight />
            </a>
          </Button>
        </div>
      </PageHero>

      {/* Workshops */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="01"
            eyebrow="Our locations"
            title="Three major workshops. Thirteen acres. One postcode."
            lead="Significant laydown capacity lets BMC prepare and transport items to site as required, on a controlled and managed delivery program."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {workshops.map((w) => (
              <Card
                key={w.name}
                className="group gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="relative h-44 overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={w.image.src}
                    alt=""
                    width={w.image.width}
                    height={w.image.height}
                    className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                    loading="lazy"
                  />
                </div>
                <CardContent className="p-6">
                  <h3 className="font-display text-lg font-semibold leading-snug tracking-tight">
                    {w.name}
                  </h3>
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    {w.address}
                  </p>
                  <div className="mt-4 flex gap-6 border-t border-border pt-4">
                    {w.specs.map((s) => (
                      <div key={s.label}>
                        <p className="font-display text-base font-semibold">{s.value}</p>
                        <p className="font-mono text-[0.6rem] uppercase tracking-[0.16em] text-muted-foreground">
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Fleet servicing callout */}
          <Card className="mt-10 border-border bg-secondary text-secondary-foreground">
            <CardContent className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <Wrench className="mt-1 size-6 shrink-0" />
                <div>
                  <p className="font-display text-lg font-semibold tracking-tight">
                    Fleet servicing enquiries
                  </p>
                  <p className="mt-1 text-sm leading-relaxed opacity-80">
                    Booking heavy equipment or vehicle servicing at our Morwell
                    service centre? Mention &ldquo;fleet servicing&rdquo; in your
                    enquiry and our mechanics will get back to you directly.
                  </p>
                </div>
              </div>
              <Button
                asChild
                className="shrink-0 transition-all duration-300 ease-in-out hover:opacity-90"
              >
                <a href={`mailto:${site.contact.email}?subject=Fleet servicing enquiry`}>
                  Enquire now
                </a>
              </Button>
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* National network */}
      <section className="border-t border-border bg-card py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              index="02"
              eyebrow="National network"
              title="Backed by a network across Australia and beyond"
              lead="The Monadelphous Group operates major offices in Perth and Brisbane with regional facilities across Australia — including BMC's workshops in Morwell — plus overseas operations in China, Mongolia, Papua New Guinea, Vietnam and the Philippines."
            />
            <Button
              asChild
              variant="outline"
              className="mt-7 transition-all duration-300 ease-in-out"
            >
              <a href={site.monadelphousUrl} target="_blank" rel="noopener">
                Visit monadelphous.com.au
                <ArrowUpRight />
              </a>
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border border-border bg-background p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/images/locations/bmc-group-operating-locations-australia.webp"
              alt="Map of BMC and Monadelphous operating locations across Australia"
              width={2753}
              height={1836}
              className="w-full object-contain"
              loading="lazy"
            />
          </div>
        </Container>
      </section>

      {/* Downloads / compliance strip */}
      <section className="py-12">
        <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/partner-logos/bsi-mark-of-trust.png"
              alt="BSI Mark of Trust — ISO 9001, ISO 14001, ISO 45001, AS/NZS 4801"
              width={3327}
              height={650}
              className="h-16 w-auto"
            />
            <div className="text-xs leading-relaxed text-muted-foreground">
              <p>{site.contact.abn}</p>
              <p>{site.contact.electricalLicence}</p>
            </div>
          </div>
          <Button
            asChild
            variant="outline"
            className="transition-all duration-300 ease-in-out"
          >
            <a href={site.capabilityStatement} target="_blank" rel="noopener">
              Download capability statement (PDF)
              <ArrowUpRight />
            </a>
          </Button>
        </Container>
      </section>
    </main>
  );
}
