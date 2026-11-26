import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  HeartHandshake,
  Leaf,
  Trophy,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { apprentices } from "@/data/claims";
import { communityRelationships, communitySponsorship } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "Community",
  description:
    "BMC Group is proud to be part of the Morwell and broader Gippsland community — local employment, apprenticeships, sporting club sponsorships and youth support.",
  path: "/community/",
});

export default function CommunityPage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="Community"
        title="Part of the community, not just located in it"
        lead="Through local employment, apprenticeships, sporting club sponsorships and support for youth and community organisations, BMC Group continues to invest in the region where its people live and work."
        image="/assets/images/general/bmc-group-team-walking-on-site.webp"
      />

      {/* Sponsorships */}
      <section className="py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              index="01"
              eyebrow="Sponsorships"
              title="Backing grassroots Gippsland"
              lead="We support the clubs and organisations where our people and their families spend their weekends."
            />
            <ul className="mt-8 space-y-3">
              {communitySponsorship.map((club) => (
                <li
                  key={club}
                  className="flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3 text-sm font-medium transition-all duration-300 ease-in-out hover:border-primary/50"
                >
                  <Trophy className="size-4 shrink-0 text-highlight" />
                  {club}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <SectionHeading
              index="02"
              eyebrow="Partnerships"
              title="Building future local skills"
              lead="Our diversity, inclusion and workforce goals are supported through long-term relationships with local organisations."
            />
            <ul className="mt-8 space-y-3">
              {communityRelationships.map((org) => (
                <li
                  key={org}
                  className="flex items-center gap-3 rounded-md border border-border bg-card px-4 py-3 text-sm font-medium transition-all duration-300 ease-in-out hover:border-primary/50"
                >
                  <Users className="size-4 shrink-0 text-primary" />
                  {org}
                </li>
              ))}
            </ul>
            <Card className="mt-6 border-border bg-secondary text-secondary-foreground">
              <CardContent className="flex items-start gap-4">
                <HeartHandshake className="mt-0.5 size-6 shrink-0" />
                <p className="text-sm leading-relaxed">
                  We deliver our initiatives through partnerships, in-kind
                  support, volunteering, grassroots sponsorships and donations —
                  as outlined in the{" "}
                  <a
                    href="https://www.monadelphous.com.au/media/5698944/bms-pol-099-community-and-engagement-policy.pdf"
                    target="_blank"
                    rel="noopener"
                    className="font-semibold underline underline-offset-4 transition-all duration-300 ease-in-out hover:opacity-80"
                  >
                    Monadelphous Community Engagement Policy
                    <ArrowUpRight className="ml-0.5 inline size-3.5" />
                  </a>
                  .
                </p>
              </CardContent>
            </Card>
          </div>
        </Container>
      </section>

      {/* Sustainability / D&I */}
      <section className="border-y border-border bg-card py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="03"
            eyebrow="Our difference"
            title="Sustainable, inclusive, local"
            align="center"
          />
          <div className="mt-12 grid gap-4 md:grid-cols-3">
            {[
              {
                icon: Leaf,
                title: "Sustainability",
                copy: "Locally focused community engagement, operationally driven environmental initiatives, and improvements in how we handle energy, water, resources and waste.",
              },
              {
                icon: Users,
                title: "Diversity & inclusion",
                copy: "Equal opportunity for all people. Our workforce embraces diverse cultures, backgrounds and skillsets — supported by Indigenous Engagement, Gender Diversity and Apprenticeship programs.",
              },
              {
                icon: HeartHandshake,
                title: "Local investment",
                copy: `${apprentices.current} apprentices across the business and ${apprentices.intakePerYear} taken on each year — building future skills for the Latrobe Valley and Morwell area.`,
              },
            ].map((item) => (
              <Card
                key={item.title}
                className="border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardContent>
                  <item.icon className="size-7 text-highlight" />
                  <h3 className="mt-4 font-display text-lg font-semibold tracking-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {item.copy}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
          <div className="mt-10 text-center">
            <Button
              asChild
              className="transition-all duration-300 ease-in-out hover:opacity-90"
            >
              <Link href="/careers/">
                Join the team
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
