import type { Capability } from "../data/capabilities.ts";
import { capabilityHref, serviceLines } from "../data/capabilities.ts";
import { markdownPath } from "./markdown.ts";
import type { ContactFacts } from "../data/contact.ts";
import { contactHref, telHref, formatAuPhone, formatAbn, inboxes } from "../data/contact.ts";

/**
 * The `/llms.txt` file, as the llmstxt.org v2.1 proposal describes it: an H1,
 * a blockquote summary, a `Base URL:` line, then a file list of the pages an
 * agent should read. Generated from the data modules so it cannot drift from
 * the pages it points at — there is no hand-maintained copy to update.
 *
 * What it is and is not: Google Search ignores the file outright, and says so
 * in its generative-AI guidance. It helps agents that fetch a site directly by
 * giving them a short map and the facts a question is likely to ask for. It
 * complements `robots.txt` and the sitemap rather than replacing either: the
 * sitemap is the complete list for search engines, this is the curated map for
 * agents.
 *
 * Kept free of `@/` aliases so the test suite can import it directly.
 */

export type LlmsCapability = Pick<
  Capability,
  "slug" | "name" | "shortName" | "tagline" | "intro" | "markets" | "menu"
>;

export type LlmsInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  site: {
    name: string;
    fullName: string;
    description: string;
    monadelphousUrl: string;
  };
  capabilities: readonly LlmsCapability[];
  contact: ContactFacts;
  /** The published capability statement's address. */
  capabilityStatementUrl: string;
  /** The sectors served, in the markets band's order. */
  markets: readonly string[];
};

/** One absolute URL for a site path, or the path itself on a build with no origin. */
function url(siteUrl: URL | null, path: string): string {
  return siteUrl ? new URL(path, siteUrl).toString() : path;
}

/**
 * The opening summary: the company line, then the contact facts an agent needs
 * to answer "who do I call". Every value is read from the data model, so the
 * file and the contact page cannot disagree.
 */
function summaryLines({ site, contact }: LlmsInput): string[] {
  const phone = formatAuPhone(contact.phone);
  // The inbox labels come from the intent each address serves, so the file
  // cannot describe an address as something the contact module does not.
  const inboxLines = inboxes.map(
    (inbox) => `${inboxLabel(inbox.intent)}: ${inbox.address}`,
  );

  return [
    `> ${site.description}`,
    "",
    `Morwell, Victoria, Australia · ${phone} · ${formatAbn(contact.abn)}`,
    ...inboxLines,
    "",
    `Legal name: ${contact.legalEntity}`,
    `Parent business: ${site.fullName}`,
    "",
  ];
}

/** How `llms.txt` names an inbox, by the intent that writes to it. */
function inboxLabel(intent: (typeof inboxes)[number]["intent"]): string {
  return intent === "start" ? "Estimating" : "Service centre";
}

/**
 * One capability line, built from the same first paragraph the page's meta
 * uses. The link is the page's markdown companion, which is what the v2.1
 * proposal asks a file list to point at; the full page is one line away in the
 * file itself.
 */
function capabilityLine(siteUrl: URL | null, capability: LlmsCapability): string {
  const firstParagraph = capability.intro.split(/\n{2,}/)[0];
  const md = markdownPath(capabilityHref(capability.slug));
  return `- [${capability.name}](${url(siteUrl, md)}): ${firstParagraph}`;
}

/** The flat pages' markdown companions, in the order the site reads them. */
const PAGE_FILES: ReadonlyArray<{ label: string; href: string; note: string }> = [
  { label: "Home", href: "/", note: "Who BMC is, the capabilities and the sectors served." },
  { label: "Capabilities", href: "/capabilities/", note: "Every capability and its service lines in one file." },
  { label: "Our experience", href: "/projects/", note: "Recent projects by client, market and location." },
  { label: "Who we are", href: "/about/", note: "The business, its story and its values." },
  { label: "How we work", href: "/how-we-work/", note: "Safety, quality, certifications and delivery systems." },
  { label: "Community", href: "/community/", note: "Local employment, sponsorships and partnerships." },
  { label: "Careers", href: "/careers/", note: "The trades BMC hires and how to apply." },
  { label: "Contact", href: contactHref, note: "Address, phone, inboxes and where to start." },
  { label: "Governance", href: "/governance/", note: "The Monadelphous governance framework and how to raise a concern." },
  { label: "Privacy", href: "/privacy/", note: "How personal information is handled." },
];

/**
 * The file list, one section per group. Only published capabilities reach it,
 * because the caller passes `publishedCapabilities`.
 */
function listSections(input: LlmsInput): string[] {
  const { siteUrl, capabilities, markets, capabilityStatementUrl, site } = input;
  const lines: string[] = [];

  lines.push("## Capabilities", "");
  lines.push("Every published capability page, in the client's order.", "");
  lines.push(...capabilities.map((capability) => capabilityLine(siteUrl, capability)), "");

  lines.push("## Services", "");
  lines.push(
    "The service lines each capability publishes, for an agent answering a narrower question.",
    "",
  );
  for (const capability of capabilities) {
    lines.push(`### ${capability.name}`);
    lines.push("");
    lines.push(`Markets: ${capability.markets.join(", ")}.`);
    lines.push("");
    for (const service of serviceLines(capability.menu)) {
      lines.push(`- ${service}`);
    }
    lines.push("");
  }

  lines.push("## Sectors", "");
  lines.push("The sectors BMC serves.", "");
  for (const market of markets) {
    lines.push(`- ${market}`);
  }
  lines.push("");

  lines.push("## Pages", "");
  lines.push("Markdown versions of the flat pages, at the same path with `.md` appended.", "");
  for (const page of PAGE_FILES) {
    lines.push(`- [${page.label}](${url(siteUrl, markdownPath(page.href))}): ${page.note}`);
  }
  lines.push("");

  lines.push("## Documents", "");
  lines.push("Long-form material served as a file, not a page.", "");
  lines.push(
    `- [Full text](${url(siteUrl, "/llms-full.txt")}): every page's markdown companion in one file, for agents that prefer a single fetch.`,
  );
  lines.push(
    `- [2026 combined capability statement](${capabilityStatementUrl}): BMC's full capability statement as a PDF.`,
  );
  lines.push(`- [Monadelphous](${site.monadelphousUrl}): the parent business.`);
  lines.push("");

  lines.push("## Contact", "");
  lines.push(`- [Contact BMC](${url(siteUrl, contactHref)}): enquiries, site address and phone.`);
  lines.push(`- [Phone](${telHref(input.contact.phone)}): ${formatAuPhone(input.contact.phone)}.`);
  lines.push("");

  return lines;
}

/**
 * The whole file as text. A noindex build returns `null`, which the route turns
 * into a 404: the file exists only on the host meant to be read.
 */
export function buildLlmsText(input: LlmsInput): string | null {
  const { allowIndexing, siteUrl, site } = input;
  if (!allowIndexing) return null;

  const lines: string[] = [
    `# ${site.fullName}`,
    "",
    ...summaryLines(input),
    `Base URL: ${url(siteUrl, "/")}`,
    "",
  ];

  lines.push(...listSections(input));

  return `${lines.join("\n")}\n`;
}

/** The markdown companions, in page order, that `/llms-full.txt` concatenates. */
export type LlmsFullInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  site: {
    fullName: string;
    description: string;
  };
  pages: readonly string[];
};

/**
 * `/llms-full.txt`: every page's markdown companion in one document, so an
 * agent can read the whole site with a single request. The page files stay
 * verbatim, separated by a horizontal rule; the header points back at the map
 * (`/llms.txt`) and the HTML origin. A noindex build returns `null`.
 */
export function buildLlmsFullText(input: LlmsFullInput): string | null {
  const { allowIndexing, siteUrl, site, pages } = input;
  if (!allowIndexing) return null;
  if (pages.length === 0) return null;

  const lines: string[] = [
    `# ${site.fullName}`,
    "",
    `> ${site.description}`,
    "",
    `Base URL: ${url(siteUrl, "/")}`,
    `Index: ${url(siteUrl, "/llms.txt")}`,
    "Every page's markdown companion in one file, in the order the site reads them.",
    "",
  ];

  for (const markdown of pages) {
    lines.push("---", "", markdown.replace(/\s+$/, ""), "");
  }

  return `${lines.join("\n").replace(/\n{3,}/g, "\n\n")}\n`;
}
