"use client";

import { useEffect, useRef, type CSSProperties, type SyntheticEvent } from "react";
import {
  IMAGE_SIZES,
  fallbackUrl,
  imageOptions,
  imageSrcSet,
  renditionUrl,
  shouldRetry,
  widestCandidate,
  type ImageAsset,
  type ImageSizes,
  type RenditionRole,
} from "@/lib/images";

/**
 * What a media-gated photograph paints where its media query does not match.
 *
 * An `<img>` has to carry a `src`, and inside a `<picture>` that `src` is the
 * fallback the browser uses once it has rejected every `<source>`. Pointing it
 * at a transparent SVG is what keeps a phone from downloading a hero photograph
 * it was never going to show: no request leaves the browser, and nothing draws
 * where the photograph would have been.
 */
const NO_PHOTO = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

/**
 * The only place the site renders a photograph.
 *
 * It emits a width ladder (`srcset` + `sizes`) for Cloudflare to pick from, and
 * the intrinsic dimensions the browser needs to reserve the aspect ratio before
 * the bytes land. `priority` is for the one image that is likely to be the LCP
 * element: it loads eagerly at high fetch priority, and everything else waits.
 *
 * `role` says what the photograph is for (`thumbnail` by default); it is the
 * role vocabulary in `src/lib/images.ts` that turns into a rendition, so no call
 * site composes a URL or a width. `lightbox` and `enlarged` are the opened
 * copies; see `RenditionRole`.
 *
 * Small brand marks pass `transform={false}`: they are often vector, and a
 * transform would only add a quota entry for no visible gain. Customer logos
 * in the marquee are raster artwork shown at 36px, so they do use the ladder
 * with the small `logo` size preset; vectors still resolve to the committed
 * file because the image helpers skip them.
 *
 * `media` is for the hero photographs the phone does not show at all. Hiding one
 * with a display class would still download it — an eager image is fetched
 * whether or not it paints — so the ladder moves to a `<source>` the browser
 * only selects when the query matches, and the `src` falls back to
 * `NO_PHOTO`. React builds the LCP preload off the `<img>`, so the gated form
 * carries its own media-scoped preload hint instead.
 *
 * A transformed rendition that never lands leaves a browser's broken-image
 * placeholder, because a browser does not retry an image. `Photo` handles its
 * own retry: it holds a ref to the `<img>`, and the first `error` swaps in the
 * committed file with the ladder dropped, once. That happens on the element
 * itself, so a `Photo` needs no sibling listener or document sweep — the same
 * component owns the image and its recovery.
 *
 * `src/lib/images.test.ts` fails the suite if a raw `<img>` appears anywhere
 * else in `src/`, so a new image cannot quietly skip this contract.
 */
export function Photo({
  asset,
  sizes = IMAGE_SIZES.card,
  role = "thumbnail",
  priority = false,
  eager = false,
  prefetch = false,
  transform = true,
  media,
  alt,
  ariaHidden = false,
  className,
  style,
}: {
  asset: ImageAsset;
  /** How wide the image renders; drives which rendition the browser downloads. */
  sizes?: ImageSizes | string;
  /** What the photograph is for; see `RenditionRole`. */
  role?: RenditionRole;
  /** True only for the image above the fold that the page is waiting on: eager,
   * high fetch priority, and preloaded by React. */
  priority?: boolean;
  /** Load now at normal priority. For an above-the-fold mark that is not the
   * image the page is waiting on, so it must not be preloaded. */
  eager?: boolean;
  /**
   * Warm this photograph's rendition without rendering it: the lightbox uses it
   * for the images either side of the one on show, so an arrow press finds the
   * bytes in the cache instead of waiting on a cold edge transform. The hint is
   * a head-only `<link>` but no `<img>` is emitted, so nothing paints, nothing
   * shifts, and the accessibility tree is untouched.
   */
  prefetch?: boolean;
  /** False for logos and other assets that should be served as committed. */
  transform?: boolean;
  /** Show the photograph only where this query matches; see the component note. */
  media?: string;
  /** Overrides the manifest's alt text; an empty string marks the image decorative. */
  alt?: string;
  /**
   * Keep a decorative image out of the accessibility tree while still giving
   * it descriptive alt text for search engines and failed-load fallback. A
   * screen reader skips it; a crawler and browser still read the alt.
   */
  ariaHidden?: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  const options = { ...imageOptions, transforms: transform && imageOptions.transforms };
  const srcSet = imageSrcSet(asset, options);
  const widest = widestCandidate(asset, options);

  const imageRef = useRef<HTMLImageElement>(null);

  /**
   * Images already retried, so a second failure is left alone. A loop would
   * hammer the edge for a photograph that will never arrive. It starts at
   * `srcSet === ""`, because a photograph with no ladder has nothing to fall
   * back from.
   */
  const retried = useRef(srcSet === "");

  /**
   * Catch a failure that fired during the SSR HTML, before this component
   * hydrated and could hear its `error`: an image does not queue the event for a
   * listener attached later, so it is recognised afterwards by `complete` being
   * true with no intrinsic width. That counts as the first failure.
   */
  useEffect(() => {
    const image = imageRef.current;
    if (image && !retried.current && image.complete && image.naturalWidth === 0) {
      retry(image);
    }
  }, []);

  /**
   * Swap in the committed file, with the ladder dropped so the browser cannot
   * re-pick the rendition that just failed. `onerror=redirect` sends most edge
   * failures to the source already; this covers the cold PoPs it does not.
   *
   * Whether this photograph retries at all is `shouldRetry` in
   * `src/lib/images.ts`, and which URL it falls back to is `fallbackUrl` there:
   * the component only moves the element, so the rules can be tested by calling
   * them rather than by reading this file.
   */
  function retry(image: HTMLImageElement) {
    if (!shouldRetry({ retried: retried.current, media, srcSet })) return;
    retried.current = true;
    image.removeAttribute("srcset");
    image.removeAttribute("sizes");
    image.src = fallbackUrl(asset, options).url;
  }

  /**
   * The renditions on offer. Transforms are off under `next dev`, where there is
   * no `/cdn-cgi/image/` to ask, so the ladder is the committed file alone —
   * which still has to reach a gated `<source>`, or the desktop hero vanishes in
   * the one place it is meant to be visible.
   */
  const ladder = srcSet || widest.url;

  /**
   * The enlarged rendition, before any `<img>` is built. A role asks for a
   * single edge width by name, so the ladder is bypassed rather than widened:
   * the browser must not choose a smaller rung for a diagram the visitor opened
   * to read. Off under `next dev` or with transforms disabled, where the
   * committed file is all there is.
   */
  const enlargedSrc =
    role === "enlarged" && srcSet ? renditionUrl(asset, role, options) : undefined;

  /**
   * The prefetch hint warms the same rendition the `<img>` would paint, so the
   * response is reused rather than fetched twice. It carries the ladder and
   * `sizes` exactly as the visible image does, which lets the browser resolve
   * the rung itself; `href` is the fallback for a browser that ignores the
   * `imagesrcset` attribute on a prefetch.
   */
  if (prefetch) {
    return (
      <link
        rel="prefetch"
        as="image"
        href={widest.url}
        imageSrcSet={srcSet || undefined}
        imageSizes={srcSet ? sizes : undefined}
        fetchPriority="low"
      />
    );
  }

  const onError = (event: SyntheticEvent<HTMLImageElement>) => retry(event.currentTarget);

  const image = (
    <img
      ref={imageRef}
      src={media ? NO_PHOTO : enlargedSrc ?? widest.url}
      srcSet={media || enlargedSrc ? undefined : srcSet || undefined}
      sizes={!srcSet || media ? undefined : sizes}
      width={asset.width}
      height={asset.height}
      alt={alt ?? asset.alt ?? ""}
      aria-hidden={ariaHidden || undefined}
      loading={priority || eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      onError={onError}
      className={className}
      style={style}
    />
  );

  if (!media) return image;

  return (
    <>
      {priority && srcSet ? (
        <link
          rel="preload"
          as="image"
          href={widest.url}
          imageSrcSet={ladder}
          imageSizes={sizes}
          media={media}
          fetchPriority="high"
        />
      ) : null}
      <picture>
        <source srcSet={ladder} sizes={srcSet ? sizes : undefined} media={media} />
        {image}
      </picture>
    </>
  );
}
