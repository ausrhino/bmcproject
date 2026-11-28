/**
 * Every photograph and logo the site renders carries its intrinsic size, which
 * is what stops the page moving while images arrive. The size is not repeated
 * at the call site: it comes from the generated manifest, so a source can only
 * be described one way and `npm test` catches the copy that drifted.
 *
 * Build the asset with `imageAsset(path)`; the alt text, where the image carries
 * meaning, is the second argument.
 */

import { imageManifest } from "./image-manifest.ts";

export type ImageAsset = {
  src: string;
  width: number;
  height: number;
  alt?: string;
};

export function imageAsset(src: string, alt?: string): ImageAsset {
  const entry = imageManifest[src];
  if (!entry) {
    throw new Error(
      `No manifest entry for ${src}. Run \`npm run images:manifest\` after adding the file.`,
    );
  }
  return { src, width: entry.width, height: entry.height, alt };
}
