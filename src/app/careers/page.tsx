import type { Metadata } from "next";
import { GraduationCap, Linkedin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow } from "@/components/ui/link";
import { Container } from "@/components/container";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { capabilityHref } from "@/data/capabilities";
import { careersRolesIntro, roleGroups } from "@/data/careers";
import {
  apprentices,
  headcount,
  monadelphous,
  workshopCopy,
  workshopFacts,
  yearsDelivering,
} from "@/data/claims";
import { contactAction } from "@/data/contact";
import { contact } from "@/data/contact";
import { values } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

/** Every application call to action is the one "apply" intent. */
const apply = contactAction("apply");

export const metadata: Metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Civil, mechanical, electrical and instrumentation trades, apprenticeships and professional roles with BMC in the Latrobe Valley. Apply through Monadelphous Careers.",
  path: "/careers/",
});

export default function CareersPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title="Do work that keeps Victoria running"
        lead="We hire across civil, mechanical, electrical and instrumentation, and we grow our own through apprenticeships. Join a friendly, hands-on team delivering real projects across power, water, oil and gas and renewables, with the stability of a Tier 1 national backing and a culture people stay for."
        image="/assets/images/services/testing-commissioning/bmc-group-tc-technician-service-van.webp"
      />

      {/* Why BMC */}
      <section className="border-b border-border bg-card">
        <Container>
          <div className="grid grid-cols-2 divide-border md:grid-cols-4 md:divide-x">
            {[
              { value: headcount.display, label: `Local ${headcount.label}` },
              { value: yearsDelivering.display, label: yearsDelivering.label },
              { value: String(workshopFacts.count), label: "Morwell workshops" },
              { value: monadelphous.peopleDisplay, label: "Monadelphous network" },
            ].map((s) => (
              <div key={s.label} className="px-4 py-8 text-center md:px-6">
                <Stat value={s.value} label={s.label} className="mx-auto" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Roles */}
      <section className="py-8 sm:py-12">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              title="Roles we hire for"
              lead={careersRolesIntro}
            />
            <ActionLink
              href={apply.href}
              variant="primary"
              size="lg"
              arrow
              newTab
              className="shrink-0"
            >
              View current vacancies
            </ActionLink>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {roleGroups.map((group) => (
              <Card
                key={group.title}
                className="flex h-full flex-col gap-0 border-border p-6"
              >
                <h3 className="text-lg font-semibold tracking-tight">
                  {group.title}
                </h3>
                <p className="mt-3 text-sm text-muted-foreground">
                  {group.copy}
                </p>
                <ul className="mt-5 grid gap-x-6 gap-y-2 text-sm text-muted-foreground sm:grid-cols-2">
                  {group.roles.map((role) => (
                    <li key={role} className="flex gap-2">
                      <span aria-hidden className="text-link">
                        ·
                      </span>
                      {role}
                    </li>
                  ))}
                </ul>
                {group.capabilitySlug ? (
                  <ActionLink
                    href={capabilityHref(group.capabilitySlug)}
                    variant="text"
                    className="mt-auto pt-6"
                  >
                    See the work
                    <LinkArrow />
                  </ActionLink>
                ) : null}
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Retention & investment */}
      <section className="dark bg-background bg-blueprint py-8 text-foreground sm:py-12">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            title="We invest in our workforce for the long term"
            lead="Strong staff retention, experienced tradespeople and a growing apprentice program mean customers deal with people who understand the work and who stay."
          />
          <div className="flex flex-col gap-4">
            <p className="text-muted-foreground">
              We are committed to attracting, developing and retaining people
              who are highly competent, live the Monadelphous values, and
              actively contribute to the long-term success of the business,
              building local skills and capability across the Latrobe Valley.
            </p>
            <div className="flex flex-wrap gap-3">
              <ActionLink href={contactAction("start").href} variant="secondary" arrow>
                Contact our team
              </ActionLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Apprenticeships */}
      <section id="apprenticeships" className="scroll-mt-24 py-8 sm:py-12">
        <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              title="Start your trade where trades are respected"
              lead={`BMC reinvests in its workforce through apprenticeships and training: ${apprentices.current} apprentices across the business today, with ${apprentices.intakeWords} new apprentices taken on each year.`}
            />
            <p className="mt-6 text-sm text-muted-foreground">
              You&rsquo;ll learn across {workshopCopy.count} and live sites,
              alongside tradespeople with decades of experience, in a business
              with excellent staff retention and a genuine learning culture.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ActionLink href={apply.href} variant="primary" arrow newTab>
                Register your interest
              </ActionLink>
              <ActionLink
                href={contact.linkedin}
                variant="secondary"
                arrow
                newTab
              >
                <Linkedin aria-hidden />
                Follow us on LinkedIn
              </ActionLink>
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Applications are managed through Monadelphous Careers, where you
              can search current vacancies or create a profile.
            </p>
          </div>
          <Card className="border-border">
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-md bg-secondary">
                  <GraduationCap className="size-6 text-secondary-foreground" />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">
                  What we look for
                </h3>
              </div>
              <ul className="mt-6 list-disc space-y-3 pl-5 text-sm text-muted-foreground marker:text-link">
                <li>People who are highly competent, or hungry to become so</li>
                <li>A genuine commitment to safety, every day, every task</li>
                <li>Team players who live the values below</li>
                <li>Pride in quality outcomes and local reputation</li>
              </ul>
              <div className="mt-7 grid grid-cols-5 gap-2">
                {values.map((v) => (
                  <div key={v.name} className="flex flex-col items-center gap-2 text-center">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <v.icon className="size-7" />
                    </div>
                    <span className="text-xs leading-tight text-muted-foreground">
                      {v.name}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </Container>
      </section>

      {/* CTA */}
      <section className="dark bg-background bg-blueprint py-8 text-foreground sm:py-12">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              No open role listed? Create a profile.
            </h2>
            <p className="mt-3 text-muted-foreground">
              All BMC recruitment is managed through Monadelphous Careers.
              Search current vacancies or create a profile and the team will be
              in touch when a role opens.
            </p>
          </div>
          <ActionLink
            href={apply.href}
            variant="primary"
            size="lg"
            arrow
            newTab
            className="shrink-0"
          >
            Get in touch
          </ActionLink>
        </Container>
      </section>
    </main>
  );
}
