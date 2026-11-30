// Asks Cloudflare to render and cache every photograph's transform ladder.
//
// Each unique /cdn-cgi/image/ URL is rendered on first request, and that render
// takes roughly a second. A cold project gallery starts a dozen at once, which
// is what leaves a visitor on a blank tile until they refresh. This script
// requests every rung once, after a deploy, so the first visitor gets a cache
// HIT instead of waiting on the edge.
//
//   node scripts/warm-images.mjs --base https://bmc-dev.sentdata.pro
//
// The base is required on purpose: warming the wrong host looks exactly like a
// successful run. `deploy.mjs` passes the hostname it just published to.
//
// Requests carry a browser's Accept header. Cloudflare negotiates the format
// from it and caches the result, so an `Accept: * / *` request would cache the
// JPEG rendition that no visitor asks for while leaving the AVIF they do ask
// for still cold.
//
// A failed image is reported and skipped: the deploy already happened, and the
// site serves the committed file if a transform cannot be made.

import { fileURLToPath } from "node:url";
// The helpers are TypeScript, which Node runs by stripping types. Without a
// `"type"` field in package.json it warns on each import that it is re-parsing
// them as ES modules; the warning is noise about how the files load, not the
// run, and would otherwise bury the summary below it.
process.removeAllListeners("warning");
process.on("warning", (warning) => {
  if (warning.code === "MODULE_TYPELESS_PACKAGE_JSON") return;
  console.warn(warning.message);
});

const { imageManifest } = await import("../src/data/image-manifest.ts");
const { imageCandidates } = await import("../src/lib/images.ts");

/** What Firefox sends for an image, which is the format visitors receive. */
const BROWSER_ACCEPT =
  "image/avif,image/webp,image/png,image/svg+xml,image/*;q=0.8,*/*;q=0.5";

/**
 * Requests in flight at once. The edge renders each transform on its own, and
 * too many at once works against the point of warming: they queue behind each
 * other and the script waits on the slowest. Six keeps the edge busy without
 * asking it to render two hundred images simultaneously.
 */
const CONCURRENCY = 6;

/** A single render is usually under two seconds; this is the give-up point. */
const TIMEOUT_MS = 30_000;

function parseArgs(argv) {
  const options = { base: process.env.BMC_IMAGE_WARM_BASE ?? "" };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--base") options.base = argv[index + 1] ?? "";
    else if (arg.startsWith("--base=")) options.base = arg.slice("--base=".length);
    else if (arg === "--help" || arg === "-h") options.help = true;
  }
  return options;
}

/**
 * Every transform URL the site can request for every photograph, deduplicated.
 * The committed source is included too: it is the widest rung, and on a cold PoP
 * the untransformed file is served directly, so the Pages copy is warmed as well.
 */
export function warmUrls(base) {
  const urls = new Set();
  for (const src of Object.keys(imageManifest)) {
    for (const candidate of imageCandidates(src, { baseUrl: base })) {
      urls.add(candidate.url);
    }
  }
  return [...urls];
}

async function request(url) {
  const started = Date.now();
  try {
    const response = await fetch(url, {
      headers: { accept: BROWSER_ACCEPT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const bytes = (await response.arrayBuffer()).byteLength;
    const type = response.headers.get("content-type") ?? "";
    const ok = response.ok && type.startsWith("image/");
    return {
      url,
      ok,
      status: response.status,
      type,
      bytes,
      cache: response.headers.get("cf-cache-status") ?? "",
      ms: Date.now() - started,
    };
  } catch (error) {
    return { url, ok: false, status: 0, type: error.name, bytes: 0, cache: "", ms: Date.now() - started };
  }
}

/** Run `task` over `items`, never more than `limit` at a time. */
async function pooled(items, limit, task) {
  const results = new Array(items.length);
  let next = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (next < items.length) {
      const index = next;
      next += 1;
      results[index] = await task(items[index]);
    }
  });
  await Promise.all(workers);
  return results;
}

async function main() {
  const options = parseArgs(process.argv.slice(2));

  if (options.help) {
    console.log("Usage: node scripts/warm-images.mjs --base <origin>");
    return;
  }

  const base = options.base.trim().replace(/\/+$/, "");
  if (!base) {
    console.error(
      "\nNo --base given. Warming needs the hostname that was just deployed, e.g.\n" +
        "  node scripts/warm-images.mjs --base https://bmc-dev.sentdata.pro\n",
    );
    process.exit(1);
  }

  const urls = warmUrls(base);
  console.log(`\nWarming ${urls.length} image URLs on ${base} (${CONCURRENCY} at a time).\n`);

  const started = Date.now();
  const results = await pooled(urls, CONCURRENCY, request);

  const failed = results.filter((result) => !result.ok);
  const cold = results.filter((result) => result.ok && result.cache === "MISS");
  const bytes = results.reduce((total, result) => total + result.bytes, 0);
  const slowest = results.reduce((worst, result) => (result.ms > worst.ms ? result : worst), results[0]);

  console.log(
    `${results.length - failed.length}/${results.length} rendered in ${Math.round((Date.now() - started) / 1000)}s ` +
      `(${Math.round(bytes / 1024)} KB, slowest ${slowest.ms}ms, ${cold.length} newly cached).`,
  );

  if (failed.length) {
    console.error(`\n${failed.length} image(s) could not be warmed:`);
    for (const result of failed.slice(0, 20)) {
      console.error(`  ${result.status || result.type}  ${result.url}`);
    }
    if (failed.length > 20) console.error(`  ... and ${failed.length - 20} more.`);
    // A deploy is already live; the site falls back to the committed file, so a
    // warm failure is reported loudly without failing the workflow.
    process.exitCode = 1;
  } else {
    console.log("\nEvery photograph is cached at the edge.\n");
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  await main();
}
