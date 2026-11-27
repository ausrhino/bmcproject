import type { Metadata } from "next";
import { Container } from "@/components/container";
import { ActionLink } from "@/components/ui/link";
import { PageHero } from "@/components/page-hero";
import { contact } from "@/data/contact";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

const corporateGovernanceUrl =
  "https://www.monadelphous.com.au/about-us/corporate-governance/";
const integrityHotlineUrl =
  "https://www.monadelphous.com.au/contact/integrity-hotline/";

/**
 * Client-supplied governance copy (#18). Only the subsidiary placeholder is
 * resolved and the headings put into sentence case; the legal name comes from
 * the contact record so the confirmed entity is written once.
 */
export const metadata: Metadata = buildPageMetadata({
  title: "Corporate governance",
  description:
    "How BMC, a wholly owned subsidiary of Monadelphous Group Limited, applies the Monadelphous corporate governance framework, and how to raise an integrity or whistleblower concern.",
  path: "/governance/",
});

export default function GovernancePage() {
  return (
    <main id={mainContentId} tabIndex={-1}>
      <PageHero title="Corporate governance" />

      <section className="pb-16 pt-14 sm:pb-24 sm:pt-16">
        <Container>
          <div className="max-w-3xl">
            <p className="text-base text-muted-foreground">
              As a wholly owned subsidiary of Monadelphous Group Limited,{" "}
              {contact.legalEntity} ("BMC") has a corporate governance
              framework aligned with, and supported by, the governance policies,
              standards, and compliance requirements established by Monadelphous
              and applied across its controlled entities.
            </p>
            <p className="mt-4 text-base text-muted-foreground">
              For further information regarding our corporate governance
              approach and policies, refer to{" "}
              <ActionLink
                href={corporateGovernanceUrl}
                variant="inline"
                arrow
                newTab
              >
                Monadelphous Corporate Governance
              </ActionLink>
              .
            </p>

            <h2 className="mt-12 text-xl font-semibold tracking-tight sm:text-2xl">
              Integrity hotline and whistleblower reporting
            </h2>
            <p className="mt-4 text-base text-muted-foreground">
              BMC employees, contractors, suppliers, and members of the public
              may raise concerns of suspected or actual misconduct, unethical
              behaviour, fraud, corruption, breaches of company policies, or
              other reportable matters in accordance with the Monadelphous
              Integrity and Whistleblower Policies.
            </p>
            <p className="mt-4 text-base text-muted-foreground">
              Monadelphous maintains a dedicated Integrity Hotline webpage,
              accessible via its public website, which provides information
              about these policies, how to make a disclosure, and the
              protections available to Eligible Whistleblowers. This webpage
              also provides a link to the Monadelphous Integrity Hotline, an
              external independent service provided by Deloitte. Refer to the{" "}
              <ActionLink
                href={integrityHotlineUrl}
                variant="inline"
                arrow
                newTab
              >
                Monadelphous Integrity Hotline
              </ActionLink>{" "}
              for further information.
            </p>
          </div>
        </Container>
      </section>
    </main>
  );
}
