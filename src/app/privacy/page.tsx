import type { Metadata } from "next";
import { Container } from "@/components/container";
import { PageHero } from "@/components/page-hero";
import { contact, emailLink, phoneLink } from "@/data/contact";
import { site } from "@/data/site";
import { buildPageMetadata } from "@/lib/metadata";
import { mainContentId } from "@/lib/site-config";

const estimatingEmail = emailLink(contact.email.estimating);

export const metadata: Metadata = buildPageMetadata({
  title: "Privacy Policy",
  description:
    "How BMC Group collects, uses and protects personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.",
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
      "If you choose to contact us directly — by phone, email or through a third-party platform such as LinkedIn — we will collect the information you provide, such as your name, contact details and the content of your enquiry. We use this information solely to respond to and manage your enquiry.",
    ],
  },
  {
    title: "3. Website data and cookies",
    paragraphs: [
      "Like most websites, our hosting infrastructure may automatically record limited technical information when you visit — such as your IP address, browser type, the pages you view and the date and time of your visit. This information is used in aggregate to maintain, secure and improve the website, and is not used to personally identify you.",
      "This website does not use advertising or tracking cookies. Any cookies that may be set are limited to those strictly necessary for the website to function.",
    ],
  },
  {
    title: "4. How we use and disclose personal information",
    paragraphs: [
      "We only use personal information for the purpose for which it was provided — for example, responding to an enquiry about our services or a career opportunity.",
      "We do not sell, rent or trade personal information. We may share information within the Monadelphous Group where relevant to your enquiry, or disclose it where required or authorised by law.",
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
      "This website contains links to external websites, including Monadelphous Group and LinkedIn. We are not responsible for the privacy practices or content of those websites, and we encourage you to review their privacy policies.",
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
    <main id={mainContentId}>
      <PageHero
        eyebrow="Privacy"
        title="Privacy Policy"
        lead="How BMC Group collects, uses and protects personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles."
      />

      <section className="py-16 sm:py-24">
        <Container>
          <div>
            {sections.map((section) => (
              <div key={section.title} className="mt-10 first:mt-0">
                <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                  {section.title}
                </h2>
                {section.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph}
                    className="mt-4 text-base leading-relaxed text-muted-foreground"
                  >
                    {paragraph}
                  </p>
                ))}
              </div>
            ))}

            <div className="mt-12 rounded-md border border-border bg-card p-6">
              <h2 className="font-display text-xl font-semibold tracking-tight sm:text-2xl">
                9. Contact us
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted-foreground">
                For any questions about this policy or how we handle personal
                information:
              </p>
              <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
                <li>{contact.legalEntity}</li>
                <li>{contact.address}</li>
                <li>
                  <a
                    href={phoneLink.href}
                    className="font-medium text-foreground transition-all duration-300 ease-in-out hover:text-primary"
                  >
                    {phoneLink.label}
                  </a>
                </li>
                <li>
                  <a
                    href={estimatingEmail.href}
                    className="font-medium text-foreground transition-all duration-300 ease-in-out hover:text-primary"
                  >
                    {estimatingEmail.label}
                  </a>
                </li>
              </ul>
            </div>

            <p className="mt-10 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
              Last updated: July 2026
            </p>
          </div>
        </Container>
      </section>
    </main>
  );
}
