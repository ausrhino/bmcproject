import { Linkedin } from "lucide-react";
import { Container } from "@/components/container";
import { ActionLink } from "@/components/ui/link";
import { Separator } from "@/components/ui/separator";
import { bsiMarkAlt } from "@/data/claims";
import { capabilityNavigation } from "@/data/capabilities";
import { contact, emailLink, formatAbn, phoneLink } from "@/data/contact";
import { navigation, site } from "@/data/site";

const estimatingEmail = emailLink(contact.email.estimating);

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
      <Container className="py-12">
        <div className="grid gap-10 lg:grid-cols-[1.5fr_1.9fr_1fr_1.1fr]">
          <div className="max-w-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/logos/bmc-group-logo-white.png"
              alt="BMC — A Monadelphous Business"
              width={2582}
              height={1378}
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
            <ul className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2">
              {capabilityNavigation.map((item) => (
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
            <ul className="mt-3 space-y-2">
              {[...navigation.company, ...navigation.primary].map((item) => (
                <li key={item.href}>
                  <ActionLink href={item.href} variant="quiet">
                    {item.title}
                  </ActionLink>
                </li>
              ))}
              {/* #18 publishes the page; the footer slot is built here. */}
              <li>
                <ActionLink href="/governance/" variant="quiet">
                  Governance
                </ActionLink>
              </li>
            </ul>
          </nav>

          <div>
            <p className="text-xs font-medium text-foreground">
              Contact
            </p>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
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

        <Separator className="my-8" />

        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-6 shrink-0 md:flex-row md:items-center">
            <ActionLink
              href={site.monadelphousUrl}
              variant="plain"
              newTab
              className="shrink-0"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png"
                alt="Monadelphous"
                width={1030}
                height={131}
                className="h-6 w-auto shrink-0"
              />
            </ActionLink>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/partner-logos/bsi-mark-of-trust.png"
              alt={bsiMarkAlt}
              width={3327}
              height={650}
              className="h-9 w-auto shrink-0 rounded-sm bg-foreground p-1"
            />
          </div>
          <div className="text-xs text-muted-foreground">
            <p>{contact.legalEntity}</p>
            <p>{formatAbn(contact.abn)}</p>
            <p>{contact.electricalLicence}</p>
          </div>
        </div>

        <p className="mt-6 max-w-3xl text-xs text-muted-foreground">
          BMC acknowledges the Traditional Custodians of the lands on which we
          live and work throughout Gippsland and Australia, and we pay our
          respects to Elders past and present.
        </p>

        <p className="mt-3 text-xs text-muted-foreground">
          © {COPYRIGHT_YEAR} BMC — A Monadelphous Business. All rights reserved.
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
