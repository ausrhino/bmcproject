#!/usr/bin/env node
/**
 * Audit a deployed host for crawling and scraping. Read-only and safe to run
 * after any deploy.
 *
 *   node scripts/audit-crawl.mjs [base-url]
 *   npm run audit:crawl -- https://bmc.monadel.com.au
 *
 * The default target is the launch origin from `scripts/deploy-config.mjs`.
 * It checks what crawlers and agents actually receive: robots.txt, sitemap,
 * llms.txt and llms-full.txt, every page in the sitemap and its markdown
 * companion, canonical and robots signals, JSON-LD, internal links, and the
 * main search and AI user agents. Exits non-zero if any required check fails.
 */
import { INDEXNOW_KEY, indexNowKeyPath } from "../src/lib/indexnow.ts";
import { resolveLaunchSiteUrl } from "./deploy-config.mjs";

const base = (process.argv[2] ?? resolveLaunchSiteUrl()).replace(/\/+$/, "");
const origin = new URL(base).origin;
const host = new URL(base).host;
const UA = "bmc-crawl-audit/1.0 (+https://bmc.monadel.com.au)";
const TIMEOUT_MS = 20_000;

const BOT_AGENTS = [
  ["Googlebot", "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)"],
  ["bingbot", "Mozilla/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)"],
  ["ClaudeBot", "Mozilla/5.0 (compatible; ClaudeBot/1.0; +https://www.anthropic.com)"],
  ["GPTBot", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)"],
  ["PerplexityBot", "Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)"],
];

const results = [];
let checks = 0;

function pass(scope, message) {
  checks += 1;
  results.push({ ok: true, scope, message });
}

function fail(scope, message, detail = "") {
  checks += 1;
  results.push({ ok: false, scope, message, detail });
}

function warn(scope, message, detail = "") {
  results.push({ ok: true, warn: true, scope, message, detail });
}

async function fetchText(path, init = {}) {
  const url = new URL(path, `${base}/`).toString();
  const res = await fetch(url, {
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
    headers: { "user-agent": UA, ...(init.headers ?? {}) },
    ...init,
  });
  const body = await res.text();
  return { res, body, url };
}

function header(res, name) {
  return res.headers.get(name) ?? "";
}

function markdownPath(route) {
  const path = route.replace(/\/+$/, "");
  return path === "" ? "/index.md" : `${path}.md`;
}

function normaliseUrl(raw, from = `${base}/`) {
  try {
    const url = new URL(raw, from);
    url.hash = "";
    return url.toString();
  } catch {
    return null;
  }
}

function isSameOrigin(url) {
  try {
    return new URL(url).origin === origin;
  } catch {
    return false;
  }
}

async function checkRobots() {
  const { res, body } = await fetchText("/robots.txt");
  if (res.status !== 200) return fail("robots.txt", `expected 200, got ${res.status}`);
  pass("robots.txt", "HTTP 200");

  if (/^User-Agent:\s*\*\s*$/im.test(body) && /^Allow:\s*\/\s*$/im.test(body)) {
    pass("robots.txt", "allows every crawler (User-Agent: * / Allow: /)");
  } else {
    fail("robots.txt", "does not allow all crawlers");
  }

  const groups = body.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const namedAllows = groups.filter(
    (block) => !/^Host:|^Sitemap:/im.test(block) && /Allow:\s*\/\s*$/im.test(block),
  ).length;
  if (namedAllows >= 10) {
    pass("robots.txt", `${namedAllows} named crawler groups allow the site`);
  } else {
    fail("robots.txt", `expected named AI crawler allow groups, found ${namedAllows}`);
  }

  if (new RegExp(`^Host:\\s*${host.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*$`, "im").test(body)) {
    pass("robots.txt", `Host names ${host}`);
  } else {
    fail("robots.txt", `Host does not name ${host}`);
  }

  const sitemap = `${origin}/sitemap.xml`;
  if (body.includes(`Sitemap: ${sitemap}`)) {
    pass("robots.txt", `advertises ${sitemap}`);
  } else {
    fail("robots.txt", `does not advertise ${sitemap}`);
  }
}

async function checkIndexNow() {
  const path = indexNowKeyPath();
  const { res, body } = await fetchText(path);
  if (res.status !== 200) {
    fail("indexnow", `key file ${path} expected 200, got ${res.status}`);
    return;
  }
  pass("indexnow", `${path} HTTP 200`);
  const type = header(res, "content-type");
  if (!type.includes("text/plain")) {
    fail("indexnow", `key file expected text/plain, got ${type}`);
  } else {
    pass("indexnow", "key file is text/plain");
  }
  if (body.trim() === INDEXNOW_KEY) {
    pass("indexnow", "key file contains the configured IndexNow key");
  } else {
    fail("indexnow", "key file does not contain the configured IndexNow key");
  }
}

async function readSitemap() {
  const { res, body } = await fetchText("/sitemap.xml");
  if (res.status !== 200) {
    fail("sitemap.xml", `expected 200, got ${res.status}`);
    return [];
  }
  pass("sitemap.xml", "HTTP 200");

  const locs = [...body.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());
  if (locs.length === 0) {
    fail("sitemap.xml", "has no <loc> entries");
    return [];
  }
  pass("sitemap.xml", `${locs.length} routes listed`);

  const foreign = locs.filter((loc) => !loc.startsWith(`${base}/`) && loc !== base);
  if (foreign.length === 0) {
    pass("sitemap.xml", `every route is on ${base}`);
  } else {
    fail("sitemap.xml", "lists routes off the audited host", foreign.join(", "));
  }

  return locs.map((loc) => normaliseUrl(loc)).filter(Boolean);
}

async function checkLlms() {
  const { res, body } = await fetchText("/llms.txt");
  if (res.status !== 200) {
    fail("llms.txt", `expected 200, got ${res.status}`);
  } else {
    pass("llms.txt", "HTTP 200");
    if (!header(res, "content-type").includes("text/plain")) {
      fail("llms.txt", `expected text/plain, got ${header(res, "content-type")}`);
    }
    if (/^# \S/.test(body) && body.includes(`Base URL: ${base}/`)) {
      pass("llms.txt", "opens on a title and names the base URL");
    } else {
      fail("llms.txt", "missing title or Base URL");
    }
    if (body.includes(`${base}/llms-full.txt`)) {
      pass("llms.txt", "links the one-file full text");
    } else {
      warn("llms.txt", "does not link /llms-full.txt yet (ships with the next release)");
    }
  }

  const full = await fetchText("/llms-full.txt");
  if (full.res.status === 200) {
    pass("llms-full.txt", "HTTP 200");
    if (!header(full.res, "content-type").includes("text/plain")) {
      fail("llms-full.txt", `expected text/plain, got ${header(full.res, "content-type")}`);
    }
    if (/^# \S/.test(full.body) && full.body.length > 1000) {
      pass("llms-full.txt", `${full.body.length} bytes of markdown`);
    } else {
      fail("llms-full.txt", "unexpectedly short or not markdown");
    }
  } else {
    warn("llms-full.txt", `not deployed yet (HTTP ${full.res.status}); optional file`);
  }

  return body;
}

async function auditPage(url, internalLinks) {
  const path = new URL(url).pathname;
  const { res, body } = await fetchText(path);
  const scope = path;

  if (res.status !== 200) {
    fail(scope, `page expected 200, got ${res.status}`);
    return;
  }
  if (!header(res, "content-type").includes("text/html")) {
    fail(scope, `page is not text/html: ${header(res, "content-type")}`);
  }
  if (/<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(body)) {
    fail(scope, "page carries a meta robots noindex");
  }
  if (/noindex/i.test(header(res, "x-robots-tag"))) {
    fail(scope, "page carries X-Robots-Tag: noindex");
  }

  const canonical = /<link[^>]+rel=["']canonical["'][^>]*>/i.exec(body)?.[0] ?? "";
  const canonicalHref = /href=["']([^"']+)["']/i.exec(canonical)?.[1] ?? "";
  if (normaliseUrl(canonicalHref, url) === normaliseUrl(url)) {
    pass(scope, "canonical points at itself");
  } else {
    fail(scope, `canonical is "${canonicalHref}", expected ${url}`);
  }

  if (/<h1[\s>]/i.test(body)) {
    pass(scope, "has an <h1>");
  } else {
    fail(scope, "has no <h1>");
  }

  const images = [...body.matchAll(/<img\b[^>]*>/gi)].map((match) => match[0]);
  const emptyAlt = images.filter((tag) => !/\balt="[^"]+"/i.test(tag));
  if (emptyAlt.length === 0) {
    pass(scope, `${images.length} image(s) carry descriptive alt text`);
  } else {
    fail(scope, `${emptyAlt.length} image(s) missing or have empty alt text`);
  }

  const ldBlocks = [...body.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldBlocks.length === 0) {
    fail(scope, "has no JSON-LD block");
  } else {
    let bad = 0;
    for (const block of ldBlocks) {
      try {
        JSON.parse(block[1]);
      } catch {
        bad += 1;
      }
    }
    if (bad === 0) {
      pass(scope, `${ldBlocks.length} JSON-LD block(s) parse`);
    } else {
      fail(scope, `${bad} JSON-LD block(s) do not parse`);
    }
  }

  const mdUrl = `${origin}${markdownPath(path)}`;
  const alternate = [...body.matchAll(/<link[^>]+rel=["']alternate["'][^>]*>/gi)]
    .map((match) => match[0])
    .find((tag) => /type=["']text\/markdown["']/i.test(tag));
  const alternateHref = /href=["']([^"']+)["']/i.exec(alternate ?? "")?.[1] ?? "";
  if (normaliseUrl(alternateHref, url) === mdUrl) {
    pass(scope, "advertises its markdown companion");
  } else {
    fail(scope, `does not advertise ${mdUrl}`);
  }

  const md = await fetchText(new URL(mdUrl).pathname);
  if (md.res.status !== 200) {
    fail(mdUrl, `markdown expected 200, got ${md.res.status}`);
  } else {
    if (!header(md.res, "content-type").includes("text/markdown")) {
      fail(mdUrl, `expected text/markdown, got ${header(md.res, "content-type")}`);
    }
    if (/noindex/i.test(header(md.res, "x-robots-tag"))) {
      fail(mdUrl, "markdown carries X-Robots-Tag: noindex");
    }
    if (/^# \S/.test(md.body)) {
      pass(mdUrl, "HTTP 200 text/markdown, opens on an H1");
    } else {
      fail(mdUrl, "markdown does not open on an H1");
    }
  }

  for (const match of body.matchAll(/(?:href|src)=["']([^"']+)["']/gi)) {
    const resolved = normaliseUrl(match[1], url);
    if (resolved && isSameOrigin(resolved) && !/\.(avif|css|gif|ico|jpe?g|js|png|svg|webp|woff2?)$/i.test(new URL(resolved).pathname)) {
      internalLinks.add(resolved);
    }
  }
}

async function checkLinks(links) {
  const queue = [...links];
  const failures = [];
  const workers = Array.from({ length: 6 }, async () => {
    while (queue.length) {
      const url = queue.shift();
      try {
        const res = await fetch(url, {
          redirect: "follow",
          signal: AbortSignal.timeout(TIMEOUT_MS),
          headers: { "user-agent": UA },
        });
        await res.body?.cancel();
        if (res.status >= 400) failures.push(`${res.status} ${url}`);
      } catch (error) {
        failures.push(`${error.message} ${url}`);
      }
    }
  });
  await Promise.all(workers);

  if (failures.length === 0) {
    pass("links", `${links.size} unique internal links resolve`);
  } else {
    fail("links", `${failures.length} internal link(s) failed`, failures.join("\n"));
  }
}

async function checkBots() {
  for (const [name, agent] of BOT_AGENTS) {
    try {
      const res = await fetch(`${base}/`, {
        redirect: "follow",
        signal: AbortSignal.timeout(TIMEOUT_MS),
        headers: { "user-agent": agent },
      });
      const mitigated = header(res, "cf-mitigated");
      await res.body?.cancel();
      if (res.status === 200 && !mitigated && !res.url.includes("cloudflareaccess.com")) {
        pass(name, "200 on the home page, no challenge or Access redirect");
      } else {
        fail(name, `got ${res.status}${mitigated ? ` (${mitigated})` : ""} at ${res.url}`);
      }
    } catch (error) {
      fail(name, `request failed: ${error.message}`);
    }
  }
}

console.log(`Crawl audit: ${base}\n`);
await checkRobots();
await checkIndexNow();
const routes = await readSitemap();
const llms = await checkLlms();

const internalLinks = new Set();
for (const route of routes) {
  await auditPage(route, internalLinks);
}

for (const match of llms.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)) {
  const resolved = normaliseUrl(match[1]);
  if (resolved && isSameOrigin(resolved)) internalLinks.add(resolved);
}

await checkLinks(internalLinks);
await checkBots();

for (const result of results) {
  const label = result.warn ? "WARN" : result.ok ? "PASS" : "FAIL";
  console.log(`${label}  ${result.scope}: ${result.message}`);
  if (result.detail) {
    for (const line of result.detail.split("\n")) console.log(`         ${line}`);
  }
}

const failed = results.filter((result) => !result.ok).length;
const warned = results.filter((result) => result.warn).length;
const passed = results.filter((result) => result.ok && !result.warn).length;
console.log(`\n${passed} passed, ${failed} failed, ${warned} warning(s) across ${checks} checks.`);

if (failed > 0) process.exit(1);
