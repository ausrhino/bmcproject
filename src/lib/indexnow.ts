import { markdownPath } from "./markdown.ts";

/**
 * The IndexNow key and the pure pieces of a production submission.
 *
 * The key is a public ownership token, not a secret: it is served by design at
 * `/<key>.txt` on the launch host, and the deploy script reads the same file.
 * Bing generated the key for bmc.monadel.com.au; rotating it means replacing
 * this constant and the file under `public/`, and a test fails if they drift.
 */
export const INDEXNOW_KEY = "dbd99d47460e4abb8e22629ac05f5c48";

/** The shared endpoint accepts one POST and forwards it to participating engines. */
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";

/** The protocol's documented maximum URLs in one POST. */
export const INDEXNOW_MAX_URLS_PER_REQUEST = 10_000;

const KEY_PATTERN = /^[A-Za-z0-9-]{8,128}$/;

export function isValidIndexNowKey(key: string): boolean {
  return KEY_PATTERN.test(key);
}

/** The root-relative path where the key file is hosted. */
export function indexNowKeyPath(key: string = INDEXNOW_KEY): string {
  return `/${key}.txt`;
}

/** The absolute `keyLocation` sent with a submission. */
export function indexNowKeyLocation(siteUrl: URL, key: string = INDEXNOW_KEY): string {
  return new URL(indexNowKeyPath(key), siteUrl.origin).toString();
}

/** A stable content fingerprint per canonical page URL. */
export type RouteFingerprints = Record<string, string>;

export type FingerprintDiff = {
  added: string[];
  changed: string[];
  removed: string[];
  /** Every URL whose content or existence changed, ready to submit. */
  urls: string[];
};

/**
 * The canonical page URLs listed in a sitemap, deduplicated in document order.
 * Only `<loc>` matters; the sitemap carries no other per-URL data.
 */
export function parseSitemapUrls(xml: string): string[] {
  const urls: string[] = [];
  const seen = new Set<string>();
  for (const match of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)) {
    const value = match[1].replace(/&amp;/g, "&").trim();
    if (value && !seen.has(value)) {
      seen.add(value);
      urls.push(value);
    }
  }
  return urls;
}

/**
 * The markdown companion for a page URL: `/about/` becomes `/about.md` and the
 * home page becomes `/index.md`, the same mapping the agent files use.
 */
export function markdownCompanionPath(url: string | URL): string {
  return markdownPath(new URL(url).pathname);
}

/**
 * Compare the live site's fingerprints with the new export's. A route that
 * vanished is submitted by its old URL so engines recrawl the redirect or 404;
 * a route that appeared or changed is submitted by its current URL.
 */
export function diffFingerprints(
  previous: RouteFingerprints,
  current: RouteFingerprints,
): FingerprintDiff {
  const previousUrls = new Set(Object.keys(previous));
  const currentUrls = new Set(Object.keys(current));
  const added = Object.keys(current)
    .filter((url) => !previousUrls.has(url))
    .sort();
  const changed = Object.keys(current)
    .filter((url) => previousUrls.has(url) && previous[url] !== current[url])
    .sort();
  const removed = Object.keys(previous)
    .filter((url) => !currentUrls.has(url))
    .sort();
  return { added, changed, removed, urls: [...added, ...changed, ...removed] };
}

/**
 * Keep only absolute URLs on the site's own origin, drop fragments and
 * duplicates, and preserve the canonical trailing-slash form. A submission can
 * never name another host or a preview URL.
 */
export function selectSubmissionUrls(urls: readonly string[], siteUrl: URL): string[] {
  const selected: string[] = [];
  const seen = new Set<string>();
  for (const raw of urls) {
    let parsed: URL;
    try {
      parsed = new URL(raw);
    } catch {
      continue;
    }
    if (parsed.origin !== siteUrl.origin) continue;
    parsed.hash = "";
    const value = parsed.toString();
    if (!seen.has(value)) {
      seen.add(value);
      selected.push(value);
    }
  }
  return selected;
}

export type IndexNowPayload = {
  host: string;
  key: string;
  keyLocation: string;
  urlList: string[];
};

/**
 * Build the one or more JSON bodies for a submission. Each carries the same
 * host, key and key location; only the URL list is batched to the protocol cap.
 */
export function buildIndexNowPayloads(input: {
  siteUrl: URL;
  urls: readonly string[];
  key?: string;
}): IndexNowPayload[] {
  const key = input.key ?? INDEXNOW_KEY;
  if (!isValidIndexNowKey(key)) {
    throw new Error(`IndexNow key "${key}" does not match the protocol's key format.`);
  }
  const urls = selectSubmissionUrls(input.urls, input.siteUrl);
  if (urls.length === 0) {
    throw new Error(`IndexNow: no URLs on ${input.siteUrl.origin} to submit.`);
  }
  const keyLocation = indexNowKeyLocation(input.siteUrl, key);
  const payloads: IndexNowPayload[] = [];
  for (let index = 0; index < urls.length; index += INDEXNOW_MAX_URLS_PER_REQUEST) {
    payloads.push({
      host: input.siteUrl.host,
      key,
      keyLocation,
      urlList: urls.slice(index, index + INDEXNOW_MAX_URLS_PER_REQUEST),
    });
  }
  return payloads;
}
