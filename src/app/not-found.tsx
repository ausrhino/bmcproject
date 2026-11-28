import type { Metadata } from "next";
import { FolderKanban, HardHat, Phone } from "lucide-react";
import { Container } from "@/components/container";
import { Photo } from "@/components/photo";
import { ActionLink, LinkArrow, linkVariants } from "@/components/ui/link";
import { capabilityNavigation } from "@/data/capabilities";
import { imageAsset } from "@/data/image-assets";
import { companyNavigation, site } from "@/data/site";
import { IMAGE_SIZES } from "@/lib/images";
import { mainContentId } from "@/lib/site-config";
import { cn } from "@/lib/utils";

/**
 * The not-found route inherits the layout's title template but nothing above
 * it should own its title, description or address claim. The static export
 * serves `/404/` at 200, so it must not borrow the home page's identity.
 *
 * Next writes the not-found page's single `<meta name="robots" content=
 * "noindex">` itself; declaring `robots` here as well would emit a second,
 * contradictory-looking tag (as it did before this fix).
 */
export const metadata: Metadata = {
  title: "Page not found",
  description:
    "This page is not on BMC's site. Use the recovery links to reach our capabilities, recent projects or contact details.",
};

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
}> = companyNavigation.map((item) => ({
  title: item.title,
  href: item.href,
  description: item.description,
}));

export default function NotFound() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <section className="dark relative overflow-hidden bg-background text-foreground">
        <Photo
          asset={imageAsset("/assets/images/general/bmc-group-team-overlooking-industrial-facility.webp")}
          alt=""
          sizes={IMAGE_SIZES.hero}
          priority
          className="absolute inset-0 size-full object-cover object-center opacity-20"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-linear-to-b from-background from-0% via-background/95 via-65% to-transparent lg:bg-linear-to-r lg:from-background lg:from-0% lg:via-background/90 lg:via-70% lg:to-transparent"
        />
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-30" />

        <Container className="relative pb-14 pt-20 sm:pb-16 sm:pt-28">
          <p className="text-xs font-medium text-highlight">
            Error 404
          </p>
          <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
            <div>
              <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-balance sm:text-6xl">
                This page is off the plan, not in the program.
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-muted-foreground">
                The link may be out of date, the address may be incorrect, or the
                page may have moved. Use the routes below to get back to active
                workstreams across {site.name}.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <ActionLink href="/" variant="primary" size="lg" arrow>
                  Return home
                </ActionLink>
                <ActionLink href="/contact/" variant="secondary" size="lg" arrow>
                  Speak to the team
                </ActionLink>
              </div>
            </div>

            <div className="relative border border-border bg-card/95 backdrop-blur-sm">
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
                <p className="text-xs font-medium text-muted-foreground">
                  Recovery routes
                </p>
              </div>
              <div className="grid gap-px bg-border">
                {recoveryLinks.map(({ title, href, copy, icon: Icon }) => (
                  <ActionLink
                    key={href}
                    href={href}
                    variant="card"
                    className="rounded-none bg-card px-6 py-5 hover:bg-accent"
                  >
                    <div className="flex items-start gap-4">
                      <div className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-md bg-secondary text-secondary-foreground">
                        <Icon className="size-4" />
                      </div>
                      <div>
                        <p className="text-lg font-semibold tracking-tight">
                          {title}
                        </p>
                        <p className="mt-2 text-sm text-muted-foreground">
                          {copy}
                        </p>
                        <span
                          className={cn(
                            linkVariants({ variant: "text" }),
                            "mt-4 group-hover:underline",
                          )}
                        >
                          Open page
                          <LinkArrow />
                        </span>
                      </div>
                    </div>
                  </ActionLink>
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
              <p className="text-xs font-medium text-link">
                Common destinations
              </p>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
                Pick up the right path quickly.
              </h2>
            </div>
            <div className="grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2">
              {commonDestinations.map((item) => (
                <ActionLink
                  key={item.href}
                  href={item.href}
                  variant="card"
                  className="flex items-center justify-between rounded-none bg-background px-5 py-4 hover:bg-accent"
                >
                  <div>
                    <p className="text-base font-semibold tracking-tight">
                      {item.title}
                    </p>
                    {item.description ? (
                      <p className="mt-1 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <LinkArrow className="shrink-0 text-lg text-link" />
                </ActionLink>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}
