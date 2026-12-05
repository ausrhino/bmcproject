import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { collectRoutes } from "./routes.ts";
import { readSource } from "./source-scan.ts";
import { monadelphousUrls } from "../data/company.ts";

/**
 * Guards the governance page's legal wording and its two outbound links.
 * The copy is client-supplied and only lightly sub-edited, so the facts that
 * must not drift are the confirmed legal name and the Monadelphous targets,
 * which the page reads from `company.ts`.
 */
const srcRoot = fileURLToPath(new URL("../", import.meta.url));
const page = readSource(srcRoot, "app/governance/page.tsx") ?? "";

const actionLinks = [
  ...page.matchAll(/<ActionLink\b[\s\S]*?<\/ActionLink>/g),
].map((match) => match[0]);

const externalLinks = [
  {
    name: "Monadelphous Corporate Governance",
    constant: "corporateGovernanceUrl",
  },
  {
    name: "Monadelphous Integrity Hotline",
    constant: "integrityHotlineUrl",
  },
];

test("the governance page uses the confirmed legal name and leaves no placeholder", () => {
  assert.match(
    page,
    /contact\.legalEntity/,
    "the legal name comes from the contact record rather than being retyped",
  );
  assert.match(
    page,
    /\("BMC"\)/,
    "the short form is introduced at first mention",
  );
  assert.doesNotMatch(
    page,
    /\[Subsidiary name\]/,
    "the supplied placeholder is replaced",
  );
});

test("the governance page links to Monadelphous in a new tab and says so", () => {
  const targets: Record<string, string> = {
    corporateGovernanceUrl: monadelphousUrls.corporateGovernance,
    integrityHotlineUrl: monadelphousUrls.integrityHotline,
  };

  for (const { name, constant } of externalLinks) {
    assert.ok(
      page.includes(`const ${constant} = monadelphousUrls.`),
      `${constant} derives from the shared Monadelphous URLs`,
    );
    assert.match(targets[constant], /^https:\/\/www\.monadelphous\.com\.au\//);

    const link = actionLinks.find((candidate) =>
      candidate.includes(`href={${constant}}`),
    );
    assert.ok(link, `${name} links through ${constant}`);
    assert.match(link, /\bnewTab\b/, `${name} opens in a new tab`);
    assert.match(link, new RegExp(name), `the link text names ${name}`);
  }
});

test("the governance page is a static route, so the sitemap picks it up", () => {
  const appDir = fileURLToPath(new URL("../app", import.meta.url));
  const pageFiles = readdirSync(appDir, { recursive: true, encoding: "utf8" });
  assert.ok(collectRoutes(pageFiles).staticRoutes.includes("/governance/"));
});
