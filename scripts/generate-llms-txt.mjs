#!/usr/bin/env node
/**
 * Write `/llms.txt` and every page's markdown companion into the static export.
 *
 *   node scripts/generate-llms-txt.mjs      (runs as `postbuild`)
 *
 * A Next route handler cannot express "this file does not exist" in a static
 * export: the export writes whatever body the handler returns, and Cloudflare
 * Pages serves it with a 200. That is the wrong shape for files that must be
 * absent on the noindex hosts, so they are written here instead, after the
 * export, and only when the build's own indexing policy says so.
 *
 * The text comes from `src/lib/llms.ts` and `src/lib/markdown.ts`, the modules
 * the test suite reads, so the files and their guards cannot drift.
 */
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildLlmsFullText, buildLlmsText } from "../src/lib/llms.ts";
import { buildMarkdown, markdownPages, markdownPath, markdownRoute } from "../src/lib/markdown.ts";
import { publishedCapabilities } from "../src/data/capabilities.ts";
import { contact } from "../src/data/contact.ts";
import { markets } from "../src/data/markets.ts";
import { projects as projectList } from "../src/data/projects.ts";
import { workshopCopy } from "../src/data/claims.ts";
import {
  communityRelationships,
  communitySponsorship,
  site,
  values,
} from "../src/data/site.ts";
import { resolveIndexingFromEnv } from "../src/lib/indexing-policy.ts";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "out");
const llmsFile = join(outDir, "llms.txt");
const llmsFullFile = join(outDir, "llms-full.txt");

const { allowIndexing, siteUrl } = resolveIndexingFromEnv();

/** The paths this script owns, so a noindex build can clear them all. */
const MD_PATHS = markdownPages(publishedCapabilities).map((page) => markdownPath(markdownRoute(page)));

if (!allowIndexing) {
  // Nothing to write, and any stale copy left by an earlier build in the same
  // directory must not survive.
  await Promise.all(
    [llmsFile, llmsFullFile, ...MD_PATHS.map((path) => join(outDir, path))].map((path) =>
      rm(path, { force: true }),
    ),
  );
  console.log("llms.txt and page markdown: skipped (noindex build)");
  process.exit(0);
}

const facts = {
  allowIndexing,
  siteUrl,
  site: {
    name: site.name,
    fullName: site.fullName,
    description: site.description,
    monadelphousUrl: site.monadelphousUrl,
  },
  contact,
};

const text = buildLlmsText({
  ...facts,
  capabilities: publishedCapabilities,
  capabilityStatementUrl: site.capabilityStatement,
  markets: markets.map((market) => market.name),
});

if (!text) throw new Error("llms.txt: indexable build produced no text");
await writeFile(llmsFile, text, "utf8");

/*
 * The flat pages' titles and descriptions, copied from each page's own
 * `buildPageMetadata` call. A test holds every entry to the page module's
 * source, so a changed description fails the suite rather than silently
 * shipping a stale markdown file.
 */
const pages = {
  projects: {
    title: "Our Experience",
    description:
      "Technically complex projects delivered to the highest safety and quality standards: power, water, oil and gas, renewables and infrastructure across Victoria and beyond.",
  },
  about: {
    title: "Who We Are",
    description:
      "BMC is a maintenance and construction services contractor delivering positive project outcomes across Victoria for more than 20 years.",
  },
  "how-we-work": {
    title: "How We Work",
    description:
      "Safety driven through culture and process, ISO 9001, ISO 14001 and ISO 45001 certification, systems integration and continuous improvement. That is how BMC delivers reliably.",
  },
  community: {
    title: "Community",
    description:
      "BMC is proud to be part of the Morwell and broader Gippsland community: local employment, apprenticeships, sporting club sponsorships and youth support.",
  },
  careers: {
    title: "Careers",
    description:
      "Civil, mechanical, electrical and instrumentation trades, apprenticeships and professional roles with BMC in the Latrobe Valley. Apply through Monadelphous Careers.",
  },
  contact: {
    title: "Contact",
    description: workshopCopy.contactMeta,
  },
  privacy: {
    title: "Privacy Policy",
    description:
      "How BMC collects, uses and protects personal information in accordance with the Privacy Act 1988 (Cth) and the Australian Privacy Principles.",
  },
  governance: {
    title: "Corporate governance",
    description:
      "How BMC, a wholly owned subsidiary of Monadelphous Group Limited, applies the Monadelphous corporate governance framework, and how to raise an integrity or whistleblower concern.",
  },
};

const content = {
  ...facts,
  capabilities: publishedCapabilities,
  projects: projectList,
  capabilityStatementUrl: site.capabilityStatement,
  markets: markets.map((market) => market.name),
  homeLead:
    "Fabrication, civil, structural, mechanical, electrical, high voltage plant and testing and commissioning, with rope access and plant and equipment servicing behind the core trades.",
  values: values.map((value) => value.name),
  sponsorships: communitySponsorship,
  relationships: communityRelationships,
  pages,
};

let written = 0;
const companions = [];
for (const page of markdownPages(publishedCapabilities)) {
  const body = buildMarkdown({ ...content, page });
  if (!body) throw new Error(`markdown: indexable build produced no text for ${page.kind}`);

  const target = join(outDir, markdownPath(markdownRoute(page)));
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, body, "utf8");
  companions.push(body);
  written += 1;
}

const fullText = buildLlmsFullText({
  allowIndexing,
  siteUrl,
  site: { fullName: site.fullName, description: site.description },
  pages: companions,
});
if (!fullText) throw new Error("llms-full.txt: indexable build produced no text");
await writeFile(llmsFullFile, fullText, "utf8");

console.log(
  `llms.txt: wrote ${text.length} bytes; llms-full.txt: wrote ${fullText.length} bytes; markdown: wrote ${written} page files`,
);
