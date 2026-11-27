import type { Metadata } from "next";
import { Linkedin, Mail, MapPin, Phone, Wrench } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink } from "@/components/ui/link";
import { Container } from "@/components/container";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { bsiMarkAlt, workshopCopy, workshopSpecs, workshops } from "@/data/claims";
import { contact, emailLink, phoneLink } from "@/data/contact";
import { site } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

const estimatingEmail = emailLink(contact.email.estimating);

export const metadata: Metadata = buildPageMetadata({
  title: "Contact",
  description: workshopCopy.contactMeta,
  path: "/contact/",
});

export default function ContactPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title="Talk to a team that delivers what they promise"
        lead="Whether it's an urgent breakdown, a shutdown scope or a multi-year program, start the conversation and we'll bring the right people."
      >
        <div className="mt-8 flex flex-wrap gap-3">
          <ActionLink href={estimatingEmail.href} variant="primary" size="lg">
            <Mail aria-hidden />
            {estimatingEmail.label}
          </ActionLink>
          <ActionLink href={phoneLink.href} variant="secondary" size="lg">
            <Phone aria-hidden />
            {phoneLink.label}
          </ActionLink>
          <ActionLink
            href={contact.linkedin}
            variant="secondary"
            size="lg"
            arrow
            newTab
          >
            <Linkedin aria-hidden />
            LinkedIn
          </ActionLink>
        </div>
      </PageHero>

      {/* Workshops */}
      <section className="pb-16 pt-14 sm:pb-24 sm:pt-16">
        <Container>
          <SectionHeading
            title={workshopCopy.contactTitle}
            lead={workshopCopy.contactLead}
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {workshops.map((w) => (
              <Card
                key={w.name}
                className="group gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10"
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
                  <h3 className="text-lg font-semibold leading-snug tracking-tight">
                    {w.name}
                  </h3>
                  <p className="mt-2 flex items-start gap-1.5 text-sm text-muted-foreground">
                    <MapPin className="mt-0.5 size-3.5 shrink-0" />
                    {w.address}
                  </p>
                  <div className="mt-4 flex gap-6 border-t border-border pt-4">
                    {workshopSpecs(w).map((s) => (
                      <div key={s.label}>
                        <p className="text-base font-semibold">{s.value}</p>
                        <p className="text-xs font-medium text-muted-foreground">
                          {s.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Plant and equipment servicing callout */}
          <Card className="mt-10 border-border bg-secondary text-secondary-foreground">
            <CardContent className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-4">
                <Wrench className="mt-1 size-6 shrink-0" />
                <div>
                  <p className="text-lg font-semibold tracking-tight">
                    Plant and equipment servicing enquiries
                  </p>
                  <p className="mt-1 text-sm opacity-80">
                    Booking heavy equipment or vehicle servicing at our Morwell
                    service centre? Mention &ldquo;plant and equipment
                    servicing&rdquo; in your enquiry and our mechanics will get
                    back to you directly.
                  </p>
                </div>
              </div>
              <ActionLink
                href={
                  emailLink(contact.email.serviceCentre, {
                    subject: "Plant and equipment servicing enquiry",
                  }).href
                }
                variant="primary"
                className="shrink-0"
              >
                Enquire now
              </ActionLink>
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* National network */}
      <section className="border-t border-border bg-card py-16 sm:py-20">
        <Container className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <SectionHeading
              title="Backed by a network across Australia and beyond"
              lead="Monadelphous operates major offices in Perth and Brisbane with regional facilities across Australia (including BMC's workshops in Morwell), plus overseas operations in China, Mongolia, Papua New Guinea, Vietnam and the Philippines."
            />
            <ActionLink
              href={site.monadelphousUrl}
              variant="secondary"
              arrow
              newTab
              className="mt-7"
            >
              Visit monadelphous.com.au
            </ActionLink>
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
      <section className="dark bg-background text-foreground py-12">
        <Container className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/brand/partner-logos/bsi-mark-of-trust-white.png"
            alt={bsiMarkAlt}
            width={2048}
            height={400}
            className="h-16 w-auto"
          />
          <ActionLink
            href={site.capabilityStatement}
            variant="secondary"
            arrow
            newTab
            fileType="PDF"
          >
            Download capability statement
          </ActionLink>
        </Container>
      </section>
    </main>
  );
}
