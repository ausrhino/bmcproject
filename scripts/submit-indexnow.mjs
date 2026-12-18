#!/usr/bin/env node
/**
 * Notify IndexNow when the launch site's page content changes.
 *
 *   node scripts/submit-indexnow.mjs --capture .wrangler/indexnow-baseline.json
 *   node scripts/submit-indexnow.mjs --from .wrangler/indexnow-baseline.json
 *   node scripts/submit-indexnow.mjs --dry-run
 *   node scripts/submit-indexnow.mjs --all           (one-time seed)
 *   node scripts/submit-indexnow.mjs --all --dry-run
 *
 * A production deploy captures the live site's page fingerprints before it
 * publishes, then runs the second form after `wrangler pages deploy`: only
 * added, changed and removed canonical page URLs are sent. Without `--from`
 * the script fetches the live fingerprints itself, which is the manual check
 * against a local build. `--all` selects every current sitemap page for the
 * one-time seed after launch.
 *
 * Fingerprints come from the markdown companion of each sitemap URL, generated
 * from `src/data/` by the post-build step. That keeps build hashes, the build
 * stamp and layout-only churn out of the signal, so an unchanged page is never
 * resubmitted. The launch host check, URL filtering and payload shape live in
 * `src/lib/indexnow.ts` and the test suite.
 */
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_LAUNCH_SITE_URL } from "./deploy-config.mjs";
import {
  INDEXNOW_ENDPOINT,
  INDEXNOW_KEY,
  buildIndexNowPayloads,
  diffFingerprints,
  indexNowKeyPath,
  markdownCompanionPath,
  parseSitemapUrls,
  selectSubmissionUrls,
} from "../src/lib/indexnow.ts";

// Node strips TypeScript types when importing the helpers above. Keep the
// module-type warning out of the deploy log without hiding real warnings.
process.removeAllListeners("warning");
process.on("warning", (warning) => {
  if (warning.code === "MODULE_TYPELESS_PACKAGE_JSON") return;
  console.warn(warning.message);
});

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const defaultOutDir = join(repoRoot, "out");
const TIMEOUT_MS = 20_000;
const USER_AGENT = `bmc-indexnow/1.0 (+${DEFAULT_LAUNCH_SITE_URL})`;

function sha256(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function parseArgs(argv) {
  const options = { capture: "", from: "", all: false, dryRun: false, help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--capture") options.capture = argv[index + 1] ?? "";
    else if (arg.startsWith("--capture=")) options.capture = arg.slice("--capture=".length);
    else if (arg === "--from") options.from = argv[index + 1] ?? "";
    else if (arg.startsWith("--from=")) options.from = arg.slice("--from=".length);
    else if (arg === "--all") options.all = true;
    else if (arg === "--dry-run") options.dryRun = true;
    else if (arg === "--help" || arg === "-h") options.help = true;
  }
  return options;
}

function resolveSiteUrl(localUrls) {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) return new URL(configured);
  if (localUrls.length > 0) return new URL(new URL(localUrls[0]).origin);
  return new URL(DEFAULT_LAUNCH_SITE_URL);
}

function isLaunchHost(siteUrl) {
  return siteUrl.origin === new URL(DEFAULT_LAUNCH_SITE_URL).origin;
}

async function fetchText(url) {
  const response = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "user-agent": USER_AGENT },
  });
  const body = await response.text();
  return { response, body };
}

async function readLocalSitemapUrls(outDir) {
  const sitemapPath = join(outDir, "sitemap.xml");
  if (!existsSync(sitemapPath)) return [];
  return parseSitemapUrls(await readFile(sitemapPath, "utf8"));
}

async function fetchLiveSitemapUrls(siteUrl) {
  const sitemapUrl = new URL("/sitemap.xml", siteUrl.origin).toString();
  const sitemap = await fetchText(sitemapUrl);
  if (!sitemap.response.ok) {
    throw new Error(`live sitemap ${sitemapUrl} answered HTTP ${sitemap.response.status}.`);
  }
  const urls = selectSubmissionUrls(parseSitemapUrls(sitemap.body), siteUrl);
  if (urls.length === 0) {
    throw new Error(`live sitemap ${sitemapUrl} lists no page URLs on ${siteUrl.origin}.`);
  }
  return urls;
}

/**
 * Fingerprints of what the launch host currently serves: its sitemap's page
 * URLs and the content of each page's markdown companion.
 */
export async function fetchLiveSnapshot(siteUrl) {
  const urls = await fetchLiveSitemapUrls(siteUrl);

  const entries = await Promise.all(
    urls.map(async (url) => {
      const companionUrl = new URL(markdownCompanionPath(url), siteUrl.origin).toString();
      const companion = await fetchText(companionUrl);
      if (!companion.response.ok) {
        throw new Error(`live companion ${companionUrl} answered HTTP ${companion.response.status}.`);
      }
      return [url, sha256(companion.body)];
    }),
  );
  return Object.fromEntries(entries);
}

/**
 * Fingerprints of the static export just built: every sitemap URL and its
 * markdown companion in `out/`. A missing companion fails loudly rather than
 * leaving a page out of change detection.
 */
export async function snapshotExport(outDir, siteUrl) {
  const sitemapPath = join(outDir, "sitemap.xml");
  if (!existsSync(sitemapPath)) {
    throw new Error(`no static export sitemap at ${sitemapPath}; run npm run build first.`);
  }
  const urls = selectSubmissionUrls(parseSitemapUrls(await readFile(sitemapPath, "utf8")), siteUrl);
  if (urls.length === 0) {
    throw new Error(
      `the export sitemap has no URLs on ${siteUrl.origin}; IndexNow needs an indexable release build.`,
    );
  }

  const entries = await Promise.all(
    urls.map(async (url) => {
      const relativePath = markdownCompanionPath(url).replace(/^\/+/, "");
      const companionPath = join(outDir, relativePath);
      let text;
      try {
        text = await readFile(companionPath, "utf8");
      } catch {
        throw new Error(`missing markdown companion ${companionPath} for ${url}.`);
      }
      return [url, sha256(text)];
    }),
  );
  return Object.fromEntries(entries);
}

function retryDelayMs(header) {
  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) return Math.min(seconds, 30) * 1000;
  return 5000;
}

async function postPayload(payload) {
  const response = await fetch(INDEXNOW_ENDPOINT, {
    method: "POST",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: {
      "content-type": "application/json; charset=utf-8",
      "user-agent": USER_AGENT,
    },
    body: JSON.stringify(payload),
  });
  return {
    status: response.status,
    body: await response.text(),
    retryAfter: response.headers.get("retry-after"),
  };
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function printDiff(diff) {
  for (const url of diff.added) console.log(`  + ${url}`);
  for (const url of diff.changed) console.log(`  ~ ${url}`);
  for (const url of diff.removed) console.log(`  - ${url}`);
}

export async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(
      [
        "Usage: node scripts/submit-indexnow.mjs [--capture <file>] [--from <file>] [--all] [--dry-run]",
        "",
        "  --capture <file>  Snapshot the live site's page fingerprints before publishing.",
        "  --from <file>     Compare the export with a captured baseline instead of fetching live.",
        "  --all             Select every current sitemap page for the one-time launch seed.",
        "  --dry-run         Print what would be submitted without posting to IndexNow.",
      ].join("\n"),
    );
    return;
  }

  const localUrls = await readLocalSitemapUrls(defaultOutDir);
  const siteUrl = resolveSiteUrl(localUrls);
  if (!isLaunchHost(siteUrl)) {
    console.log(`IndexNow: skipped; ${siteUrl.origin} is not the launch host.`);
    return;
  }

  if (options.capture) {
    if (!options.capture.trim()) throw new Error("--capture needs a file path.");
    const fingerprints = await fetchLiveSnapshot(siteUrl);
    const snapshot = {
      siteUrl: siteUrl.origin,
      capturedAt: new Date().toISOString(),
      fingerprints,
    };
    await mkdir(dirname(options.capture), { recursive: true });
    await writeFile(options.capture, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    console.log(
      `IndexNow baseline: captured ${Object.keys(fingerprints).length} page(s) from ${siteUrl.origin}.`,
    );
    return;
  }

  let urls;
  if (options.all) {
    urls = await fetchLiveSitemapUrls(siteUrl);
    console.log(
      `IndexNow: selected all ${urls.length} current sitemap page(s) from ${siteUrl.origin}.`,
    );
  } else {
    const current = await snapshotExport(defaultOutDir, siteUrl);
    let previous;
    if (options.from) {
      if (!options.from.trim()) throw new Error("--from needs a file path.");
      const saved = JSON.parse(await readFile(options.from, "utf8"));
      previous = saved.fingerprints ?? saved;
    } else {
      previous = await fetchLiveSnapshot(siteUrl);
    }
    const diff = diffFingerprints(previous, current);
    console.log(
      `IndexNow: ${diff.added.length} added, ${diff.changed.length} changed, ${diff.removed.length} removed.`,
    );
    printDiff(diff);
    urls = diff.urls;
  }

  if (urls.length === 0) {
    console.log("IndexNow: no page content changes; nothing to submit.");
    return;
  }

  const payloads = buildIndexNowPayloads({ siteUrl, urls });
  const submitted = payloads.flatMap((payload) => payload.urlList);
  if (options.dryRun) {
    console.log(
      `IndexNow dry run: would submit ${submitted.length} URL(s) to ${INDEXNOW_ENDPOINT}:`,
    );
    for (const url of submitted) console.log(`  ${url}`);
    return;
  }

  const keyUrl = new URL(indexNowKeyPath(), siteUrl.origin).toString();
  const keyCheck = await fetchText(keyUrl);
  if (!keyCheck.response.ok) {
    throw new Error(`key file ${keyUrl} answered HTTP ${keyCheck.response.status}.`);
  }
  if (keyCheck.body.trim() !== INDEXNOW_KEY) {
    throw new Error(`key file ${keyUrl} does not contain the configured IndexNow key.`);
  }

  for (const payload of payloads) {
    let result = await postPayload(payload);
    if (result.status === 429) {
      const wait = retryDelayMs(result.retryAfter);
      console.warn(`IndexNow rate-limited (429); retrying once in ${Math.round(wait / 1000)}s.`);
      await sleep(wait);
      result = await postPayload(payload);
    }
    if (result.status !== 200 && result.status !== 202) {
      const detail = result.body ? `: ${result.body.slice(0, 300)}` : "";
      throw new Error(`IndexNow rejected the submission with HTTP ${result.status}${detail}`);
    }
    console.log(
      `IndexNow accepted ${payload.urlList.length} URL(s) (HTTP ${result.status}).`,
    );
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (error) {
    console.error(`\nIndexNow: ${error.message}\n`);
    process.exitCode = 1;
  }
}
