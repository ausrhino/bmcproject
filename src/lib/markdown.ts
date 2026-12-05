import type { Capability } from "../data/capabilities.ts";
import { capabilityHref } from "../data/capabilities.ts";
import type { ContactFacts } from "../data/contact.ts";
import { contactHref, telHref, formatAuPhone, formatAbn, inboxes } from "../data/contact.ts";
import type { Project } from "../data/projects.ts";

/**
 * The markdown companion of every page, as the llmstxt.org v2.1 proposal asks
 * for: a clean text version of the page at the same path with `.md` appended
 * (`/about/` becomes `/about.md`), so an agent can read a page without parsing
 * HTML, navigation and inline scripts.
 *
 * Each file is generated from the same data modules the page renders, so a page
 * and its markdown cannot disagree. Kept free of `@/` aliases so the test suite
 * can import it directly.
 *
 * `llms.txt` lists these files; the pages themselves link to them through the
 * `rel="alternate" type="text/markdown"` element the layout emits.
 */

/** The shared facts every markdown file opens with. */
export type MdInput = {
  allowIndexing: boolean;
  siteUrl: URL | null;
  site: {
    name: string;
    fullName: string;
    description: string;
    monadelphousUrl: string;
  };
  contact: ContactFacts;
};

/** The `.md` path for a site route: `/about/` becomes `/about.md`, `/` becomes `/index.md`. */
export function markdownPath(route: string): string {
  const path = route.replace(/\/+$/, "");
  return path === "" ? "/index.md" : `${path}.md`;
}

/** One absolute URL for a site path, or the path itself on a build with no origin. */
function url(siteUrl: URL | null, path: string): string {
  return siteUrl ? new URL(path, siteUrl).toString() : path;
}

/**
 * The lines that close every file: the contact facts and the link back to the
 * HTML page. A reader arriving from `llms.txt` should be able to act on the
 * page and find the original without a second lookup.
 */
function footer(input: MdInput, route: string): string[] {
  const { siteUrl, contact } = input;
  return [
    "",
    "## Contact",
    "",
    `- Phone: ${formatAuPhone(contact.phone)} (${telHref(contact.phone)})`,
    ...inboxes.map(
      (inbox) => `- ${inbox.intent === "start" ? "Estimating" : "Service centre"}: ${inbox.address}`,
    ),
    `- Address: ${contact.address}`,
    `- ${formatAbn(contact.abn)} · ${contact.legalEntity}`,
    "",
    `HTML version: ${url(siteUrl, route)}`,
    "",
  ];
}

function file(input: MdInput, route: string, title: string, body: string[]): string {
  return [`# ${title}`, "", ...body, ...footer(input, route)].join("\n").replace(/\n{3,}/g, "\n\n");
}

/** Which page a file is for. */
export type MarkdownPage =
  | { kind: "home" }
  | { kind: "capabilities-index" }
  | { kind: "capability"; capability: Capability }
  | { kind: "projects" }
  | { kind: "about" }
  | { kind: "how-we-work" }
  | { kind: "community" }
  | { kind: "careers" }
  | { kind: "contact" }
  | { kind: "privacy" }
  | { kind: "governance" };

/**
 * The copy the flat pages publish. It is passed in rather than read from the
 * page modules, which are JSX behind `@/` aliases; the generator fills it from
 * one table, and a test holds it to the page's own metadata description.
 */
export type PageCopy = Record<
  | "projects"
  | "about"
  | "how-we-work"
  | "community"
  | "careers"
  | "contact"
  | "privacy"
  | "governance",
  { title: string; description: string }
>;

export type MarkdownContent = {
  capabilities: readonly Capability[];
  projects: readonly Project[];
  /** The capability statement's address. */
  capabilityStatementUrl: string;
  /** The sectors served, in the markets band's order. */
  markets: readonly string[];
  /** What the home page's capability band says in one line. */
  homeLead: string;
  /** The values band, from `src/data/site.ts`. */
  values: readonly string[];
  /** Sponsors and partners, from `src/data/site.ts`. */
  sponsorships: readonly string[];
  relationships: readonly string[];
  /** The flat pages' own titles and descriptions. */
  pages: PageCopy;
};

export type MarkdownInput = MdInput & MarkdownContent & { page: MarkdownPage };

/** The route a page renders at, so the `.md` path and the HTML path share one value. */
export function markdownRoute(page: MarkdownPage): string {
  switch (page.kind) {
    case "home":
      return "/";
    case "capabilities-index":
      return "/capabilities/";
    case "capability":
      return capabilityHref(page.capability.slug);
    case "projects":
      return "/projects/";
    case "about":
      return "/about/";
    case "how-we-work":
      return "/how-we-work/";
    case "community":
      return "/community/";
    case "careers":
      return "/careers/";
    case "contact":
      return contactHref;
    case "privacy":
      return "/privacy/";
    case "governance":
      return "/governance/";
  }
}

/**
 * The body of a capability. `heading` is `##` when several capabilities share a
 * file and its name is one section among them; on a capability's own page the
 * H1 already carries the name, so the body opens straight on the tagline.
 */
function capabilitySections(
  input: MarkdownInput,
  capabilities: readonly Capability[],
  heading: "##" | null,
): string[] {
  const lines: string[] = [];

  for (const capability of capabilities) {
    if (heading === "##") {
      lines.push(`## ${capability.name}`);
      lines.push("");
    }
    lines.push(capability.tagline);
    lines.push("");
    lines.push(capability.intro);
    lines.push("");
    lines.push(`**Markets:** ${capability.markets.join(", ")}`);
    lines.push("");

    if (capability.menu.kind === "groups") {
      for (const group of capability.menu.groups) {
        lines.push(`### ${group.title}`);
        lines.push("");
        for (const service of group.services) {
          lines.push(`- ${service}`);
        }
        lines.push("");
      }
    } else {
      lines.push("### Services");
      lines.push("");
      for (const service of capability.menu.services) {
        lines.push(`- ${service}`);
      }
      lines.push("");
    }

    lines.push(`**Outcome:** ${capability.outcome}`);
    lines.push("");
    lines.push(
      `[Read the ${capability.name} page](${url(input.siteUrl, capabilityHref(capability.slug))})`,
    );
    lines.push("");
  }

  return lines;
}

function projectSections(projects: readonly Project[]): string[] {
  return projects.flatMap((project) => [
    `## ${project.title}`,
    "",
    `${project.client} · ${project.location} · ${project.period} · ${project.market}`,
    "",
    project.description,
    "",
  ]);
}

/** The markdown text for a page. A noindex build returns `null`. */
export function buildMarkdown(input: MarkdownInput): string | null {
  if (!input.allowIndexing) return null;

  const { page, projects, markets, capabilities, pages } = input;
  const route = markdownRoute(page);

  switch (page.kind) {
    case "home":
      return file(input, route, input.site.fullName, [
        input.site.description,
        "",
        input.homeLead,
        "",
        "## Capabilities",
        "",
        ...capabilities.map(
          (capability) =>
            `- [${capability.name}](${url(input.siteUrl, markdownPath(capabilityHref(capability.slug)))}): ${capability.tagline}`,
        ),
        "",
        "## Sectors",
        "",
        ...markets.map((market) => `- ${market}`),
        "",
        "## Recent projects",
        "",
        ...projects
          .slice(0, 6)
          .map((project) => `- ${project.title} (${project.client}, ${project.market}, ${project.period})`),
        "",
      ]);

    case "capabilities-index":
      return file(input, route, "Capabilities", capabilitySections(input, capabilities, "##"));

    case "capability":
      return file(
        input,
        route,
        page.capability.name,
        capabilitySections(input, [page.capability], null),
      );

    case "projects":
      return file(input, route, pages.projects.title, [
        pages.projects.description,
        "",
        ...projectSections(projects),
      ]);

    case "how-we-work":
      return file(input, route, pages["how-we-work"].title, [
        pages["how-we-work"].description,
        "",
        "## Values",
        "",
        ...input.values.map((value) => `- ${value}`),
        "",
      ]);

    case "community":
      return file(input, route, pages.community.title, [
        pages.community.description,
        "",
        "## Sponsorships",
        "",
        ...input.sponsorships.map((name) => `- ${name}`),
        "",
        "## Partnerships",
        "",
        ...input.relationships.map((name) => `- ${name}`),
        "",
      ]);

    case "careers":
      return file(input, route, pages.careers.title, [
        pages.careers.description,
        "",
        `Applications are managed through Monadelphous Careers: ${input.contact.careersUrl}`,
        "",
      ]);

    case "contact":
      return file(input, route, pages.contact.title, [
        pages.contact.description,
        "",
        "## Capabilities",
        "",
        ...capabilities.map(
          (capability) =>
            `- ${capability.name}: ${url(input.siteUrl, capabilityHref(capability.slug))}`,
        ),
        "",
        `[Capability statement](${input.capabilityStatementUrl})`,
        "",
      ]);

    case "governance":
      return file(input, route, pages.governance.title, [
        pages.governance.description,
        "",
        `[Monadelphous corporate governance](${input.site.monadelphousUrl})`,
        "",
      ]);

    case "about":
      return file(input, route, pages.about.title, [pages.about.description, ""]);

    case "privacy":
      return file(input, route, pages.privacy.title, [pages.privacy.description, ""]);
  }
}

/** Every page that gets a markdown companion. */
export function markdownPages(capabilities: readonly Capability[]): MarkdownPage[] {
  return [
    { kind: "home" },
    { kind: "capabilities-index" },
    ...capabilities.map((capability): MarkdownPage => ({ kind: "capability", capability })),
    { kind: "projects" },
    { kind: "about" },
    { kind: "how-we-work" },
    { kind: "community" },
    { kind: "careers" },
    { kind: "contact" },
    { kind: "governance" },
    { kind: "privacy" },
  ];
}
