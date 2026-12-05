/**
 * Cloudflare edge transforms are how this site serves responsive images. One
 * source file is committed and deployed; the browser is handed a width ladder
 * and Cloudflare renders (and caches) the rendition it picks, negotiating AVIF
 * from the Accept header with `format=auto`.
 *
 * That only works on a hostname in a Cloudflare zone we control, which is why
 * release builds point at the image host rather than composing same-origin
 * paths: the launch page is served from `bmc.monadel.com.au`, whose DNS lives
 * in Monadelphous' Netregistry estate, so `/cdn-cgi/image/...` does not exist
 * on that origin. The preview host is in our zone, so it can use relative URLs.
 *
 * The ladder stops at 1280 and the committed source is the widest rung. That is
 * not caution, it is measurement: past roughly 1280 Cloudflare decides the AVIF
 * encode is too slow for the request and silently serves WebP instead, and its
 * WebP at 1920-2560 runs 460-816 KB — larger than the source it was made from.
 * Above 1280 the honest answer is the source file itself. See README "Images".
 *
 * `NEXT_PUBLIC_IMAGE_BASE_URL` picks the host at build time, exactly like
 * `NEXT_PUBLIC_DOWNLOADS_BASE_URL`. Empty means same origin.
 *
 * These are pure functions so the contract can be tested without a browser or a
 * network: see `src/lib/images.test.ts`.
 */

import { DEPLOY_MODES } from "../../scripts/deploy-config.mjs";
import { imageManifest } from "../data/image-manifest.ts";

/** Release builds serve transformed images from here; empty means same origin. */
export const DEFAULT_IMAGE_BASE_URL = "";

/** The host release builds point at, named once in scripts/deploy-config.mjs. */
export const RELEASE_IMAGE_BASE_URL = DEPLOY_MODES.production.siteUrl ?? "";

/**
 * The transform rungs. 480 for phones, 768 for tablets and dense phone screens,
 * 1280 for laptops and small desktops. Every one of them came back as AVIF in
 * the spike; 1440 did not.
 */
export const IMAGE_LADDER = [480, 768, 1280] as const;

/**
 * Output quality for AVIF. Cloudflare bills `format` and `quality` as part of
 * one transformation, so tuning this costs nothing at the edge.
 */
export const IMAGE_QUALITY = 75;

/** Longest edge a committed source may have. Above this, transforms get slow
 * and the repository carries detail no browser can display. */
export const MAX_SOURCE_EDGE = 1920;

/**
 * What a rendered photograph is for. This is the contract between a call site
 * and the rendition it asks the edge for, so no call site composes a URL or
 * names a width itself: `Photo` maps the role to `RENDITION_ROLE_WIDTHS`, and
 * that is the only place a role turns into pixels.
 *
 * - `thumbnail` — a card, tile or figure at its `sizes` ladder, the default.
 * - `lightbox` — the opened copy in a gallery dialog, most of the viewport.
 * - `enlarged` — a diagram opened full screen, asked for wider than the
 *   committed source so its small labels can be read (see `Photo`).
 * - `original` — the committed file, untransformed: the "Open original" link
 *   and anything served as authored.
 */
export type RenditionRole = "thumbnail" | "lightbox" | "enlarged" | "original";

/** Every role, in the order they are documented. */
export const RENDITION_ROLES: readonly RenditionRole[] = [
  "thumbnail",
  "lightbox",
  "enlarged",
  "original",
];

/**
 * The one edge width each role may ask for. `null` means the committed file is
 * served as-is: the ladder and the original need no transform. `enlarged` is
 * deliberately above `MAX_SOURCE_EDGE`, and outside `IMAGE_LADDER`, because
 * `fit=scale-down` returns the source unchanged on a host that will not
 * upscale — a hint, not a promise.
 */
export const RENDITION_ROLE_WIDTHS: Readonly<Record<RenditionRole, number | null>> = {
  thumbnail: null,
  lightbox: null,
  enlarged: 2560,
  original: null,
};

export type ImageOptions = {
  /** Overrides `NEXT_PUBLIC_IMAGE_BASE_URL`; empty for a same-origin path. */
  baseUrl?: string;
  /** False keeps the original file and drops `srcset`. Used by `next dev`,
   * where `/cdn-cgi/image/` does not exist. */
  transforms?: boolean;
};

export function resolveImageBaseUrl(rawBaseUrl?: string): string {
  const configured = rawBaseUrl?.trim();
  return (configured || DEFAULT_IMAGE_BASE_URL).replace(/\/+$/, "");
}

/**
 * The configured image host, resolved once at build time. The image helpers
 * read it through `imageOptions`; the root layout reuses it for the preconnect
 * hint instead of resolving the same environment variable a second time.
 */
export const imageBaseUrl = resolveImageBaseUrl(process.env.NEXT_PUBLIC_IMAGE_BASE_URL);

/**
 * The build-time configuration every render point shares. Next inlines
 * `NEXT_PUBLIC_*` into the static export, so these are constants at runtime.
 */
export const imageOptions: ImageOptions = {
  baseUrl: imageBaseUrl,
  transforms: process.env.NEXT_PUBLIC_IMAGE_TRANSFORMS !== "off",
};

export function imageTransformsEnabled(rawFlag?: string): boolean {
  return rawFlag !== "off";
}

/** True for SVG artwork, which is served as committed. */
export function isVectorImage(src: string): boolean {
  return imageEntry(src).vector === true;
}

export function imageEntry(src: string) {
  const entry = imageManifest[src];
  if (!entry) {
    throw new Error(`No manifest entry for ${src}. Run \`npm run images:manifest\`.`);
  }
  return entry;
}

/** The committed file, addressable on whichever host serves the images. */
export function sourceUrl(src: string, rawBaseUrl?: string): string {
  return `${resolveImageBaseUrl(rawBaseUrl)}${src}`;
}

/**
 * One transformed URL. `onerror=redirect` sends the browser to the original
 * when a transform cannot run (a quota trip, a corrupt source), so a visitor
 * never meets a broken photograph.
 */
export function imageUrl(src: string, width: number, options: ImageOptions = {}): string {
  const { baseUrl, transforms = true } = options;
  imageEntry(src);

  if (!transforms || isVectorImage(src)) return sourceUrl(src, baseUrl);

  const parameters = [
    "onerror=redirect",
    `width=${width}`,
    "fit=scale-down",
    `quality=${IMAGE_QUALITY}`,
    "format=auto",
  ].join(",");
  return `${resolveImageBaseUrl(baseUrl)}/cdn-cgi/image/${parameters}${src}`;
}

/**
 * The URL for one role's rendition. `thumbnail` and `lightbox` are the ladder,
 * so they resolve to the widest committed candidate; only `enlarged` asks the
 * edge for a width of its own, and `original` is the committed file untouched.
 * Call sites ask for a role and never name a width.
 */
export function renditionUrl(
  src: string,
  role: RenditionRole,
  options: ImageOptions = {},
): string {
  const width = RENDITION_ROLE_WIDTHS[role];
  return width === null ? sourceUrl(src, options.baseUrl) : imageUrl(src, width, options);
}

export type ImageCandidate = {
  url: string;
  /** The width the browser compares against `sizes`. */
  width: number;
};

/**
 * Every rendition the browser may choose, ascending. The committed source is
 * the last one, because the edge cannot beat it above 1280.
 */
export function imageCandidates(src: string, options: ImageOptions = {}): ImageCandidate[] {
  const { width, vector } = imageEntry(src);
  const { transforms = true } = options;

  if (!transforms || vector) {
    return [{ url: sourceUrl(src, options.baseUrl), width }];
  }

  const candidates: ImageCandidate[] = IMAGE_LADDER.filter((candidate) => candidate < width).map(
    (candidate) => ({
      url: imageUrl(src, candidate, options),
      width: candidate,
    }),
  );

  candidates.push({ url: sourceUrl(src, options.baseUrl), width });
  return candidates;
}

/** A `srcset` for the candidates, or an empty string when transforms are off. */
export function imageSrcSet(src: string, options: ImageOptions = {}): string {
  if (options.transforms === false || isVectorImage(src)) return "";
  return imageCandidates(src, options)
    .map((candidate) => `${candidate.url} ${candidate.width}w`)
    .join(", ");
}

/** The widest rendition, used as the `<img src>` fallback. */
export function widestCandidate(src: string, options: ImageOptions = {}): ImageCandidate {
  const candidates = imageCandidates(src, options);
  return candidates[candidates.length - 1];
}

/**
 * `sizes` presets, kept next to the ladder so the two are read together. Each
 * one describes how wide the image renders at a breakpoint; getting this wrong
 * costs bytes, not correctness, which is why it is a small reviewed set rather
 * than a per-call-site string.
 */
export const IMAGE_SIZES = {
  /** Full-bleed hero. The ladder stops at 1280, so above that breakpoint the
   * hint asks for the top rung instead of the viewport: the browser then picks
   * the 1280 AVIF rather than the ~1800 px source (296 KB vs 129 KB at 1350 px),
   * trading a small upscale for the larger download. */
  hero: "(min-width: 1280px) 1280px, 100vw",
  /** Half of a two-column band, full width on phones. */
  half: "(min-width: 1024px) 50vw, 100vw",
  /** One of three across a wide band. */
  third: "(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw",
  /** A card in a grid of two to four. */
  card: "(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw",
  /** A gallery tile that opens a lightbox. */
  tile: "(min-width: 1280px) 33vw, (min-width: 768px) 50vw, 100vw",
  /** The opened lightbox image, which can run most of the viewport. */
  lightbox: "(min-width: 1024px) 80vw, 100vw",
} as const;

/**
 * Hero photography starts at this width.
 *
 * Below it the hero wash covers nearly the whole photograph: on a portrait
 * phone the vertical gradient is already at 80-95% opacity two thirds of the
 * way down, so what survives of the image is a strip of dark texture nobody
 * reads. The heroes therefore skip the photograph outright, and `Photo`'s
 * `media` prop keeps it from being downloaded to justify skipping it.
 *
 * This has to agree with the `md` breakpoint the heroes hide the image at, or a
 * phone ends up hiding a photograph it has already paid for.
 */
export const HERO_PHOTO_MEDIA = "(min-width: 768px)";

export type ImageSizes = (typeof IMAGE_SIZES)[keyof typeof IMAGE_SIZES];
