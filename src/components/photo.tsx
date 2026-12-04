import type { CSSProperties } from "react";
import type { ImageAsset } from "@/data/image-assets";
import {
  IMAGE_SIZES,
  imageOptions,
  imageSrcSet,
  imageUrl,
  widestCandidate,
  type ImageSizes,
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
 * The width an enlarged diagram is asked for. Above the committed source, on
 * purpose: see `Photo`'s `enlarged` note.
 */
const ENLARGED_WIDTH = 2560;

/**
 * The only place the site renders a photograph.
 *
 * It emits a width ladder (`srcset` + `sizes`) for Cloudflare to pick from, and
 * the intrinsic dimensions the browser needs to reserve the aspect ratio before
 * the bytes land. `priority` is for the one image that is likely to be the LCP
 * element: it loads eagerly at high fetch priority, and everything else waits.
 *
 * Logos pass `transform={false}`: they are small, often vector, and a transform
 * would only add a quota entry for no visible gain.
 *
 * `media` is for the hero photographs the phone does not show at all. Hiding one
 * with a display class would still download it — an eager image is fetched
 * whether or not it paints — so the ladder moves to a `<source>` the browser
 * only selects when the query matches, and the `src` falls back to
 * `NO_PHOTO`. React builds the LCP preload off the `<img>`, so the gated form
 * carries its own media-scoped preload hint instead.
 *
 * A transformed rendition that never lands leaves a browser's broken-image
 * placeholder, because a browser does not retry an image. Every `<img>` here
 * carries its committed file as `data-fallback-src`, and the single
 * `PhotoFailureRecovery` mounted in the layout swaps it in on a failure.
 *
 * `src/lib/images.test.ts` fails the suite if a raw `<img>` appears anywhere
 * else in `src/`, so a new image cannot quietly skip this contract.
 */
export function Photo({
  asset,
  sizes = IMAGE_SIZES.card,
  priority = false,
  eager = false,
  prefetch = false,
  transform = true,
  media,
  enlarged = false,
  alt,
  className,
  style,
}: {
  asset: ImageAsset;
  /** How wide the image renders; drives which rendition the browser downloads. */
  sizes?: ImageSizes | string;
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
  /**
   * For a diagram opened full screen, where the committed file is too small to
   * read. The edge is asked for a rendition wider than the source, which the
   * ladder deliberately never does for photography: `fit=scale-down` means a
   * host that will not upscale returns the source unchanged, so this is a hint
   * rather than a promise. The committed file stays the fallback.
   */
  enlarged?: boolean;
  /** Overrides the manifest's alt text; an empty string marks the image decorative. */
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const options = { ...imageOptions, transforms: transform && imageOptions.transforms };
  const srcSet = imageSrcSet(asset.src, options);
  const widest = widestCandidate(asset.src, options);

  /**
   * The renditions on offer. Transforms are off under `next dev`, where there is
   * no `/cdn-cgi/image/` to ask, so the ladder is the committed file alone —
   * which still has to reach a gated `<source>`, or the desktop hero vanishes in
   * the one place it is meant to be visible.
   */
  const ladder = srcSet || widest.url;

  /**
   * The enlarged rendition, before any `<img>` is built. A single edge width is
   * asked for by name, so the ladder is bypassed rather than widened: the
   * browser must not choose a smaller rung for a diagram the visitor opened to
   * read. Off under `next dev` or with transforms disabled, where the committed
   * file is all there is.
   */
  const enlargedSrc =
    enlarged && srcSet ? imageUrl(asset.src, ENLARGED_WIDTH, options) : undefined;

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

  const image = (
    <img
      src={media ? NO_PHOTO : enlargedSrc ?? widest.url}
      srcSet={media || enlargedSrc ? undefined : srcSet || undefined}
      sizes={!srcSet || media ? undefined : sizes}
      width={asset.width}
      height={asset.height}
      alt={alt ?? asset.alt ?? ""}
      loading={priority || eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      /**
       * The committed file, for `PhotoFailureRecovery` to fall back to if the
       * transformed rendition never lands. Never set for a media-gated
       * photograph: its `src` is `NO_PHOTO` because the query does not match, so
       * falling back would draw a hero the phone is deliberately not showing.
       * A source narrower than the first rung has no ladder, so needs no
       * fallback either.
       */
      data-fallback-src={srcSet && !media ? widest.url : undefined}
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
