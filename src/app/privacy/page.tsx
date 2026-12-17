import type { Metadata } from "next";
import { ActionLink } from "@/components/ui/link";
import { PageHero } from "@/components/page-hero";
import { PageSection } from "@/components/page-section";
import { contact, emailLink, phoneLink } from "@/data/contact";
import { site } from "@/data/site";
import { formatBuildStamp, resolveBuildInfoFromEnv } from "@/lib/build-info";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";
import { skipTarget } from "@/lib/skip-target";

const estimatingEmail = emailLink(contact.email.estimating);

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How BMC collects, uses and protects personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.",
  path: "/privacy/",
});

const sections = [
  {
    title: "1. About this policy",
    paragraphs: [
      `${site.name} ("we", "us", "our") is committed to protecting the privacy of personal information. This policy explains how we collect, hold, use and disclose personal information in connection with this website, and how you can contact us about it.`,
      "We handle personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles (APPs).",
    ],
  },
  {
    title: "2. Information we collect",
    paragraphs: [
      "This website is informational only. It does not include user accounts, logins, forms or other input fields, and you can browse it without actively providing us any personal information.",
      "If you choose to contact us directly, by phone, email or through a third-party platform such as LinkedIn, we will collect the information you provide, such as your name, contact details and the content of your enquiry. We use this information solely to respond to and manage your enquiry.",
    ],
  },
  {
    title: "3. Website data and cookies",
    paragraphs: [
      "Like most websites, our hosting infrastructure may automatically record limited technical information when you visit, such as your IP address, browser type, the pages you view and the date and time of your visit. This information is used in aggregate to maintain, secure and improve the website, and is not used to personally identify you.",
      "We also use PostHog, a product analytics and session-recording service provided by PostHog, Inc., to understand how visitors use this website. PostHog collects information such as device and browser type, approximate location, pages viewed and how you interact with a page, including clicks, scrolling and, where session recording is enabled, a replay of your visit with form and text input masked. We use this information to produce aggregated reports, heatmaps and session recordings so we can improve the website's content and usability.",
      "PostHog uses a first-party cookie and browser storage key to recognise a visit and store your preferences. You can block or delete cookies through your browser settings; doing so will not prevent you from using the website. PostHog processes this information in accordance with the PostHog Privacy Policy at posthog.com/privacy, and data may be processed outside Australia.",
      "This website does not use advertising cookies.",
    ],
  },
  {
    title: "4. How we use and disclose personal information",
    paragraphs: [
      "We only use personal information for the purpose for which it was provided, for example when responding to an enquiry about our services or a career opportunity.",
      "We do not sell, rent or trade personal information. We may share information within Monadelphous where relevant to your enquiry, disclose it to service providers who help us operate and analyse the website (including PostHog, Inc. as described in section 3), or disclose it where required or authorised by law.",
    ],
  },
  {
    title: "5. Storage and security",
    paragraphs: [
      "We take reasonable steps to protect personal information from misuse, interference, loss, and unauthorised access, modification or disclosure. Information you send us by email is stored within our corporate systems, which are protected by appropriate technical and organisational safeguards.",
      "We retain personal information only for as long as it is needed for the purpose it was collected, or as required by law.",
    ],
  },
  {
    title: "6. Links to other websites",
    paragraphs: [
      "This website contains links to external websites, including Monadelphous and LinkedIn. We are not responsible for the privacy practices or content of those websites, and we encourage you to review their privacy policies.",
    ],
  },
  {
    title: "7. Access, correction and complaints",
    paragraphs: [
      "You may request access to, or correction of, personal information we hold about you by contacting us using the details below. We will respond within a reasonable period.",
      "If you have a concern or complaint about how we have handled your personal information, please contact us first so we can try to resolve it. If you are not satisfied with our response, you may contact the Office of the Australian Information Commissioner (OAIC) at www.oaic.gov.au.",
    ],
  },
  {
    title: "8. Changes to this policy",
    paragraphs: [
      "We may update this policy from time to time to reflect changes in our practices or legal obligations. The current version will always be published on this page.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main {...skipTarget(mainContentId)}>
      <PageHero
        title="Privacy Policy"
        lead="How BMC collects, uses and protects personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles."
      />

      <PageSection spacing="lead">
        <div>
            {sections.map((section) => (
              <div key={section.title} className="mt-10 first:mt-0">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-4 text-base text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}

            <div className="mt-12 rounded-md border border-border bg-card p-6">
              <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                9. Contact us
              </h2>
              <p className="mt-4 text-base text-muted-foreground">
                For any questions about this policy or how we handle personal
                information:
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>{contact.legalEntity}</li>
                <li>{contact.address}</li>
                <li>
                  <ActionLink href={phoneLink.href} variant="inline">
                    {phoneLink.label}
                  </ActionLink>
                </li>
                <li>
                  <ActionLink href={estimatingEmail.href} variant="inline">
                    {estimatingEmail.label}
                  </ActionLink>
                </li>
              </ul>
            </div>

            <p className="mt-10 text-xs font-medium text-muted-foreground">
              Last updated: December 2026
            </p>

            <p className="mt-2 text-xs text-muted-foreground">
              {formatBuildStamp(resolveBuildInfoFromEnv())}
            </p>
        </div>
      </PageSection>
    </main>
  );
}
