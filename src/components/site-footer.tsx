import Link from "next/link";
import { Linkedin } from "lucide-react";
import { Container } from "@/components/container";
import { Separator } from "@/components/ui/separator";
import { bsiMarkAlt } from "@/data/claims";
import { capabilityNavigation } from "@/data/capabilities";
import { contact, emailLink, formatAbn, phoneLink } from "@/data/contact";
import { navigation, site } from "@/data/site";

const estimatingEmail = emailLink(contact.email.estimating);

const footerLinkClass =
  "text-sm text-muted-foreground transition-all duration-300 ease-in-out hover:text-foreground";

export function SiteFooter() {
  return (
    <footer className="dark bg-background text-foreground">
      <Container className="py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/logos/bmc-group-logo-white.png"
              alt="BMC Group — A Monadelphous Business"
              width={2582}
              height={1378}
              className="h-12 w-auto"
            />
            <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
              {site.description}
            </p>
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener"
              aria-label="BMC Group on LinkedIn"
              className="mt-5 inline-flex size-9 items-center justify-center rounded-md border border-border text-muted-foreground transition-all duration-300 ease-in-out hover:border-primary hover:text-foreground"
            >
              <Linkedin className="size-4" />
            </a>
          </div>

          <nav aria-label="Capabilities">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
              Capabilities
            </p>
            <ul className="mt-4 space-y-2.5">
              {capabilityNavigation.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkClass}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company">
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
              Company
            </p>
            <ul className="mt-4 space-y-2.5">
              {[...navigation.company, ...navigation.primary].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={footerLinkClass}>
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="font-mono text-[0.7rem] uppercase tracking-[0.2em] text-muted-foreground">
              Contact
            </p>
            <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">
              <li>{contact.address}</li>
              <li>
                <a href={phoneLink.href} className={footerLinkClass}>
                  {phoneLink.label}
                </a>
              </li>
              <li>
                <a href={estimatingEmail.href} className={footerLinkClass}>
                  {estimatingEmail.label}
                </a>
              </li>
              <li>
                <a
                  href={site.capabilityStatement}
                  target="_blank"
                  rel="noopener"
                  className={footerLinkClass}
                >
                  Capability Statement (PDF)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <Separator className="my-10" />

        <div className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-col items-start gap-8 shrink-0 md:flex-row md:items-center">
            <a
              href={site.monadelphousUrl}
              target="_blank"
              rel="noopener"
              className="shrink-0 transition-all duration-300 ease-in-out hover:opacity-80"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png"
                alt="Monadelphous Group"
                width={1030}
                height={131}
                className="h-7 w-auto shrink-0"
              />
            </a>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/brand/partner-logos/bsi-mark-of-trust.png"
              alt={bsiMarkAlt}
              width={3327}
              height={650}
              className="h-14 w-auto shrink-0 rounded-sm bg-foreground p-1.5"
            />
          </div>
          <div className="text-xs leading-relaxed text-muted-foreground">
            <p>{contact.legalEntity}</p>
            <p>{formatAbn(contact.abn)}</p>
            <p>{contact.electricalLicence}</p>
          </div>
        </div>

        <p className="mt-10 max-w-3xl text-xs leading-relaxed text-muted-foreground">
          BMC Group acknowledges the Traditional Custodians of the lands on which we
          live and work throughout Gippsland and Australia, and we pay our
          respects to Elders past and present.
        </p>

        <p className="mt-6 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
          © {new Date().getFullYear()} BMC Group — A Monadelphous Business. All
          rights reserved.
          <span aria-hidden className="mx-2">
            ·
          </span>
          <Link
            href="/privacy/"
            className="transition-all duration-300 ease-in-out hover:text-foreground"
          >
            Privacy Policy
          </Link>
        </p>
      </Container>
    </footer>
  );
}
