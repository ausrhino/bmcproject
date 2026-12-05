/**
 * Brand marks that appear in more than one place. They are served as committed
 * files (`transform={false}` at the call site): a logo renders 32-64px tall, so
 * an edge transform would add a quota entry for no visible gain, and the vector
 * marks have nothing to resize at all.
 *
 * The alt text names the organisation the mark stands for; a page that needs a
 * different description passes `alt` to override it.
 */

import { brandLine, parentName } from "./company.ts";
import { imageAsset } from "./image-assets.ts";

/**
 * The mark on its own, without the wordmark. It is decorative wherever it is
 * used, so it carries no alt text: on a capability card it sits inside the
 * card's link, and a description here would be appended to that link's name.
 */
export const brandMark = imageAsset(
  "/assets/brand/logos/bmc-group-logo-cropped.webp",
);

export const brandLogos = {
  bmcPrimary: imageAsset(
    "/assets/brand/logos/bmc-group-logo-primary.png",
    brandLine,
  ),
  bmcWhite: imageAsset(
    "/assets/brand/logos/bmc-group-logo-white.png",
    brandLine,
  ),
  monadelphous: imageAsset(
    "/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png",
    parentName,
  ),
  bsiMark: imageAsset("/assets/brand/partner-logos/bsi-mark-of-trust-white.png", "BSI mark of trust"),
} as const;
