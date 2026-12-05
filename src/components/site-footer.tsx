import { Linkedin } from "lucide-react";
import { Container } from "@/components/container";
import { Photo } from "@/components/photo";
import { ActionLink, NavLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { bsiMarkAlt } from "@/data/claims";
import { brandLogos } from "@/data/brand";
import { contact, emailLink, formatAbn, phoneLink } from "@/data/contact";
import { capabilitiesMenu, column } from "@/data/nav";
import { site } from "@/data/site";

// The footer prints the estimating address as a fact of the business, not as a
// call to action, so it takes the link straight from the contact record.
const estimatingEmail = emailLink(contact.email.estimating); // contact-details

/**
 * The copyright year is fixed at build time on purpose.
 *
 * This site is a static export: this module is evaluated once while `next
 * build` renders the pages, so the year is baked into the HTML and only moves
 * when the site is rebuilt. Computing it inside the component would suggest it
 * updates on its own, which it cannot. The editorial decision is recorded here
 * so the next person does not "fix" it back to a client-side clock.
 */
const COPYRIGHT_YEAR = new Date().getFullYear();

export function SiteFooter() {
  return (
    <footer className="dark bg-background text-foreground">
      {/*
       * The footer runs on a condensed rhythm: the band padding, the space
       * around the separator and the list spacing all sit one step tighter
       * than the page sections above, which takes about a quarter off the
       * block's height without changing a type size. The lists stop at 6px
       * between rows rather than 4px: a wrapped entry such as "Structural,
       * Mechanical & Piping" already carries 6px of leading between its own
       * lines, and a tighter row gap would read as a line break. It also keeps
       * each link's 24px tap target clear of its neighbour (WCAG 2.5.8).
       */}
      <Container className="py-5">
        {/*
         * The capability column carries eight rows in two alphabetical
         * columns, so it needs the widest share: "Structural, Mechanical &
         * Piping" and "Testing and Commissioning Services" are a full row each,
         * and a narrower column would run them into Company. The grid is
         * min-w-0 with a tighter gap at lg so the fractions resolve under a
         * laptop's container rather than spilling past the viewport.
         */}
        <div className="grid min-w-0 gap-8 lg:grid-cols-[1.3fr_2.4fr_0.9fr_1.1fr] lg:gap-6 xl:gap-8">
          <div className="max-w-sm">
            <Photo
              asset={brandLogos.bmcWhite}
              transform={false}
              className="h-14 w-auto"
            />
            <p className="mt-4 text-sm text-muted-foreground">
              {site.description}
            </p>
            <ActionLink
              href={contact.linkedin}
              variant="secondary"
              size="icon"
              newTab
              srLabel="BMC on LinkedIn"
              className="mt-4"
            >
              <Linkedin aria-hidden className="size-4" />
            </ActionLink>
          </div>

          {/*
            A phone gets the brand, the description and the contact block; the
            site map — the eight capabilities and the company pages — is a
            desktop convenience that turns the footer into a long scroll on a
            handset, and the drawer already carries every one of those links.
          */}
          <nav aria-label="Capabilities" className="hidden min-w-0 lg:block">
            <p className="text-xs font-medium text-foreground">
              Capabilities
            </p>
            <ul className="mt-2 grid min-w-0 grid-cols-2 gap-x-6 gap-y-1.5">
              {capabilitiesMenu().map((page) => (
                <li key={page.href}>
                  <NavLink
                    href={page.href ?? "/"}
                    label={page.label}
                    className="h-auto text-sm font-normal"
                  />
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="hidden min-w-0 lg:block">
            <p className="text-xs font-medium text-foreground">
              Company
            </p>
            <ul className="mt-2 space-y-1.5">
              {column().map((page) => (
                <li key={page.href}>
                  <NavLink
                    href={page.href ?? "/"}
                    label={page.label}
                    className="h-auto text-sm font-normal"
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0">
            <p className="text-xs font-medium text-foreground">
              Contact
            </p>
            <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
              <li>{contact.address}</li>
              <li>
                <ActionLink href={phoneLink.href} variant="quiet">
                  {phoneLink.label}
                </ActionLink>
              </li>
              <li>
                <ActionLink href={estimatingEmail.href} variant="quiet">
                  {estimatingEmail.label}
                </ActionLink>
              </li>
              <li>
                <ActionLink
                  href={site.capabilityStatement}
                  variant="quiet"
                  newTab
                  fileType="PDF"
                >
                  Capability statement
                </ActionLink>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-5 shrink-0 md:flex-row md:items-center">
            <ActionLink
              href={site.monadelphousUrl}
              variant="plain"
              newTab
              className="shrink-0"
            >
              <Photo
                asset={brandLogos.monadelphous}
                transform={false}
                className="h-6 w-auto shrink-0"
              />
            </ActionLink>
            <Photo
              asset={brandLogos.bsiMark}
              transform={false}
              alt={bsiMarkAlt}
              className="h-8 w-auto shrink-0"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            <p>{contact.legalEntity}</p>
            <p>{formatAbn(contact.abn)}</p>
            <p>{contact.electricalLicence}</p>
          </div>
        </div>

        <p className="mt-3 text-xs text-muted-foreground">
          {site.acknowledgementOfCountry}
        </p>

        <p className="mt-2 text-xs text-muted-foreground">
          © {COPYRIGHT_YEAR} {site.fullName}. All rights reserved.
        </p>
      </Container>
    </footer>
  );
}
