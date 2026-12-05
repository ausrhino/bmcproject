import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { imageManifest } from "../data/image-manifest.ts";
import { imageCandidates, IMAGE_LADDER, isVectorImage } from "./images.ts";
import { readSource } from "./source-scan.ts";
import { IMAGE_HOST, DEPLOY_MODES } from "../../scripts/deploy-config.mjs";
import { warmUrls } from "../../scripts/warm-images.mjs";

const projectRoot = fileURLToPath(new URL("../..", import.meta.url));
const read = (path: string) => readSource(projectRoot, path) ?? "";
const BASE = "https://bmc-dev.sentdata.pro";

test("the warm list covers every rung of every photograph", () => {
  const urls = new Set(warmUrls(BASE));

  for (const src of Object.keys(imageManifest)) {
    for (const candidate of imageCandidates(src, { baseUrl: BASE })) {
      assert.ok(
        urls.has(candidate.url),
        `${src} at ${candidate.width}px is never warmed, so the first visitor renders it cold`,
      );
    }
  }
});

test("the warm list is absolute and on the host it was given", () => {
  for (const url of warmUrls(BASE)) {
    assert.ok(url.startsWith(`${BASE}/`), `${url} does not sit on ${BASE}`);
  }
});

test("every transform rung is warmed, not just the widest", () => {
  // The ladder is what a browser picks from by viewport width, so a warm that
  // skipped the middle rungs would leave most visitors on a cold render.
  const urls = warmUrls(BASE).filter((url) => url.includes("/cdn-cgi/image/"));
  for (const rung of IMAGE_LADDER) {
    assert.ok(
      urls.some((url) => url.includes(`width=${rung},`)),
      `no transform URL is warmed at ${rung}px`,
    );
  }
});

test("the committed source is warmed as well as its transforms", () => {
  const urls = new Set(warmUrls(BASE));
  const sources = Object.keys(imageManifest).filter((src) => !isVectorImage(src));
  assert.ok(sources.length > 50, "expected the manifest to describe the photograph library");
  for (const src of sources) {
    assert.ok(urls.has(`${BASE}${src}`), `${src} is never warmed as a committed file`);
  }
});

test("the warm list is deduplicated", () => {
  const urls = warmUrls(BASE);
  assert.equal(new Set(urls).size, urls.length);
});

test("the warm request asks for a format a visitor would receive", () => {
  // Cloudflare negotiates from Accept and caches the result, so an `Accept: * / *`
  // warm stores the JPEG nobody asked for and leaves the AVIF cold.
  const source = read("scripts/warm-images.mjs");
  assert.match(source, /const BROWSER_ACCEPT\s*=\s*"image\/avif/, "the warm must advertise AVIF");
  assert.match(source, /accept:\s*BROWSER_ACCEPT/, "the warm must send that Accept header");
  assert.doesNotMatch(source, /accept:\s*"\*\/\*"/, "a wildcard Accept warms the JPEG rendition");
});

test("warm runs after the deployment is live", () => {
  // Warming before the publish asks a host that is still serving the previous
  // export, which caches renditions for images that may no longer exist.
  const source = read("scripts/deploy.mjs");
  const deploy = source.indexOf('"wrangler pages deploy"');
  const warm = source.indexOf("scripts\", \"warm-images.mjs\"");
  assert.ok(deploy > 0 && warm > 0, "both steps are present in deploy.mjs");
  assert.ok(warm > deploy, "the warm step must run after the wrangler publish");
});

test("a warm failure does not fail a deployment that already shipped", () => {
  const source = read("scripts/deploy.mjs");
  const warmBlock = source.slice(source.indexOf("if (config.warmBase)"));
  assert.doesNotMatch(
    warmBlock,
    /runBin\(/,
    "runBin throws on a non-zero exit, which would fail a deploy that is already live",
  );
  assert.match(warmBlock, /warm\.status !== 0/, "a failed warm is reported instead of thrown");
});

test("each deploy mode warms the host it published to", () => {
  // A mode's warm host is declared once, in the config, and deploy.mjs reads it
  // rather than restating a table of its own.
  const expected = {
    production: IMAGE_HOST,
    main: IMAGE_HOST,
    // The preview hosts are in the image zone, so they warm themselves.
    dev: "https://bmc-dev.sentdata.pro",
    uat: "https://bmc-uat.sentdata.pro",
    // A preview's host is printed by wrangler, not returned, so there is none.
    preview: "",
  };

  for (const [mode, warmBase] of Object.entries(expected)) {
    assert.ok(mode in DEPLOY_MODES, `${mode} is declared in DEPLOY_MODES`);
    assert.equal(DEPLOY_MODES[mode].warmBase, warmBase, `${mode} warms ${warmBase || "nothing"}`);
  }
});
