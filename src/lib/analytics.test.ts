import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import {
  POSTHOG_BUILD_ENV,
  POSTHOG_HOST,
  POSTHOG_PROJECT_TOKEN,
} from "../../scripts/analytics-config.mjs";
import { contact } from "../data/contact.ts";
import { buildAnalyticsScript, leadMethodForHref } from "./analytics.ts";
import { readSource } from "./source-scan.ts";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";

test("only the production release build merges the PostHog settings", () => {
  assert.match(POSTHOG_PROJECT_TOKEN, /^phc_[A-Za-z0-9]+$/, "a public PostHog project token");
  assert.match(POSTHOG_HOST, /^https:\/\/.+posthog\.com$/, "the US Cloud ingestion host");
  assert.deepEqual(POSTHOG_BUILD_ENV, {
    NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: POSTHOG_PROJECT_TOKEN,
    NEXT_PUBLIC_POSTHOG_HOST: POSTHOG_HOST,
  });

  const deploy = read("scripts/deploy.mjs");
  assert.match(
    deploy,
    /production:\s*\{[\s\S]*?\.\.\.POSTHOG_BUILD_ENV/,
    "the production mode merges the analytics build env",
  );
  for (const mode of ["main", "dev", "uat", "preview"]) {
    const block = deploy.match(new RegExp(`${mode}:\\s*\\{[\\s\\S]*?\\n  \\},`))?.[0] ?? "";
    assert.doesNotMatch(block, /POSTHOG/, `${mode} do not carry analytics settings`);
  }

  const sharedConfig = read("scripts/deploy-config.mjs");
  assert.doesNotMatch(
    sharedConfig,
    /phc_|POSTHOG/,
    "deploy-config stays free of the analytics token because client components import it",
  );
});

test("the layout includes the analytics script only when the build has PostHog settings", () => {
  const layout = read("src/app/layout.tsx");
  assert.match(layout, /process\.env\.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN/);
  assert.match(layout, /process\.env\.NEXT_PUBLIC_POSTHOG_HOST/);
  assert.match(layout, /buildAnalyticsScript\(\{ token: posthogToken, host: posthogHost \}\)/);
  assert.match(layout, /analyticsScript \? \(/);
  assert.match(layout, /<script\s+id="posthog-analytics"/);
});

test("the generated analytics script carries the agreed PostHog configuration", () => {
  const script = buildAnalyticsScript({ token: "phc_test", host: "https://us.i.posthog.com" });

  assert.match(script, /posthog\.init\(cfg\.token/);
  assert.match(script, /capture_pageview: false/);
  assert.match(script, /capture_pageleave: true/);
  assert.match(script, /person_profiles: "identified_only"/);
  assert.match(script, /autocapture: true/);
  assert.match(script, /respect_dnt: true/);
  assert.match(script, /session_recording: \{ maskAllInputs: true \}/);
  assert.match(script, /disable_surveys: true/);
  assert.match(script, /capture_dead_clicks: false/);
  assert.match(script, /capture_performance: \{ web_vitals: false, network_timing: true \}/);
  assert.match(script, /advanced_disable_feature_flags: true/);
  assert.match(script, /capture_heatmaps: false/);
  assert.match(script, /disable_conversations: true/);
  assert.doesNotMatch(
    script,
    /disable_external_dependency_loading: true/,
    "the session recorder still loads as an external dependency",
  );
  assert.match(script, /posthog\.capture\("\$pageview"\)/);
  assert.match(script, /if \(current === lastPage\) return;/);
  assert.match(script, /posthog\.capture\("lead_click"/);
  assert.match(script, /pushState/);
  assert.match(script, /requestIdleCallback/);
  assert.match(script, /setTimeout\(function\(\)\{[\s\S]*?\}, 2500\)/, "the idle start waits past first paint");
  assert.match(script, /"pointerdown", "keydown", "touchstart", "scroll"/);
  assert.match(script, /window\.addEventListener\("load", schedule, \{ once: true \}\)/);
  assert.match(script, /queued\.push\(payload\)/);
  assert.match(script, new RegExp(contact.email.estimating.replace(/[.]/g, "\\.")));
  assert.match(script, /"https:\/\/us\.i\.posthog\.com"/);
  assert.doesNotMatch(script, /<\/script>/i);
});

test("every lead route maps to its own lead_click method", () => {
  assert.equal(leadMethodForHref(`tel:${contact.phone}`), "phone");
  assert.equal(leadMethodForHref(`mailto:${contact.email.estimating}`), "email_estimating");
  assert.equal(
    leadMethodForHref(`mailto:${contact.email.serviceCentre}?subject=Plant%20enquiry`),
    "email_service",
  );
  assert.equal(leadMethodForHref("mailto:someone@example.com"), "email_other");
  assert.equal(
    leadMethodForHref("/downloads/BMC-Capability-Statement-2026.pdf"),
    "capability_statement",
  );
  assert.equal(leadMethodForHref(contact.careersUrl), "careers");
  assert.equal(leadMethodForHref(contact.linkedin), "linkedin");
});

test("ordinary navigation is not captured as a lead", () => {
  assert.equal(leadMethodForHref("/contact/"), null);
  assert.equal(leadMethodForHref("/capabilities/fabrication/"), null);
  assert.equal(leadMethodForHref("https://example.com/"), null);
  assert.equal(leadMethodForHref("#main"), null);
});

test("the privacy policy describes website tools without naming analytics vendors", () => {
  const privacy = read("src/app/privacy/page.tsx");

  assert.match(privacy, /We use website tools that may collect technical information/);
  assert.match(privacy, /maintain and secure the website/);
  assert.match(privacy, /first-party cookie and browser storage/);
  assert.match(privacy, /service providers who help us operate, secure and improve the website/);
  assert.match(privacy, /Last updated: December 2026/);
  assert.doesNotMatch(privacy, /PostHog|Cloudflare/);
  assert.doesNotMatch(privacy, /outside Australia/);
  assert.doesNotMatch(
    privacy,
    /This website does not use advertising or tracking cookies/,
    "the old no-tracking-cookies claim is gone",
  );
});
