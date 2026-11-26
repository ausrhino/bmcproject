import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, GraduationCap, Linkedin, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { Eyebrow } from "@/components/eyebrow";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { apprentices, headcount, monadelphous, workshopCopy } from "@/data/claims";
import { contact, emailLink } from "@/data/contact";
import { values } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Careers",
  description:
    "Build a career with BMC Group in the Latrobe Valley — hands-on culture, real projects, strong retention and a growing apprentice program.",
  path: "/careers/",
});

export default function CareersPage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="Careers"
        title="Do work that keeps Victoria running"
        lead="Join a friendly, hands-on team delivering real projects across power, water, oil and gas and renewables — with the stability of a Tier 1 national backing and a culture people stay for."
        image="/assets/images/general/bmc-group-team-on-industrial-site.webp"
      />

      {/* Why BMC */}
      <section className="border-b border-border bg-card">
        <Container>
          <div className="grid grid-cols-2 divide-border md:grid-cols-4 md:divide-x">
            {[
              { value: headcount.display, label: `Local ${headcount.label}` },
              { value: String(apprentices.current), label: "Apprentices right now" },
              { value: apprentices.intakePerYear, label: "Apprentice intakes / year" },
              { value: monadelphous.peopleDisplay, label: "Monadelphous Group network" },
            ].map((s) => (
              <div key={s.label} className="px-4 py-8 text-center md:px-6">
                <Stat value={s.value} label={s.label} className="mx-auto" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Apprenticeships */}
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <div>
            <SectionHeading
              index="01"
              eyebrow="Apprenticeships"
              title="Start your trade where trades are respected"
              lead={`BMC reinvests in its workforce through apprenticeships and training — ${apprentices.current} apprentices across the business today, with ${apprentices.intakeWords} new apprentices taken on each year.`}
            />
            <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
              You&rsquo;ll learn across {workshopCopy.count} and live sites,
              alongside tradespeople with decades of experience — in a business
              with excellent staff retention and a genuine learning culture.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button
                asChild
                className="transition-all duration-300 ease-in-out hover:opacity-90"
              >
                <a href={emailLink(contact.email.estimating, { subject: "Careers at BMC" }).href}>
                  <Mail />
                  Register your interest
                </a>
              </Button>
              <Button
                asChild
                variant="outline"
                className="transition-all duration-300 ease-in-out"
              >
                <a href={contact.linkedin} target="_blank" rel="noopener">
                  <Linkedin />
                  Follow us on LinkedIn
                  <ArrowUpRight />
                </a>
              </Button>
            </div>
          </div>
          <Card className="border-border">
            <CardContent>
              <div className="flex items-center gap-4">
                <div className="flex size-12 items-center justify-center rounded-md bg-secondary">
                  <GraduationCap className="size-6 text-secondary-foreground" />
                </div>
                <p className="font-display text-lg font-semibold tracking-tight">
                  What we look for
                </p>
              </div>
              <ul className="mt-6 space-y-3 text-sm leading-relaxed text-muted-foreground">
                <li>— People who are highly competent, or hungry to become so</li>
                <li>— A genuine commitment to safety, every day, every task</li>
                <li>— Team players who live the values below</li>
                <li>— Pride in quality outcomes and local reputation</li>
              </ul>
              <div className="mt-7 grid grid-cols-5 gap-2">
                {values.map((v) => (
                  <div key={v.name} className="flex flex-col items-center gap-2 text-center">
                    <div className="flex size-10 items-center justify-center rounded-xl bg-secondary text-foreground">
                      <v.icon className="size-7" />
                    </div>
                    <span className="text-[0.6rem] leading-tight text-muted-foreground">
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
      <section className="dark bg-background bg-blueprint py-20 text-foreground sm:py-24">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl">
            <Eyebrow>Work with us</Eyebrow>
            <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              No open role listed? Talk to us anyway.
            </h2>
            <p className="mt-3 text-muted-foreground">
              We&rsquo;re always interested in skilled trades, engineers and
              problem-solvers who want to build a career in the Latrobe Valley.
            </p>
          </div>
          <Button
            asChild
            size="lg"
            className="shrink-0 transition-all duration-300 ease-in-out hover:opacity-90"
          >
            <Link href="/contact/">
              Get in touch
              <ArrowRight />
            </Link>
          </Button>
        </Container>
      </section>
    </main>
  );
}
