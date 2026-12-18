import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { publishedCapabilities } from "../data/capabilities.ts";
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  INDEXNOW_MAX_URLS_PER_REQUEST,
  buildIndexNowPayloads,
  diffFingerprints,
  indexNowKeyLocation,
  indexNowKeyPath,
  isValidIndexNowKey,
  markdownCompanionPath,
  parseSitemapUrls,
  selectSubmissionUrls,
} from "./indexnow.ts";
import { markdownPages, markdownRoute } from "./markdown.ts";
import { collectSitemapRoutes } from "./sitemap-routes.ts";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";
const siteUrl = new URL("https://bmc.monadel.com.au");

test("the IndexNow key file is hosted at the root with the exact key", () => {
  const keyFile = join(projectRoot, "public", `${INDEXNOW_KEY}.txt`);
  const bytes = readFileSync(keyFile, "utf8");
  assert.equal(bytes, INDEXNOW_KEY, "the key file contains only the key, with no newline");
  assert.equal(isValidIndexNowKey(INDEXNOW_KEY), true);
  assert.equal(indexNowKeyPath(), `/${INDEXNOW_KEY}.txt`);
  assert.equal(
    indexNowKeyLocation(siteUrl),
    `https://bmc.monadel.com.au/${INDEXNOW_KEY}.txt`,
  );
});

test("keys outside the protocol format are rejected", () => {
  for (const bad of ["", "short", "has space 1234", "bad_underscore", "x".repeat(129)]) {
    assert.equal(isValidIndexNowKey(bad), false, `${bad || "(empty)"} is not a valid key`);
  }
  assert.equal(isValidIndexNowKey("abcd-1234-EFGH"), true);
});

test("the sitemap parser reads loc entries in order and deduplicates", () => {
  const xml = `<?xml version="1.0"?>
    <urlset>
      <url><loc>https://bmc.monadel.com.au/</loc></url>
      <url><loc> https://bmc.monadel.com.au/about/ </loc></url>
      <url><loc>https://bmc.monadel.com.au/a?x=1&amp;y=2</loc></url>
      <url><loc>https://bmc.monadel.com.au/about/</loc></url>
    </urlset>`;
  assert.deepEqual(parseSitemapUrls(xml), [
    "https://bmc.monadel.com.au/",
    "https://bmc.monadel.com.au/about/",
    "https://bmc.monadel.com.au/a?x=1&y=2",
  ]);
});

test("each page URL maps to its markdown companion", () => {
  assert.equal(markdownCompanionPath("https://bmc.monadel.com.au/"), "/index.md");
  assert.equal(markdownCompanionPath("https://bmc.monadel.com.au/about/"), "/about.md");
  assert.equal(
    markdownCompanionPath("https://bmc.monadel.com.au/capabilities/civil/"),
    "/capabilities/civil.md",
  );
});

test("the change diff detects added, changed and removed pages", () => {
  const previous = {
    "https://bmc.monadel.com.au/": "home-1",
    "https://bmc.monadel.com.au/about/": "about-1",
    "https://bmc.monadel.com.au/careers/": "careers-1",
  };
  const current = {
    "https://bmc.monadel.com.au/": "home-1",
    "https://bmc.monadel.com.au/about/": "about-2",
    "https://bmc.monadel.com.au/contact/": "contact-1",
  };
  const diff = diffFingerprints(previous, current);
  assert.deepEqual(diff.added, ["https://bmc.monadel.com.au/contact/"]);
  assert.deepEqual(diff.changed, ["https://bmc.monadel.com.au/about/"]);
  assert.deepEqual(diff.removed, ["https://bmc.monadel.com.au/careers/"]);
  assert.deepEqual(diff.urls, [
    "https://bmc.monadel.com.au/contact/",
    "https://bmc.monadel.com.au/about/",
    "https://bmc.monadel.com.au/careers/",
  ]);
});

test("an unchanged site produces no submissions", () => {
  const hashes = {
    "https://bmc.monadel.com.au/": "same",
    "https://bmc.monadel.com.au/about/": "same-too",
  };
  assert.deepEqual(diffFingerprints(hashes, { ...hashes }).urls, []);
});

test("only canonical URLs on the site origin are submitted", () => {
  const selected = selectSubmissionUrls(
    [
      "https://bmc.monadel.com.au/",
      "https://bmc.monadel.com.au/about/#team",
      "https://bmc.monadel.com.au/about/",
      "https://bmc-dev.sentdata.pro/about/",
      "http://bmc.monadel.com.au/about/",
      "not a url",
      "https://bmc.monadel.com.au/capabilities/civil/",
    ],
    siteUrl,
  );
  assert.deepEqual(selected, [
    "https://bmc.monadel.com.au/",
    "https://bmc.monadel.com.au/about/",
    "https://bmc.monadel.com.au/capabilities/civil/",
  ]);
});

test("the submission payload carries the host, key and key location", () => {
  const payloads = buildIndexNowPayloads({
    siteUrl,
    urls: [
      "https://bmc.monadel.com.au/",
      "https://bmc.monadel.com.au/about/",
      "https://bmc-dev.sentdata.pro/about/",
    ],
  });
  assert.equal(payloads.length, 1);
  assert.deepEqual(payloads[0], {
    host: "bmc.monadel.com.au",
    key: INDEXNOW_KEY,
    keyLocation: `https://bmc.monadel.com.au/${INDEXNOW_KEY}.txt`,
    urlList: ["https://bmc.monadel.com.au/", "https://bmc.monadel.com.au/about/"],
  });
  assert.equal(INDEXNOW_ENDPOINT, "https://api.indexnow.org/indexnow");
});

test("an empty or foreign-only list is refused instead of posted", () => {
  assert.throws(
    () => buildIndexNowPayloads({ siteUrl, urls: [] }),
    /no URLs on https:\/\/bmc\.monadel\.com\.au/,
  );
  assert.throws(
    () =>
      buildIndexNowPayloads({
        siteUrl,
        urls: ["https://bmc-uat.sentdata.pro/about/"],
      }),
    /no URLs on/,
  );
});

test("large submissions are batched at the protocol limit", () => {
  const urls = Array.from(
    { length: INDEXNOW_MAX_URLS_PER_REQUEST + 1 },
    (_, index) => `https://bmc.monadel.com.au/page-${index}/`,
  );
  const payloads = buildIndexNowPayloads({ siteUrl, urls });
  assert.equal(payloads.length, 2);
  assert.equal(payloads[0].urlList.length, INDEXNOW_MAX_URLS_PER_REQUEST);
  assert.equal(payloads[1].urlList.length, 1);
  assert.equal(payloads[1].urlList[0], `https://bmc.monadel.com.au/page-${INDEXNOW_MAX_URLS_PER_REQUEST}/`);
});

test("every sitemap route has a markdown companion to fingerprint", () => {
  const appDir = join(projectRoot, "src", "app");
  const pageFiles = readdirSync(appDir, { recursive: true, encoding: "utf8" });
  const sitemapRoutes = collectSitemapRoutes(pageFiles).sort();
  const companionRoutes = markdownPages(publishedCapabilities).map(markdownRoute).sort();
  assert.deepEqual(
    companionRoutes,
    sitemapRoutes,
    "a new page without a markdown companion would silently escape IndexNow change detection",
  );
});

test("IndexNow runs only on production, after publishing, and never fails a deploy", () => {
  const deploy = read("scripts/deploy.mjs");
  const capture = deploy.indexOf('"--capture"');
  const publish = deploy.indexOf('"wrangler pages deploy"');
  const submit = deploy.indexOf('"--from"');

  assert.ok(capture > 0 && publish > 0 && submit > 0, "all three steps are present in deploy.mjs");
  assert.ok(capture < publish, "the live baseline is captured before the new build is published");
  assert.ok(submit > publish, "URLs are submitted only after the new build is live");

  assert.match(
    deploy,
    /if \(mode === "production"\) \{[\s\S]*?submit-indexnow\.mjs"\), "--capture"/,
    "only production captures a baseline",
  );
  assert.match(
    deploy,
    /if \(mode === "production" && indexNowBaseline\) \{[\s\S]*?submit-indexnow\.mjs"\), "--from"/,
    "only production submits, and only after a successful capture",
  );

  const submitBlock = deploy.slice(submit, deploy.indexOf("if (config.warmBase)"));
  assert.ok(submitBlock.length > 0, "the submit block ends before the image warm");
  assert.doesNotMatch(
    submitBlock,
    /runBin\(/,
    "runBin exits on failure, which would fail a deploy that is already live",
  );
  assert.match(submitBlock, /indexNow\.status !== 0/, "a failed submission is reported instead of thrown");
});
