import { ActionLink } from "@/components/ui/link";
import { Container } from "@/components/container";
import { Eyebrow } from "@/components/eyebrow";
import { contactAction } from "@/data/contact";
import { site } from "@/data/site";

export function CtaBanner({
  title = "Have a project or a problem asset?",
  copy = "Talk to a team that knows your site conditions, works inside your systems and delivers what it promises.",
}: {
  title?: string;
  copy?: string;
}) {
  return (
    <section className="dark bg-background bg-blueprint py-12 text-foreground sm:py-14">
      {/*
        The band's background runs full-bleed, but the content stays in the
        shared `Container`: the footer sits directly below in the same grid, and
        a CTA that outdented against it read as too wide (#58).
      */}
      <Container className="flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <Eyebrow>Start a conversation</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2.5 text-muted-foreground">{copy}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ActionLink
            href={contactAction("start").href}
            variant="primary"
            size="lg"
            arrow
          >
            Discuss your project
          </ActionLink>
          <ActionLink
            href={site.capabilityStatement}
            variant="secondary"
            size="lg"
            arrow
            newTab
            fileType="PDF"
          >
            Capability statement
          </ActionLink>
        </div>
      </Container>
    </section>
  );
}
