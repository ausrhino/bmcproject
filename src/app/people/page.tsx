import type { Metadata } from "next";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { LinkedInLink } from "@/components/linkedin-link";
import { PageHero } from "@/components/page-hero";
import { PersonAvatar } from "@/components/person-avatar";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import { apprentices, headcount, yearsDelivering } from "@/data/claims";
import { people } from "@/data/people";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Our People",
  description:
    "At BMC, our people are the key to our ongoing success, with experienced leadership, excellent staff retention and a growing local apprentice program.",
  path: "/people/",
});

export default function PeoplePage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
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

      <CtaBanner />

      {/* Leadership */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            title="Leadership on the ground"
            lead="Accountable leaders with decades of experience across power, resources, oil and gas, and infrastructure."
          />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {people.map((person) => (
              <Card
                key={person.slug}
                id={person.slug}
                className="scroll-mt-28 border-border transition-all duration-300 ease-in-out hover:border-link hover:shadow-lg hover:shadow-primary/5 target:border-link target:ring-2 target:ring-ring target:ring-offset-2 target:ring-offset-background sm:scroll-mt-32"
              >
                <CardContent className="flex gap-5">
                  <PersonAvatar name={person.name} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-lg font-semibold tracking-tight">
                          {person.name}
                        </h3>
                        <p className="text-xs font-medium text-link">
                          {person.role}
                        </p>
                      </div>
                      {person.linkedin ? (
                        <LinkedInLink
                          name={person.name}
                          href={person.linkedin}
                        />
                      ) : null}
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {person.bio}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
