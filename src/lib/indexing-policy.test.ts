import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_LAUNCH_SITE_URL, resolveLaunchSiteUrl } from "../../scripts/site-hosts.mjs";
import { contact } from "../data/contact.ts";
import { resolveIndexing, resolveIndexingFromEnv } from "./indexing-policy.ts";
import { buildRobots } from "./robots.ts";
import { buildSiteSchemas } from "./structured-data.ts";

const read = (path: string) =>
  readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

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

test("every deploy mode that bakes a public site URL names the launch host", () => {
  const deploy = read("scripts/deploy.mjs");

  assert.doesNotMatch(deploy, /bmc-main|BMC_MAIN_SITE_URL/, "the dead host is gone");
  assert.match(
    deploy,
    /import \{ resolveLaunchSiteUrl \} from "\.\/site-hosts\.mjs"/,
    "the script reads the one launch-host constant",
  );

  const modeBlock = (name: string) => {
    const match = deploy.match(new RegExp(`${name}: \\{[\\s\\S]*?\\n  \\},`));
    assert.ok(match, `${name} mode exists`);
    return match[0];
  };

  assert.match(modeBlock("production"), /NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL/);
  assert.match(modeBlock("main"), /NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL/);
  assert.match(modeBlock("dev"), /NEXT_PUBLIC_SITE_URL: DEV_SITE_URL/);
  assert.doesNotMatch(
    modeBlock("preview"),
    /NEXT_PUBLIC_SITE_URL/,
    "a preview has no public origin to bake",
  );
});

test("the env example teaches the launch host", () => {
  assert.match(
    read(".env.example"),
    /^NEXT_PUBLIC_SITE_URL=https:\/\/bmc\.monadel\.com\.au$/m,
  );
});
