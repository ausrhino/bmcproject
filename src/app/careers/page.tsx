import type { Metadata } from "next";
import { GraduationCap, Linkedin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { ActionLink, LinkArrow } from "@/components/ui/link";
import { PageHero } from "@/components/page-hero";
import { PageSection } from "@/components/page-section";
import { SectionHeading } from "@/components/section-heading";
import { StatStrip, type StatItem } from "@/components/stat-strip";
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
import { skipTarget } from "@/lib/skip-target";

/** Every application call to action is the one "apply" intent. */
const apply = contactAction("apply");

/** The figures under the hero. They move into `claims.ts` with ticket 231. */
const careersStats: StatItem[] = [
  { value: headcount.display, label: `Local ${headcount.label}` },
  { value: yearsDelivering.display, label: yearsDelivering.label },
  { value: String(workshopFacts.count), label: "Morwell workshops" },
  { value: monadelphous.peopleDisplay, label: "Monadelphous network" },
];

export const metadata: Metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Civil, mechanical, electrical and instrumentation trades, apprenticeships and professional roles with BMC in the Latrobe Valley. Apply through Monadelphous Careers.",
  path: "/careers/",
});

export default function CareersPage() {
  return (
    <main {...skipTarget(mainContentId)}>
      <PageHero
        title="Do work that keeps Victoria running"
        lead="We hire across civil, mechanical, electrical and instrumentation, and we grow our own through apprenticeships. Join a friendly, hands-on team delivering real projects across power, water, oil and gas and renewables, with the stability of a Tier 1 national backing and a culture people stay for."
        image="/assets/images/services/testing-commissioning/bmc-group-tc-technician-service-van.webp"
      />

      {/* Why BMC */}
      <PageSection
        tone="card"
        spacing="none"
        sectionClassName="border-b border-border"
      >
        <StatStrip stats={careersStats} label="BMC at a glance" />
      </PageSection>

      {/* Roles */}
      <PageSection
        spacing="compact"
        className="py-8 sm:py-12"
        heading="Roles we hire for"
        lead={careersRolesIntro}
        action={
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
        }
      >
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
      </PageSection>

      {/* Retention & investment */}
      <PageSection
        tone="dark"
        spacing="compact"
        className="grid gap-10 lg:grid-cols-2 lg:items-center"
      >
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
      </PageSection>

      {/* Apprenticeships */}
      <PageSection
        id="apprenticeships"
        spacing="compact"
        sectionClassName="scroll-mt-24"
        className="grid gap-12 lg:grid-cols-2 lg:items-center"
      >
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
      </PageSection>

      {/* CTA */}
      <PageSection
        tone="dark"
        spacing="compact"
        className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between"
      >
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
      </PageSection>
    </main>
  );
}
