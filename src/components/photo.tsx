import type { CSSProperties } from "react";
import type { ImageAsset } from "@/data/image-assets";
import {
  IMAGE_SIZES,
  imageOptions,
  imageSrcSet,
  widestCandidate,
  type ImageSizes,
} from "@/lib/images";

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
 * `src/lib/images.test.ts` fails the suite if a raw `<img>` appears anywhere
 * else in `src/`, so a new image cannot quietly skip this contract.
 */
export function Photo({
  asset,
  sizes = IMAGE_SIZES.card,
  priority = false,
  eager = false,
  transform = true,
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
  /** False for logos and other assets that should be served as committed. */
  transform?: boolean;
  /** Overrides the manifest's alt text; an empty string marks the image decorative. */
  alt?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const options = { ...imageOptions, transforms: transform && imageOptions.transforms };
  const srcSet = imageSrcSet(asset.src, options);
  const widest = widestCandidate(asset.src, options);

  return (
    <img
      src={widest.url}
      srcSet={srcSet || undefined}
      sizes={srcSet ? sizes : undefined}
      width={asset.width}
      height={asset.height}
      alt={alt ?? asset.alt ?? ""}
      loading={priority || eager ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  );
}
