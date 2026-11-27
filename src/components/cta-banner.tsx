import { ActionLink } from "@/components/ui/link";
import { Eyebrow } from "@/components/eyebrow";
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
        The band runs edge to edge rather than inside the shared `Container`:
        the CTA is the last thing before the footer, so the heading anchors the
        left edge and the buttons the right. The 110rem cap only engages on
        ultrawide screens, where an unbounded `justify-between` would strand the
        buttons far from the copy it answers.
      */}
      <div className="mx-auto flex w-full max-w-[110rem] flex-col items-start gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between xl:px-12">
        <div className="max-w-xl">
          <Eyebrow>Start a conversation</Eyebrow>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2.5 text-muted-foreground">{copy}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <ActionLink href="/contact/" variant="primary" size="lg" arrow>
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
      </div>
    </section>
  );
}
