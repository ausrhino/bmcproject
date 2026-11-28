/**
 * Brand marks that appear in more than one place. They are served as committed
 * files (`transform={false}` at the call site): a logo renders 32-64px tall, so
 * an edge transform would add a quota entry for no visible gain, and the vector
 * marks have nothing to resize at all.
 *
 * The alt text names the organisation the mark stands for; a page that needs a
 * different description passes `alt` to override it.
 */

import { imageAsset } from "./image-assets.ts";

export const brandLogos = {
  bmcPrimary: imageAsset(
    "/assets/brand/logos/bmc-group-logo-primary.png",
    "BMC, a Monadelphous business",
  ),
  bmcWhite: imageAsset(
    "/assets/brand/logos/bmc-group-logo-white.png",
    "BMC, a Monadelphous business",
  ),
  monadelphous: imageAsset(
    "/assets/brand/partner-logos/monadelphous-logo-horizontal-white.png",
    "Monadelphous",
  ),
  bsiMark: imageAsset("/assets/brand/partner-logos/bsi-mark-of-trust-white.png", "BSI mark of trust"),
} as const;
