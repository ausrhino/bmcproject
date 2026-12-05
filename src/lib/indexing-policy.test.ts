import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_LAUNCH_SITE_URL,
  DEPLOY_MODES,
  IMAGE_HOST,
  resolveLaunchSiteUrl,
} from "../../scripts/deploy-config.mjs";
import { companyAddressParts } from "../data/company.ts";
import { contact } from "../data/contact.ts";
import { resolveIndexing, resolveIndexingFromEnv } from "./indexing-policy.ts";
import { AI_CRAWLERS, buildRobots, robotsHost, robotsSitemap } from "./robots.ts";
import { readSource } from "./source-scan.ts";
import { buildSiteSchemas } from "./structured-data.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

test("a build with a site URL and no flag is indexable", () => {
  const result = resolveIndexing({ siteUrl: "https://www.bmcgroup.com.au" });
  assert.equal(result.allowIndexing, true);
  assert.equal(result.siteUrl?.toString(), "https://www.bmcgroup.com.au/");
});

test("an explicit false flag marks the build non-indexable", () => {
  const result = resolveIndexing({
    siteUrl: "https://www.bmcgroup.com.au",
    allowIndexing: "false",
  });
  assert.equal(result.allowIndexing, false);
});

test("a flag that is neither true nor false fails instead of guessing", () => {
  assert.throws(
    () =>
      resolveIndexing({
        siteUrl: "https://www.bmcgroup.com.au",
        allowIndexing: "flase",
      }),
    /NEXT_PUBLIC_ALLOW_INDEXING/,
  );
});

test("a release build without a site URL fails loudly", () => {
  assert.throws(
    () => resolveIndexing({ siteUrl: "", release: "true" }),
    /NEXT_PUBLIC_SITE_URL/,
  );
});

test("a release build with indexing switched off fails loudly", () => {
  assert.throws(
    () =>
      resolveIndexing({
        siteUrl: "https://www.bmcgroup.com.au",
        allowIndexing: "false",
        release: "true",
      }),
    /NEXT_PUBLIC_ALLOW_INDEXING/,
  );
});

test("a release build with a site URL and no flag is indexable", () => {
  const result = resolveIndexing({
    siteUrl: "https://www.bmcgroup.com.au",
    release: "true",
  });
  assert.equal(result.allowIndexing, true);
});

test("the env mapping reads the three build variables", () => {
  assert.throws(
    () =>
      resolveIndexingFromEnv({
        NEXT_PUBLIC_SITE_URL: "https://www.bmcgroup.com.au",
        NEXT_PUBLIC_ALLOW_INDEXING: "false",
        BMC_RELEASE: "true",
      }),
    /Release build refused/,
  );
  const preview = resolveIndexingFromEnv({
    NEXT_PUBLIC_SITE_URL: "https://www.bmcgroup.com.au",
    NEXT_PUBLIC_ALLOW_INDEXING: "false",
  });
  assert.equal(preview.allowIndexing, false);
  assert.equal(preview.siteUrl?.toString(), "https://www.bmcgroup.com.au/");
});

test("the env mapping with nothing set is noindex", () => {
  assert.deepEqual(resolveIndexingFromEnv({}), { siteUrl: null, allowIndexing: false });
});

test("a site URL with trailing slashes is normalised", () => {
  const result = resolveIndexing({ siteUrl: " https://dev.bmcgroup.com.au/preview// " });
  assert.equal(result.siteUrl?.toString(), "https://dev.bmcgroup.com.au/preview");
});

test("the release robots file names the host without a scheme or trailing slash", () => {
  const siteUrl = new URL("https://www.bmc.monadel.com.au");

  assert.equal(robotsHost(siteUrl), "www.bmc.monadel.com.au");
  assert.doesNotMatch(
    String(robotsHost(siteUrl)),
    /^https?:|\/$/,
    "the Host directive takes a bare hostname, not a URL",
  );
  assert.equal(robotsSitemap(siteUrl), "https://www.bmc.monadel.com.au/sitemap.xml");
});

test("an indexable robots file allows every crawler, one group each", () => {
  const groups = buildRobots({
    allowIndexing: true,
    siteUrl: new URL("https://www.bmc.monadel.com.au"),
  });

  assert.deepEqual(groups[0], { userAgent: "*", allow: "/" });
  assert.deepEqual(
    groups.slice(1).map((group) => group.userAgent),
    [...AI_CRAWLERS],
    "one allow group per named AI agent, in the declared order",
  );
  for (const group of groups) {
    assert.equal(group.allow, "/", `${String(group.userAgent)} is allowed the whole site`);
    assert.equal(group.disallow, undefined, `${String(group.userAgent)} has no disallow`);
  }
});

test("a noindex robots file disallows the wildcard and every named agent", () => {
  const groups = buildRobots({
    allowIndexing: false,
    siteUrl: new URL("https://www.bmc.monadel.com.au"),
  });

  assert.deepEqual(groups[0], { userAgent: "*", disallow: "/" });
  assert.deepEqual(
    groups.slice(1).map((group) => group.userAgent),
    [...AI_CRAWLERS],
    "every named agent is disallowed by name, so none falls through to a wildcard",
  );
  for (const group of groups) {
    assert.equal(group.disallow, "/", `${String(group.userAgent)} is disallowed`);
    assert.equal(group.allow, undefined, `${String(group.userAgent)} is allowed nothing`);
  }
});

test("the noindex list and the indexable list name the same agents", () => {
  const indexable = buildRobots({ allowIndexing: true, siteUrl: null });
  const noindex = buildRobots({ allowIndexing: false, siteUrl: null });

  assert.deepEqual(
    indexable.map((group) => group.userAgent),
    noindex.map((group) => group.userAgent),
    "the two faces are one switch over one agent list",
  );
});

test("the retired Anthropic and Claude tokens are not named", () => {
  const names = new Set<string>(AI_CRAWLERS);

  for (const retired of ["Claude-Web", "anthropic-ai"]) {
    assert.equal(names.has(retired), false, `${retired} is retired by its vendor`);
  }
  for (const current of ["ClaudeBot", "Claude-SearchBot", "Claude-User"]) {
    assert.equal(names.has(current), true, `${current} is Anthropic's current token`);
  }
});

const siteFacts = {
  name: "BMC",
  description: "A description the test supplies, so the field cannot be hardcoded.",
  markets: ["Power"],
  capabilities: [{ name: "Fabrication" }],
  monadelphousUrl: "https://parent.example/",
};

/** The graph's entities, keyed by `@type`, from the one block a build emits. */
function siteGraph(blocks: ReturnType<typeof buildSiteSchemas>) {
  const graph = blocks[0]["@graph"] as Array<Record<string, unknown>>;
  return Object.fromEntries(graph.map((entity) => [String(entity["@type"]), entity]));
}

test("site structured data exists only on an indexable build with a site URL", () => {
  assert.deepEqual(
    buildSiteSchemas({
      allowIndexing: false,
      siteUrl: new URL("https://www.bmc.monadel.com.au"),
      site: siteFacts,
    }),
    [],
    "a noindex build publishes no structured data",
  );
  assert.deepEqual(
    buildSiteSchemas({ allowIndexing: true, siteUrl: null, site: siteFacts }),
    [],
    "without a site URL there is no absolute entity to describe",
  );

  const blocks = buildSiteSchemas({
    allowIndexing: true,
    siteUrl: new URL("https://www.bmc.monadel.com.au"),
    site: siteFacts,
  });

  assert.equal(blocks.length, 1, "one @graph block, not three independent ones");
  assert.deepEqual(
    Object.keys(siteGraph(blocks)),
    ["Organization", "WebSite", "ProfessionalService"],
    "one Organization, one WebSite and one ProfessionalService entity",
  );
});

test("structured data reads its facts from the contact and site data", () => {
  const graph = siteGraph(
    buildSiteSchemas({
      allowIndexing: true,
      siteUrl: new URL("https://www.bmc.monadel.com.au"),
      site: siteFacts,
    }),
  );
  const { Organization: organization, WebSite: website, ProfessionalService: service } = graph;

  assert.equal(organization.name, siteFacts.name);
  assert.equal(organization.legalName, contact.legalEntity);
  assert.equal(organization.description, siteFacts.description);
  assert.equal(organization.url, "https://www.bmc.monadel.com.au/");
  assert.equal(organization.logo, "https://www.bmc.monadel.com.au/icon.png");
  assert.equal(organization.telephone, contact.phone);
  assert.deepEqual(organization.sameAs, [contact.linkedin, siteFacts.monadelphousUrl]);

  assert.deepEqual(organization.address, {
    "@type": "PostalAddress",
    streetAddress: companyAddressParts.streetAddress,
    addressLocality: companyAddressParts.addressLocality,
    addressRegion: companyAddressParts.addressRegion,
    postalCode: companyAddressParts.postalCode,
    addressCountry: companyAddressParts.addressCountry,
  });

  assert.equal(website.name, siteFacts.name);
  assert.equal(website.description, siteFacts.description);
  assert.equal(website.url, "https://www.bmc.monadel.com.au/");
  assert.deepEqual(website.publisher, { "@id": organization["@id"] });

  assert.deepEqual(service.parentOrganization, { "@id": organization["@id"] });
  assert.deepEqual(
    service.knowsAbout,
    siteFacts.capabilities.map((capability) => capability.name),
    "the capabilities the site publishes, not a hand-kept copy",
  );
});

test("the schema module duplicates neither the legal name nor the launch host", () => {
  const schema = read("src/lib/structured-data.ts");
  assert.doesNotMatch(schema, /BMC Holdings \(Vic\) Pty Ltd/);
  assert.doesNotMatch(schema, /www\\.bmc\\.monadel\\.com\\.au/);

  const layout = read("src/app/layout.tsx");
  assert.match(
    layout,
    /buildSiteSchemas\(\{/,
    "the layout renders the shared builder instead of its own literals",
  );
  assert.doesNotMatch(
    layout,
    /legalName\s*:/,
    "the legal name reaches the page through the data, not the layout",
  );
});

test("the launch host is declared once, with an env override", () => {
  assert.equal(DEFAULT_LAUNCH_SITE_URL, "https://www.bmc.monadel.com.au");
  assert.equal(resolveLaunchSiteUrl({}), DEFAULT_LAUNCH_SITE_URL);
  assert.equal(
    resolveLaunchSiteUrl({ BMC_LAUNCH_SITE_URL: " https://staging.example.com// " }),
    "https://staging.example.com",
    "an override is trimmed and loses its trailing slashes",
  );
});

test("the deploy modes map onto the hosts and projects the site uses", () => {
  assert.equal(DEPLOY_MODES.production.branch, "main");
  assert.equal(DEPLOY_MODES.main.project, "bmc-prod");
  assert.equal(DEPLOY_MODES.dev.siteUrl, "https://bmc-dev.sentdata.pro");
  assert.equal(DEPLOY_MODES.uat.project, "bmc-uat");
  assert.equal(DEPLOY_MODES.uat.siteUrl, "https://bmc-uat.sentdata.pro");
  assert.equal(DEPLOY_MODES.preview.branch, null, "a preview takes its branch from the command line");
});

test("a new mode is one entry in DEPLOY_MODES and a case in the workflow", () => {
  // ADR 0012: the mode table is declared once. deploy.mjs keeps workstation
  // overrides, but it must not name the warm host or a mode's build env.
  const deploy = read("scripts/deploy.mjs");
  assert.doesNotMatch(deploy, /^const MODES\s*=/m, "deploy.mjs declares no mode table of its own");
  assert.doesNotMatch(deploy, /warmBase:\s*"(?:https?:)?/, "deploy.mjs names no warm host");
  assert.doesNotMatch(deploy, /BMC_RELEASE/, "the release flag is declared in the config only");
  assert.match(read(".gitea/workflows/deploy.yml"), /case .* in/, "the workflow still selects the mode");
});

test("each mode bakes the build env its indexing stance requires", () => {
  assert.equal(DEPLOY_MODES.production.buildEnv.BMC_RELEASE, "true");
  assert.equal(DEPLOY_MODES.production.buildEnv.NEXT_PUBLIC_ALLOW_INDEXING, undefined);

  for (const mode of ["main", "dev", "uat", "preview"]) {
    assert.equal(DEPLOY_MODES[mode].buildEnv.BMC_RELEASE, "", `${mode} is not a release build`);
    assert.equal(
      DEPLOY_MODES[mode].buildEnv.NEXT_PUBLIC_ALLOW_INDEXING,
      "false",
      `${mode} is noindexed`,
    );
  }

  // Production, main and preview leave the image zone, so they point at the
  // image host; dev and UAT are in it and compose relative URLs.
  for (const mode of ["production", "main", "preview"]) {
    assert.equal(DEPLOY_MODES[mode].buildEnv.NEXT_PUBLIC_IMAGE_BASE_URL, IMAGE_HOST);
  }
  for (const mode of ["dev", "uat"]) {
    assert.equal(DEPLOY_MODES[mode].buildEnv.NEXT_PUBLIC_IMAGE_BASE_URL, undefined);
  }
});

test("every host and account is named in the deploy config, not restated elsewhere", () => {
  const config = read("scripts/deploy-config.mjs");

  for (const value of [
    "https://www.bmc.monadel.com.au",
    "https://bmc-dev.sentdata.pro",
    "https://bmc-uat.sentdata.pro",
    "https://images.sentdata.pro",
    "bf9b89ccc40e8c076e8056916c3339e7",
  ]) {
    assert.ok(config.includes(value), `the deploy config names ${value}`);
    assert.ok(
      !read(".gitea/workflows/deploy.yml").includes(value),
      `the workflow does not restate ${value}`,
    );
    assert.ok(!read("scripts/deploy.mjs").includes(value), `deploy.mjs does not restate ${value}`);
  }

  assert.match(config, /\(env = process\.env\)/, "the config still takes an environment");
  assert.doesNotMatch(read("src/lib/images.ts"), /sentdata\.pro/, "images.ts imports the image host");
});

test("the env example teaches the launch host", () => {
  assert.match(
    read(".env.example"),
    /^NEXT_PUBLIC_SITE_URL=https:\/\/www\.bmc\.monadel\.com\.au$/m,
  );
});
