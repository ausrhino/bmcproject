import Link from "next/link";
import { ArrowLeft, ArrowRight, Compass, FolderKanban, HardHat, Phone } from "lucide-react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";
import { capabilityNavigation } from "@/data/capabilities";
import { navigation, site } from "@/data/site";

const recoveryLinks = [
  {
    title: "Explore capabilities",
    href: capabilityNavigation[0]?.href ?? "/",
    copy: "Find mechanical, civil, electrical and workshop delivery services.",
    icon: HardHat,
  },
  {
    title: "Review recent projects",
    href: "/projects/",
    copy: "Jump back into live examples of work delivered across critical sectors.",
    icon: FolderKanban,
  },
  {
    title: "Contact the team",
    href: "/contact/",
    copy: "If the link came from a tender, document or bookmark, we can point you to the right page.",
    icon: Phone,
  },
];

const commonDestinations: Array<{
  title: string;
  href: string;
  description?: string;
}> = [
  ...navigation.company.map((item) => ({
    title: item.title,
    href: item.href,
    description: item.description,
  })),
  ...navigation.primary.map((item) => ({
    title: item.title,
    href: item.href,
  })),
];

export default function NotFound() {
  return (
    <main>
      <section className="dark relative overflow-hidden bg-background text-foreground">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center opacity-20"
          style={{
            backgroundImage:
              "url(/assets/images/general/bmc-group-team-overlooking-industrial-facility.webp)",
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-r from-background via-background/94 to-background/80"
        />
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-30" />

        <Container className="relative py-20 sm:py-28">
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.32em] text-highlight">
            Error 404
          </p>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                This page is off the plan, not in the program.
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                The link may be out of date, the address may be incorrect, or the
                page may have moved. Use the routes below to get back to active
                workstreams across {site.name}.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Button asChild size="lg">
                  <Link href="/">
                    Return home
                    <ArrowLeft />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="ghost">
                  <Link href="/contact/">
                    Speak to the team
                    <ArrowRight />
                  </Link>
                </Button>
              </div>
            </div>

            <div className="relative border border-border bg-card/75 backdrop-blur-sm">
              <span
                aria-hidden
                className="absolute -left-px -top-px size-2 border-l-2 border-t-2 border-highlight"
              />
              <span
                aria-hidden
                className="absolute -right-px -top-px size-2 border-r-2 border-t-2 border-highlight"
              />
              <span
                aria-hidden
                className="absolute -bottom-px -left-px size-2 border-b-2 border-l-2 border-highlight"
              />
              <span
                aria-hidden
                className="absolute -bottom-px -right-px size-2 border-b-2 border-r-2 border-highlight"
              />
              <div className="border-b border-border px-6 py-3">
                <p className="font-mono text-[0.65rem] uppercase tracking-[0.28em] text-muted-foreground">
                  Recovery routes
                </p>
              </div>
              <div className="grid gap-px bg-border">
                {recoveryLinks.map(({ title, href, copy, icon: Icon }) => (
                  <Link
                    key={href}
                    href={href}
                    className="group bg-card px-6 py-5 transition-all duration-300 ease-in-out hover:bg-accent"
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <p className="font-display text-lg font-semibold tracking-tight">
                          {title}
                        </p>
                        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                          {copy}
                        </p>
                        <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[0.68rem] uppercase tracking-[0.18em] text-primary transition-all duration-300 ease-in-out group-hover:gap-3">
                          Open page
                          <ArrowRight className="size-3.5" />
                        </p>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border bg-card py-14 sm:py-16">
        <Container>
          <div className="grid gap-6 lg:grid-cols-[1fr_1.4fr] lg:items-start">
            <div>
              <p className="font-mono text-[0.7rem] uppercase tracking-[0.24em] text-highlight">
                Common destinations
              </p>
              <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                Pick up the right path quickly.
              </h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {commonDestinations.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="group flex items-center justify-between bg-background px-5 py-4 transition-all duration-300 ease-in-out hover:bg-accent"
                >
                  <div>
                    <p className="font-display text-base font-semibold tracking-tight">
                      {item.title}
                    </p>
                    {item.description ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <Compass className="size-4 shrink-0 text-primary transition-transform duration-300 ease-in-out group-hover:translate-x-1" />
                </Link>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
