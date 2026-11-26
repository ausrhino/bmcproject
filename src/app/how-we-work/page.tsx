import type { Metadata } from "next";
import {
  Award,
  ClipboardCheck,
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
  audits,
  certificationCodes,
  certificationList,
  certificationStandardList,
  monadelphous,
  weldingProcedures,
} from "@/data/claims";
import { howWeWork } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

export const metadata: Metadata = buildPageMetadata({
  title: "How We Work",
  description: `Safety driven through culture and process, ${certificationList} certification, systems integration and continuous improvement — how BMC Group delivers reliably.`,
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

export default function HowWeWorkPage() {
  return (
    <main id={mainContentId}>
      <PageHero
        eyebrow="How we work"
        title="The Safe Way is the Only Way"
        lead="No business objective comes before health and safety. Safety at BMC Group is driven through culture, systems and site practice — a simple expectation across the business: people must be kept safe."
        image="/assets/images/general/bmc-group-team-site-walkthrough.webp"
      />

      {/* Safety pillars */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="01"
            eyebrow="Safety as culture"
            title="Applied on site, not just promised on paper"
          />
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {safetyPillars.map((p) => (
              <Card
                key={p.title}
                className="border-border transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5"
              >
                <CardContent>
                  <p.icon className="size-7 text-highlight" />
                  <h3 className="mt-4 font-display text-base font-semibold tracking-tight">
                    {p.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {p.copy}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </Container>
      </section>

      {/* Quality */}
      <section className="border-y border-border bg-card py-16 sm:py-24">
        <Container className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <SectionHeading
              index="02"
              eyebrow="Quality & welding"
              title="ISO-assured quality, proven under the hardest conditions"
              lead={`BMC is certified to ${certificationStandardList}, with a robust framework across ${weldingProcedures.display} welding procedures and processes — backed by ${monadelphous.yearsDisplay} years of Monadelphous industry best practice.`}
            />
            <ul className="mt-8 space-y-4">
              {[
                {
                  icon: Award,
                  copy: "Candidate welders tested under conditions replicating the actual restrictions of the work front, supervised by AS/NZS 1796 Certificate 10 qualified supervisors.",
                },
                {
                  icon: Network,
                  copy: "Supported by the Monadelphous Central Welding Group — technical welding support for productivity, compliance and cost.",
                },
                {
                  icon: ClipboardCheck,
                  copy: "Radiographic and mechanical testing performed by NATA-endorsed third parties for impartial, repeatable results.",
                },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-4">
                  <div className="flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary">
                    <item.icon className="size-5 text-secondary-foreground" />
                  </div>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {item.copy}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border">
            <div className="bg-background p-7">
              <Stat value="ISO" label={certificationCodes} size="lg" />
            </div>
            <div className="bg-background p-7">
              <Stat value={weldingProcedures.display} label="Welding procedures" size="lg" />
            </div>
            <div className="bg-background p-7">
              <Stat value={audits.display} label="Independent audits / year" size="lg" />
            </div>
            <div className="bg-background p-7">
              <Stat value="24/7" label="Electrical response" size="lg" />
            </div>
          </div>
        </Container>
      </section>

      {/* Delivery process */}
      <section className="py-16 sm:py-24">
        <Container>
          <SectionHeading
            index="03"
            eyebrow="Delivery"
            title="From first conversation to safe handover"
            lead="Where required, BMC works within customer systems and reporting requirements — smoother coordination across project controls, safety, maintenance, quality and delivery."
          />
          <div className="mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
            {howWeWork.map((step) => (
              <div
                key={step.step}
                className="group bg-background p-6 transition-all duration-300 ease-in-out hover:bg-accent"
              >
                <p className="font-mono text-xs text-highlight">{step.step}</p>
                <h3 className="mt-3 font-display text-base font-semibold tracking-tight">
                  {step.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {step.copy}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* Continuous improvement */}
      <section className="dark bg-background bg-blueprint py-16 text-foreground sm:py-20">
        <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center">
          <div className="flex size-14 shrink-0 items-center justify-center rounded-md border border-border bg-card">
            <RefreshCcw className="size-6 text-highlight" />
          </div>
          <div className="max-w-2xl">
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              A learning culture, applied
            </h2>
            <p className="mt-3 leading-relaxed text-muted-foreground">
              Lessons learned from every project feed back into our business
              processes, tools, safety outcomes and project delivery — an
              integrated system of principles, operating practices and
              innovative approaches that engage all employees.
            </p>
          </div>
        </Container>
      </section>

      <CtaBanner />
    </main>
  );
}
