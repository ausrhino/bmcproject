import { MOTION } from "@/lib/motion";
import type { Metadata } from "next";
import {
  Award,
  ClipboardCheck,
  Gauge,
  GraduationCap,
  Network,
  RefreshCcw,
  ShieldCheck,
  Users,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/container";
import { CtaBanner } from "@/components/cta-banner";
import { PageHero } from "@/components/page-hero";
import { SectionHeading } from "@/components/section-heading";
import { Stat } from "@/components/stat";
import {
  assuranceTiles,
  audits,
  certificationList,
  hydrostaticTesting,
  qualityNarrative,
  safetyNarrative,
} from "@/data/claims";
import { howWeWork } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "How We Work",
  description: `Safety driven through culture and process, ${certificationList} certification, systems integration and continuous improvement. That is how BMC delivers reliably.`,
  path: "/how-we-work/",
});

const safetyPillars = [
  {
    icon: ShieldCheck,
    title: "Nine golden safety rules",
    copy: "Clear, non-negotiable rules applied across every site and every job.",
  },
  {
    icon: GraduationCap,
    title: "Qualified people",
    copy: "Workforce qualifications, training and site-based compliance checked before work starts.",
  },
  {
    icon: Users,
    title: "Subcontractor controls",
    copy: "Subcontractor requirements and expectations held to the same standard as our own crews.",
  },
  {
    icon: ClipboardCheck,
    title: "Independent auditing",
    copy: `Safety systems independently audited ${audits.perYearWords}.`,
  },
];

const qualityBullets = [
  {
    icon: Award,
    copy: "Candidate welders tested under conditions replicating the actual restrictions of the work front, supervised by AS/NZS 1796 Certificate 10 qualified supervisors.",
  },
  {
    icon: Network,
    copy: "Supported by the Monadelphous Central Welding Group: technical welding support for productivity, compliance and cost.",
  },
  {
    icon: ClipboardCheck,
    copy: "Radiographic and mechanical testing performed by NATA-endorsed third parties for impartial, repeatable results.",
  },
  {
    icon: Gauge,
    copy: hydrostaticTesting,
  },
];

export default function HowWeWorkPage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero
        title="The Safe Way is the Only Way"
        lead="No business objective comes before health and safety. Our unwavering focus on safe work practices protects our people, our partners, our customers and the communities we work in, because people must be kept safe."
        image="/assets/images/general/bmc-group-team-site-walkthrough.webp"
      />

      {/* Health, safety and environment */}
      <section className="border-t border-border bg-card py-16 sm:py-24">
        <Container>
          <SectionHeading title="Health, safety and environment" />
          <div className="mt-6 space-y-4 text-base text-muted-foreground sm:text-lg">
            {safetyNarrative.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {safetyPillars.map((p) => (
              <Card
                key={p.title}
                className={`border-border ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5`}
              >
                <CardContent>
                  <p.icon className="size-7 text-link" />
                  <h3 className="mt-4 text-base font-semibold tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {p.copy}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Assurance figures — the divider between HSE and quality */}
      <div className="dark bg-background bg-blueprint py-12 text-foreground sm:py-16">
        <Container>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
            {assuranceTiles.map((tile) => (
              <div key={tile.value}>
                <Stat value={tile.value} label={tile.label} size="lg" />
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Quality and welding */}
      <section className="bg-card py-16 sm:py-24">
        <Container>
          <SectionHeading title="Quality and welding" />
          <div className="mt-6 space-y-4 text-base text-muted-foreground sm:text-lg">
            {qualityNarrative.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
          <ul className="mt-10 grid gap-x-12 gap-y-6 sm:grid-cols-2">
            {qualityBullets.map((item) => (
              <li key={item.copy} className="flex items-start gap-4">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary">
                  <item.icon className="size-5 text-secondary-foreground" />
                </div>
                <p className="text-sm text-muted-foreground">
                  {item.copy}
                </p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Continuous improvement */}
      <section className="dark bg-background bg-blueprint py-16 text-foreground sm:py-20">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-md border border-border bg-card">
            <RefreshCcw className="size-6 text-highlight" />
          </div>
          <div className="max-w-2xl">
            <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              A learning culture, applied
            </h2>
            <p className="mt-3 text-muted-foreground">
              Lessons learned from every project feed back into our business
              processes, tools, safety outcomes and project delivery. Together
              they form an integrated system of principles, operating practices
              and innovative approaches that engage all employees.
            </p>
          </div>
        </Container>
      </section>

      {/* Delivery process */}
      <section className="bg-card py-16 sm:py-24">
        <Container>
          <SectionHeading
            title="From first conversation to safe handover"
            lead="Where required, BMC works within customer systems and reporting requirements, for smoother coordination across project controls, safety, maintenance, quality and delivery."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {howWeWork.map((step) => (
              <div
                key={step.title}
                className={`group bg-card p-6 ${MOTION} hover:bg-accent`}
              >
                <h3 className="text-base font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
