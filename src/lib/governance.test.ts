import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { collectRoutes } from "./routes.ts";

/**
 * Guards the governance page's legal wording and its two outbound links.
 * The copy is client-supplied and only lightly sub-edited, so the facts that
 * must not drift are the confirmed legal name and the Monadelphous targets.
 */
const page = readFileSync(
  new URL("../app/governance/page.tsx", import.meta.url),
  "utf8",
);

const actionLinks = [
  ...page.matchAll(/<ActionLink\b[\s\S]*?<\/ActionLink>/g),
].map((match) => match[0]);

const externalLinks = [
  {
    name: "Monadelphous Corporate Governance",
    constant: "corporateGovernanceUrl",
    url: "https://www.monadelphous.com.au/about-us/corporate-governance/",
  },
  {
    name: "Monadelphous Integrity Hotline",
    constant: "integrityHotlineUrl",
    url: "https://www.monadelphous.com.au/contact/integrity-hotline/",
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
  for (const { name, constant, url } of externalLinks) {
    assert.ok(page.includes(url), `${constant} points at ${url}`);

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
