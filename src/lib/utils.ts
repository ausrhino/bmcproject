import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * The band textures, told to `tailwind-merge` as background *images*.
 *
 * `.bg-blueprint` and `.bg-dotgrid` (see `app/globals.css`) paint a texture;
 * their tile is a background colour underneath. `tailwind-merge` reads them by
 * class shape as background *colours*, so `merge("bg-background bg-blueprint")`
 * kept only the last class and the teal fill silently vanished from every
 * `tone="dark"` band - a tinted band rendered as its grid on the page surface,
 * with its near-white copy barely visible. Registering them as the image group
 * keeps a fill and its texture side by side, in either order.
 */
const TEXTURES = ["bg-blueprint", "bg-dotgrid"];

const merge = extendTailwindMerge({
  extend: {
    classGroups: {
      "bg-image": TEXTURES,
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs));
}
