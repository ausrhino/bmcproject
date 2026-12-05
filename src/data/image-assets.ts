/**
 * Kept as the import path the `src/data/*` content modules already use, so the
 * ~100 `imageAsset()` call sites did not move when the definition did.
 *
 * The asset, its manifest lookup and the image ladder now live together in
 * `src/lib/images.ts`, so there is one manifest lookup, one error string, and
 * one module that answers what a photograph will emit.
 */
export { imageAsset, type ImageAsset } from "../lib/images.ts";
