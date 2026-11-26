import { absoluteSiteUrl, allowIndexing, siteUrl } from "./site-config.ts";

/**
 * The one 1200x630 card every page shares. It is generated from the brand
 * photography by `npm run social-image`, so the path here is also the path the
 * generator writes.
 */
export const socialImage = {
  path: "/assets/brand/social/bmc-social-share.jpg",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "BMC logo above the headline \"Seamless project delivery for major industry and key utilities\", over a photo of a concrete pour at dusk.",
} as const;

function absoluteImageUrl() {
  if (!allowIndexing || !siteUrl) return null;
  return absoluteSiteUrl(socialImage.path);
}

/** Open Graph image descriptor, including the dimensions crawlers prefer. */
export function openGraphSocialImage() {
  const url = absoluteImageUrl();
  if (!url) return undefined;
  return [
    {
      url,
      width: socialImage.width,
      height: socialImage.height,
      type: socialImage.type,
      alt: socialImage.alt,
    },
  ];
}

/** Twitter card image, matching the Open Graph URL and alt text exactly. */
export function twitterSocialImage() {
  const url = absoluteImageUrl();
  if (!url) return undefined;
  return [{ url, alt: socialImage.alt }];
}
