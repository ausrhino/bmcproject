import { MOTION } from "@/lib/motion";
import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow } from "@/components/ui/link";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { Photo } from "@/components/photo";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import {
  certificationList,
  established,
  headcount,
  monadelphous,
  yearsDelivering,
} from "@/data/claims";
import { guidingPrinciples, site, values } from "@/data/site";
import { brandLogos } from "@/data/brand";
import { contactAction } from "@/data/contact";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Who We Are",
  description: `BMC is a maintenance and construction services contractor delivering positive project outcomes across Victoria for more than ${yearsDelivering.count} years.`,
  path: "/about/",
});

export default function AboutPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title={`More than ${yearsDelivering.count} years of positive project outcomes`}
        lead={`BMC is a maintenance and construction services contractor that has successfully delivered across Victoria for more than ${yearsDelivering.count} years, with the personnel, knowledge, experience, facilities and equipment to execute projects from the ground up.`}
        image="/assets/images/general/bmc-group-team-group-photo.webp"
      />

      {/* Guiding principles */}
      <section className="pb-14 pt-12 sm:pb-20 sm:pt-14">
        <Container>
          <SectionHeading
            title="What you can hold us to"
            lead="Three commitments we make on every job, from a single service call to a multi-year program."
          />
          <div className="mt-9 grid gap-4 sm:gap-5 md:grid-cols-3">
            {guidingPrinciples.map((p) => (
              <Card
                key={p.title}
                className={`group border-border bg-card py-0 ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10`}
              >
                <CardContent className="p-6 sm:p-7">
                  <div className={`flex size-12 items-center justify-center rounded-xl bg-secondary text-secondary-foreground ${MOTION} group-hover:bg-primary group-hover:text-primary-foreground`}>
                    <p.icon aria-hidden className="size-6" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">{p.copy}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="border-y border-border bg-card py-16 sm:py-20">
        <Container>
          <SectionHeading
            title="A compass at the core of our culture"
            lead="Our values are the documented standards and principles central to how things are done at BMC."
            align="center"
          />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
            {values.map((v) => (
              <Card
                key={v.name}
                className={`border-border text-center ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5`}
              >
                <CardContent className="flex flex-col items-center gap-4">
                  <div className="flex size-16 items-center justify-center rounded-[1.35rem] bg-secondary text-foreground">
                    <v.icon className="size-11" />
                  </div>
                  <p className="text-sm font-semibold tracking-tight">
                    {v.name}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Monadelphous backing */}
      <section className="dark relative overflow-hidden bg-background py-20 text-foreground sm:py-28">
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-50" />
        <Container className="relative grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              A wholly owned subsidiary of Monadelphous
            </h2>
            <p className="mt-5 max-w-xl text-muted-foreground">
              For over {monadelphous.years} years, Monadelphous has been trusted to
              deliver engineering construction, maintenance and industrial
              services to leading companies in the resources, energy and
              infrastructure sectors across Australia and overseas, with
              engineers, tradespeople and problem-solvers who construct and
              maintain critical assets across all stages of the asset lifecycle.
            </p>
            <p className="mt-4 max-w-xl text-muted-foreground">
              BMC remains locally based and strongly connected to the Latrobe
              Valley, with the added backing, systems and resources of a Tier 1
              Australian company.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-6">
              <Photo
                asset={brandLogos.monadelphous}
                transform={false}
                className="h-8 w-auto"
              />
              <ActionLink
                href={site.monadelphousUrl}
                variant="secondary"
                arrow
                newTab
              >
                {site.monadelphousHost}
              </ActionLink>            </div>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            {[
              { value: monadelphous.yearsDisplay, label: "Years of Monadelphous" },
              { value: monadelphous.peopleDisplay, label: "People incl. subcontractors" },
              { value: established.display, label: "BMC established" },
              { value: headcount.display, label: `BMC ${headcount.label}` },
            ].map((stat) => (
              <div key={stat.label} className="bg-card p-7">
                <Stat value={stat.value} label={stat.label} size="lg" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Cross links */}
      <section className="py-16 sm:py-20">
        <Container className="grid gap-4 md:grid-cols-2">
          {[
            {
              href: contactAction("start").href,
              title: "Talk to our team",
              copy: "Experienced leadership, excellent retention and a growing apprentice program. Start the conversation.",
            },
            {
              href: "/how-we-work/",
              title: "How we work",
              copy: `Safety as culture, ${certificationList} certification and systems that integrate with yours.`,
            },
          ].map((item) => (
            <ActionLink key={item.href} href={item.href} variant="card">
              <Card className={`h-full border-border ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5`}>
                <CardContent className="flex items-center justify-between gap-6">
                  <div>
                    <h3 className="text-xl font-semibold tracking-tight">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {item.copy}
                    </p>
                  </div>
                  <LinkArrow className="shrink-0 text-xl text-link" />
                </CardContent>
              </Card>
            </ActionLink>
          ))}
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
