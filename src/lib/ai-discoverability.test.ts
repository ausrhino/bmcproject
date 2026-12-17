import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { capabilities, capabilityHref, publishedCapabilities, serviceLines } from "../data/capabilities.ts";
import { contact } from "../data/contact.ts";
import { markets } from "../data/markets.ts";
import { projects } from "../data/projects.ts";
import { site } from "../data/site.ts";
import { buildLlmsFullText, buildLlmsText } from "./llms.ts";
import { buildMarkdown, markdownPages, markdownPath, markdownRoute } from "./markdown.ts";
import { AI_CRAWLERS } from "./robots.ts";
import { readSource } from "./source-scan.ts";
import { buildCapabilitySchema, buildSiteSchemas } from "./structured-data.ts";

/**
 * A discoverability guard, in the `documentation.test.ts` style: it fails on
 * drift between what the site tells agents (robots, `llms.txt`, structured
 * data) and what the data model actually publishes. Nothing here restates a
 * phone number, an address or a capability name; every expectation is read
 * from the module that owns the fact.
 */

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

const siteUrl = new URL("https://bmc.monadel.com.au");

/** The facts both generators take, read from the modules that own them. */
const siteFacts = {
  name: site.name,
  fullName: site.fullName,
  description: site.description,
  monadelphousUrl: site.monadelphousUrl,
  markets: markets.map((market) => market.name),
  capabilities: publishedCapabilities,
};

const llmsInput = {
  allowIndexing: true,
  siteUrl,
  site: siteFacts,
  capabilities: publishedCapabilities,
  contact,
  capabilityStatementUrl: site.capabilityStatement,
  markets: markets.map((market) => market.name),
};

const llmsText = buildLlmsText(llmsInput) ?? "";

test("llms.txt is produced only for an indexable build", () => {
  assert.equal(buildLlmsText({ ...llmsInput, allowIndexing: false }), null);
});

test("llms.txt opens on the site name and a summary, as the proposal orders it", () => {
  const lines = llmsText.split("\n");

  assert.equal(lines[0], `# ${site.fullName}`);
  assert.match(lines.find((line) => line.startsWith("> ")) ?? "", /^> \S/, "a blockquote summary");
  assert.ok(
    lines.some((line) => line.startsWith("Base URL: ")),
    "the Base URL line the v2.1 format asks for",
  );
  assert.ok(
    lines.indexOf("Base URL: https://bmc.monadel.com.au/") >
      lines.findIndex((line) => line.startsWith("> ")),
    "the Base URL sits in the top section, after the summary",
  );
});

test("llms.txt lists every published capability, in client order", () => {
  const capabilityLines = llmsText
    .split("\n")
    .filter((line) => line.startsWith("- [") && /\/capabilities\/[^)]*\.md\)/.test(line));

  assert.deepEqual(
    capabilityLines.map((line) => /^- \[([^\]]+)\]/.exec(line)?.[1]),
    publishedCapabilities.map((capability) => capability.name),
  );

  for (const capability of publishedCapabilities) {
    // The file list points at the markdown companion, as v2.1 asks.
    const href = `https://bmc.monadel.com.au${markdownPath(capabilityHref(capability.slug))}`;
    assert.ok(llmsText.includes(`](${href})`), `${capability.name} links to ${href}`);
  }
});

test("llms.txt carries every service line each capability publishes", () => {
  for (const capability of publishedCapabilities) {
    for (const line of serviceLines(capability.menu)) {
      assert.ok(llmsText.includes(`- ${line}`), `${capability.name} lists "${line}"`);
    }
  }
});

test("llms.txt reads contact, ABN and the statement from the data model", () => {
  assert.ok(llmsText.includes(contact.email.estimating), "the estimating inbox");
  assert.ok(llmsText.includes(contact.email.serviceCentre), "the service centre inbox");
  assert.ok(llmsText.includes(contact.legalEntity), "the legal entity");
  assert.ok(llmsText.includes(contact.abn), "the ABN");
  assert.ok(llmsText.includes(site.capabilityStatement), "the capability statement URL");

  for (const market of markets) {
    assert.ok(llmsText.includes(`- ${market.name}`), `the ${market.name} sector`);
  }
});

test("llms.txt points agents at the one-file full text", () => {
  assert.ok(
    llmsText.includes("](https://bmc.monadel.com.au/llms-full.txt)"),
    "the documents section links /llms-full.txt beside the capability statement",
  );
});

test("llms-full.txt is produced only for an indexable build with pages", () => {
  const pages = ["# Home\n\nBody."];

  assert.equal(
    buildLlmsFullText({ allowIndexing: false, siteUrl, site: siteFacts, pages }),
    null,
  );
  assert.equal(buildLlmsFullText({ allowIndexing: true, siteUrl, site: siteFacts, pages: [] }), null);
});

test("llms-full.txt carries every page companion verbatim", () => {
  const pages = markdownPages(publishedCapabilities).map((page) => {
    const text = buildMarkdown({ ...markdownContent, page });
    assert.ok(text, `${page.kind} has a companion`);
    return text;
  });
  const fullText = buildLlmsFullText({ allowIndexing: true, siteUrl, site: siteFacts, pages }) ?? "";

  assert.ok(fullText.startsWith(`# ${site.fullName}\n`), "opens on the site name");
  assert.ok(fullText.includes(`Base URL: https://bmc.monadel.com.au/`), "states the origin");
  assert.ok(
    fullText.includes("Index: https://bmc.monadel.com.au/llms.txt"),
    "points back at the map",
  );

  for (const page of pages) {
    assert.ok(fullText.includes(page.trimEnd()), "each companion appears verbatim");
  }
  assert.equal(
    fullText.split("\n---\n").length,
    pages.length + 1,
    "a header and one section per page",
  );
});

test("llms.txt repeats no capability the site has not published", () => {
  const unpublished = capabilities.filter((capability) => !capability.published);

  for (const capability of unpublished) {
    assert.equal(
      llmsText.includes(capabilityHref(capability.slug)),
      false,
      `${capability.slug} is not published and must not be linked`,
    );
  }
});

test("the structured-data graph reads its facts from the data modules", () => {
  const [block] = buildSiteSchemas({ allowIndexing: true, siteUrl, site: siteFacts });
  const graph = block["@graph"] as Array<Record<string, unknown>>;
  const service = graph.find((entity) => entity["@type"] === "ProfessionalService");

  assert.ok(service, "the graph carries a ProfessionalService");
  assert.deepEqual(
    service.areaServed,
    markets.map((market) => ({ "@type": "AdministrativeArea", name: market.name })),
    "every sector the markets band names",
  );
  assert.deepEqual(
    service.knowsAbout,
    publishedCapabilities.map((capability) => capability.name),
    "every published capability",
  );
  assert.equal(
    (service.hasCredential as unknown[]).length,
    3,
    "the three certifications from the claim set",
  );
});

test("a capability page's Service lists the lines the page lists", () => {
  const capability = publishedCapabilities[0];
  const [block] = buildCapabilitySchema({
    allowIndexing: true,
    siteUrl,
    href: capabilityHref(capability.slug),
    capability: {
      slug: capability.slug,
      name: capability.name,
      shortName: capability.shortName,
      tagline: capability.tagline,
      intro: capability.intro,
      outcome: capability.outcome,
      marketNames: [...capability.markets],
      services: serviceLines(capability.menu),
    },
  });

  const [entity] = block["@graph"] as Array<Record<string, unknown>>;
  const catalog = entity.hasOfferCatalog as { itemListElement: Array<{ itemOffered: { name: string } }> };

  assert.deepEqual(
    catalog.itemListElement.map((offer) => offer.itemOffered.name),
    serviceLines(capability.menu),
    "the OfferCatalog is the service list, in order",
  );
  assert.deepEqual(entity.provider, {
    "@id": "https://bmc.monadel.com.au/#organization",
  });
});

test("a capability schema is absent from a noindex build", () => {
  const capability = publishedCapabilities[0];

  assert.deepEqual(
    buildCapabilitySchema({
      allowIndexing: false,
      siteUrl,
      href: capabilityHref(capability.slug),
      capability: {
        slug: capability.slug,
        name: capability.name,
        shortName: capability.shortName,
        tagline: capability.tagline,
        intro: capability.intro,
        outcome: capability.outcome,
        marketNames: [...capability.markets],
        services: serviceLines(capability.menu),
      },
    }),
    [],
  );
});

test("the generator modules duplicate no contact fact", () => {
  // The facts live in the data model. A phone number, an inbox or an ABN typed
  // into a generator would be a second copy nothing keeps in step.
  for (const file of ["src/lib/llms.ts", "src/lib/structured-data.ts"]) {
    const source = read(file);

    assert.ok(!source.includes(contact.phone), `${file} does not retype the phone`);
    assert.ok(!source.includes(contact.abn), `${file} does not retype the ABN`);
    assert.ok(!source.includes(contact.email.estimating), `${file} does not retype an inbox`);
    assert.ok(!source.includes(contact.email.serviceCentre), `${file} does not retype an inbox`);
    assert.ok(!source.includes("bmc.monadel.com.au"), `${file} does not name the launch host`);
  }
});

test("the robots agents and the llms.txt file are built, not hand-written", () => {
  assert.ok(AI_CRAWLERS.length >= 10, "the named agent list is kept");

  for (const file of ["public/llms.txt", "public/llms-full.txt", "public/robots.txt"]) {
    assert.equal(
      readSource(projectRoot, file),
      null,
      `${file} must be generated at build time, not committed`,
    );
  }
});

test("the file is written by a post-build step that honours the indexing policy", () => {
  // A route handler cannot omit a file from a static export, so the map is
  // written after the build by a script that reads the same policy as the app.
  const script = read("scripts/generate-llms-txt.mjs");

  assert.match(script, /buildLlmsText/, "it generates the text, rather than retyping it");
  assert.match(script, /buildLlmsFullText/, "it generates the full-text file from the companions");
  assert.match(script, /resolveIndexingFromEnv\(\)/, "it reads the build's indexing policy");
  assert.match(script, /["']llms\.txt["']/, "it targets out/llms.txt");
  assert.match(script, /["']llms-full\.txt["']/, "it targets out/llms-full.txt");
  assert.match(script, /buildMarkdown\(/, "it generates the page markdown from the module");
  assert.match(script, /if \(!allowIndexing\)\s*\{[\s\S]*?rm\(/, "a noindex build removes the files");

  const pkg = JSON.parse(read("package.json")) as { scripts: Record<string, string> };
  assert.match(pkg.scripts.postbuild ?? "", /generate-llms-txt/, "npm run build runs it");

  const deploy = read("scripts/deploy.mjs");
  assert.match(
    deploy,
    /generate-llms-txt/,
    "a deploy runs it too, since deploy.mjs calls next build directly",
  );
});

const markdownContent = {
  ...llmsInput,
  projects,
  capabilityStatementUrl: site.capabilityStatement,
  markets: markets.map((market) => market.name),
  homeLead: "A lead the site publishes, supplied here so the field is not hardcoded.",
  values: ["Safety & Wellbeing"],
  sponsorships: ["A local club"],
  relationships: ["A partner"],
  pages: {
    projects: { title: "Our Experience", description: "Projects the site publishes." },
    about: { title: "Who We Are", description: "The business the site describes." },
    "how-we-work": { title: "How We Work", description: "The systems the site describes." },
    community: { title: "Community", description: "The community work the site describes." },
    careers: { title: "Careers", description: "The roles the site lists." },
    contact: { title: "Contact", description: "How the site invites enquiries." },
    privacy: { title: "Privacy", description: "How the site handles information." },
    governance: { title: "Corporate governance", description: "How the site reports governance." },
  },
};

test("every page gets a markdown companion at its own path", () => {
  const pages = markdownPages(publishedCapabilities);

  assert.deepEqual(
    pages.map((page) => markdownRoute(page)),
    [
      "/",
      "/capabilities/",
      ...publishedCapabilities.map((capability) => capabilityHref(capability.slug)),
      "/projects/",
      "/about/",
      "/how-we-work/",
      "/community/",
      "/careers/",
      "/contact/",
      "/governance/",
      "/privacy/",
    ],
  );

  for (const page of pages) {
    const text = buildMarkdown({ ...markdownContent, page });
    assert.ok(text, `${page.kind} has a companion`);
    assert.match(text, /^# \S/, `${page.kind} opens on an H1`);
    assert.ok(
      text.includes(`HTML version: https://bmc.monadel.com.au${markdownRoute(page)}`),
      `${page.kind} links back to the page at its own route`,
    );
  }
});

test("a capability companion carries the same lines the page shows", () => {
  for (const capability of publishedCapabilities) {
    const text = buildMarkdown({
      ...markdownContent,
      page: { kind: "capability", capability },
    }) ?? "";

    for (const line of serviceLines(capability.menu)) {
      assert.ok(text.includes(`- ${line}`), `${capability.name} companion lists "${line}"`);
    }
    assert.ok(text.includes(capability.intro), `${capability.name} companion carries its intro`);
  }
});

test("markdownPath appends .md to the route, and index.md for the root", () => {
  assert.equal(markdownPath("/"), "/index.md");
  assert.equal(markdownPath("/about/"), "/about.md");
  assert.equal(markdownPath("/capabilities/civil/"), "/capabilities/civil.md");
});

test("a noindex build writes no markdown companion", () => {
  assert.equal(
    buildMarkdown({
      ...markdownContent,
      allowIndexing: false,
      page: { kind: "home" },
    }),
    null,
  );
});

test("each page advertises its markdown companion with the standard link relation", () => {
  const metadata = read("src/lib/metadata.ts");

  assert.match(metadata, /markdownPath\(path\)/, "the companion path is derived, not typed");
  assert.match(metadata, /"text\/markdown"/, "the link relation names the markdown type");
  // The link only exists where the file does: an indexable build with an origin.
  assert.match(
    metadata,
    /alternates:\s*canonicalUrl/,
    "the companion is advertised on the same condition as the canonical",
  );
});

test("every page that advertises a companion actually has one", () => {
  // `buildPageMetadata` links every page to its `.md` path, so a new page that
  // is not in `markdownPages` would advertise a file the build never writes.
  const appDir = fileURLToPath(new URL("../app", import.meta.url));
  const pages = (readdirSync(appDir, { recursive: true, encoding: "utf8" }) as string[])
    .filter((file) => file.split(/[\\/]/).pop() === "page.tsx")
    .map((file) => {
      const segments = file
        .split(/[\\/]/)
        .slice(0, -1)
        .filter((segment) => !(segment.startsWith("(") && segment.endsWith(")")));
      // A dynamic page serves one route per published entry behind it.
      if (segments.some((segment) => segment.startsWith("["))) {
        return publishedCapabilities.map((capability) => capabilityHref(capability.slug));
      }
      return [segments.length ? `/${segments.join("/")}/` : "/"];
    })
    .flat()
    .sort();

  const routes = markdownPages(publishedCapabilities)
    .map((page) => markdownRoute(page))
    .sort();

  assert.deepEqual(routes, pages, "one companion per page route");
});

test("noindex hosts never advertise the map", () => {
  // robots.txt names the sitemap, the file lists itself as Base URL, and the
  // sitemap never contains llms.txt: a noindex build has none of them.
  const sitemap = read("src/app/sitemap.ts");
  assert.doesNotMatch(sitemap, /llms\.txt/, "the sitemap is for pages, not the map");

  const routes = read("src/lib/sitemap-routes.ts");
  assert.doesNotMatch(routes, /llms\.txt/, "the sitemap route list excludes it");

  const robots = read("src/app/robots.ts");
  assert.match(robots, /robotsSitemap\(siteUrl\)/, "the sitemap is advertised only when indexable");
});
