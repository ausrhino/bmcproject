import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/container";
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
    <section className="dark bg-background bg-blueprint py-20 text-foreground sm:py-24">
      <Container className="flex flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
        <div className="max-w-xl">
          <Eyebrow>Start a conversation</Eyebrow>
          <h2 className="mt-4 font-display text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          <p className="mt-3 text-muted-foreground">{copy}</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Button
            asChild
            size="lg"
            className="transition-all duration-300 ease-in-out hover:opacity-90"
          >
            <Link href="/contact/">
              Discuss your project
              <ArrowRight />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="transition-all duration-300 ease-in-out"
          >
            <a href={site.capabilityStatement} target="_blank" rel="noopener">
              Capability statement
            </a>
          </Button>
        </div>
      </Container>
    </section>
  );
}
