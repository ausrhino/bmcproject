import { Linkedin } from "lucide-react";
import { Container } from "@/components/container";
import { Photo } from "@/components/photo";
import { ActionLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { bsiMarkAlt } from "@/data/claims";
import { brandLogos } from "@/data/brand";
import { capabilityNavigation } from "@/data/capabilities";
import { contact, emailLink, formatAbn, phoneLink } from "@/data/contact";

import { companyNavigation, site } from "@/data/site";

// The footer prints the estimating address as a fact of the business, not as a
// call to action, so it takes the link straight from the contact record.
const estimatingEmail = emailLink(contact.email.estimating); // contact-details

/**
 * The footer lays the capability list out two columns at a time, and each row
 * takes the height of its tallest entry. Fabrication and Plant & Equipment
 * Servicing trade places so the two-line entries sit opposite each other and
 * the rows below them start level; the list stays alphabetical in the bar, the
 * dropdown and the mobile sheet, so this order is footer-only.
 */
function footerCapabilities() {
  const list = [...capabilityNavigation];
  const fabrication = list.findIndex((item) => item.title === "Fabrication");
  const plant = list.findIndex(
    (item) => item.title === "Plant & Equipment Servicing"
  );
  if (fabrication === -1 || plant === -1) return list;
  [list[fabrication], list[plant]] = [list[plant], list[fabrication]];
  return list;
}

const footerCapabilityList = footerCapabilities();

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
        <div className="grid gap-8 lg:grid-cols-[1.5fr_1.9fr_1fr_1.1fr]">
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

          <nav aria-label="Capabilities">
            <p className="text-xs font-medium text-foreground">
              Capabilities
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-1.5">
              {footerCapabilityList.map((item) => (
                <li key={item.href}>
                  <ActionLink href={item.href} variant="quiet">
                    {item.title}
                  </ActionLink>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className="text-xs font-medium text-foreground">
              Company
            </p>
            <ul className="mt-2 space-y-1.5">
              {companyNavigation.map((item) => (
                <li key={item.href}>
                  <ActionLink href={item.href} variant="quiet">
                    {item.title}
                  </ActionLink>
                </li>
              ))}
            </ul>
          </nav>

          <div>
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
          <span aria-hidden className="mx-2">
            ·
          </span>
          <ActionLink href="/privacy/" variant="quiet">
            Privacy Policy
          </ActionLink>
        </p>
      </Container>
    </footer>
  );
}
