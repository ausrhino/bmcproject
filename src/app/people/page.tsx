import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { apprentices, headcount, yearsDelivering } from "@/data/claims";
import { people } from "@/data/people";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Our People",
  description:
    "At BMC Group, our people are the key to our ongoing success — experienced leadership, excellent staff retention and a growing local apprentice program.",
  path: "/people/",
});

function initials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("");
}

export default function PeoplePage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="Our people"
        title="Experienced people who know the work, the sites and the expectations"
        lead="We recognise our people are the key to our ongoing success. As we grow, we remain committed to the friendly, hands-on culture that delivers great results for our customers."
        image="/assets/images/general/bmc-group-team-members-on-site.webp"
      />

      {/* Workforce stats */}
      <section className="border-b border-border bg-card">
        <Container>
          <div className="grid grid-cols-2 divide-border md:grid-cols-4 md:divide-x">
            {[
              { value: headcount.display, label: `Local ${headcount.label}` },
              { value: String(apprentices.current), label: "Apprentices today" },
              { value: apprentices.intakePerYear, label: "New apprentices each year" },
              { value: yearsDelivering.display, label: "Years of local delivery" },
            ].map((s) => (
              <div key={s.label} className="px-4 py-8 text-center md:px-6">
                <Stat value={s.value} label={s.label} className="mx-auto" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Leadership */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="01"
            eyebrow="Key people"
            title="Leadership on the ground"
            lead="Accountable leaders with decades of experience across power, resources, oil and gas, and infrastructure."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {people.map((person) => (
              <Card
                key={person.name}
                className="border-border transition-all duration-300 ease-in-out hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardContent className="flex gap-5">
                  <div
                    aria-hidden
                    className="flex size-14 shrink-0 items-center justify-center rounded-md bg-primary font-display text-lg font-semibold text-primary-foreground"
                  >
                    {initials(person.name)}
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold tracking-tight">
                      {person.name}
                    </h3>
                    <p className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-primary">
                      {person.role}
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      {person.bio}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Retention & investment */}
      <section className="dark bg-background bg-blueprint py-16 text-foreground sm:py-24">
        <Container className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            index="02"
            eyebrow="Workforce investment"
            title="We invest in our workforce for the long term"
            lead="Strong staff retention, experienced tradespeople and a growing apprentice program mean customers deal with people who understand the work — and who stay."
          />
          <div className="flex flex-col gap-4">
            <p className="leading-relaxed text-muted-foreground">
              We are committed to attracting, developing and retaining people
              who are highly competent, live the Monadelphous values, and
              actively contribute to the long-term success of the business —
              building local skills and capability across the Latrobe Valley.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button
                asChild
                className="transition-all duration-300 ease-in-out hover:opacity-90"
              >
                <Link href="/careers/">
                  Careers at BMC
                  <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
