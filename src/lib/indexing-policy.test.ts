import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  DEFAULT_LAUNCH_SITE_URL,
  DEPLOY_MODES,
  IMAGE_HOST,
  resolveLaunchSiteUrl,
} from "../../scripts/deploy-config.mjs";
import { contact } from "../data/contact.ts";
import { resolveIndexing, resolveIndexingFromEnv } from "./indexing-policy.ts";
import { buildRobots } from "./robots.ts";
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
  const robots = buildRobots({
    allowIndexing: true,
    siteUrl: new URL("https://bmc.monadel.com.au"),
  });

  assert.equal(robots.host, "bmc.monadel.com.au");
  assert.doesNotMatch(
    String(robots.host),
    /^https?:|\/$/,
    "the Host directive takes a bare hostname, not a URL",
  );
  assert.equal(robots.sitemap, "https://bmc.monadel.com.au/sitemap.xml");
});

test("a noindex robots file disallows everything and advertises nothing", () => {
  const robots = buildRobots({
    allowIndexing: false,
    siteUrl: new URL("https://bmc.monadel.com.au"),
  });

  assert.deepEqual(robots, { rules: { userAgent: "*", disallow: "/" } });
});

const siteFacts = {
  name: "BMC",
  description: "A description the test supplies, so the field cannot be hardcoded.",
};

test("site structured data exists only on an indexable build with a site URL", () => {
  assert.deepEqual(
    buildSiteSchemas({
      allowIndexing: false,
      siteUrl: new URL("https://bmc.monadel.com.au"),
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
    siteUrl: new URL("https://bmc.monadel.com.au"),
    site: siteFacts,
  });

  assert.deepEqual(
    blocks.map((block) => block["@type"]),
    ["Organization", "WebSite"],
    "one Organization and one WebSite block",
  );
});

test("structured data reads its facts from the contact and site data", () => {
  const [organization, website] = buildSiteSchemas({
    allowIndexing: true,
    siteUrl: new URL("https://bmc.monadel.com.au"),
    site: siteFacts,
  });

  assert.equal(organization.name, siteFacts.name);
  assert.equal(organization.legalName, contact.legalEntity);
  assert.equal(organization.description, siteFacts.description);
  assert.equal(organization.url, "https://bmc.monadel.com.au/");
  assert.equal(organization.logo, "https://bmc.monadel.com.au/icon.png");
  assert.deepEqual(organization.sameAs, [contact.linkedin]);

  assert.equal(website.name, siteFacts.name);
  assert.equal(website.description, siteFacts.description);
  assert.equal(website.url, "https://bmc.monadel.com.au/");
});

test("the schema module duplicates neither the legal name nor the launch host", () => {
  const schema = read("src/lib/structured-data.ts");
  assert.doesNotMatch(schema, /BMC Holdings \(Vic\) Pty Ltd/);
  assert.doesNotMatch(schema, /bmc\.monadel\.com\.au/);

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
  assert.equal(DEFAULT_LAUNCH_SITE_URL, "https://bmc.monadel.com.au");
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
    "https://bmc.monadel.com.au",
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
    /^NEXT_PUBLIC_SITE_URL=https:\/\/bmc\.monadel\.com\.au$/m,
  );
});
