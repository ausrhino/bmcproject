"use client";

import { useEffect } from "react";

/**
 * Retries a photograph that failed to load, once.
 *
 * A browser does not retry an image whose request fails: the image element fires
 * `error` and stays broken for the life of the page. Firefox is the strictest
 * about this, and it is why a tile fronting a cold Cloudflare transform can sit
 * blank until the visitor reloads even though the transform finished rendering
 * a second later.
 *
 * This is the safety net for the cold Cloudflare PoPs the deploy-time warm
 * cannot reach and the lightbox prefetch does not cover.
 *
 * `Photo` writes the committed file onto its image element as `data-fallback-src`.
 * The listener here lives on the document, because an image can fail before any
 * client code is hydrated, and the sweep on mount catches those: an `error` that
 * fired pre-hydration is not queued for a later listener, so a failed image is
 * recognised afterwards by `complete` being true with no intrinsic width.
 *
 * One retry only. A second failure means the file is genuinely unavailable, and
 * a loop would hammer the edge for a photograph that will never arrive.
 */
export function PhotoFailureRecovery() {
  useEffect(() => {
    /** Images already retried, so a second failure is left alone. */
    const retried = new WeakSet<HTMLImageElement>();

    const retry = (image: HTMLImageElement) => {
      if (retried.has(image)) return;
      const fallback = image.dataset.fallbackSrc;
      if (!fallback) return;

      retried.add(image);
      // Drop the ladder too, or the browser re-picks the same failing rendition.
      image.removeAttribute("srcset");
      image.removeAttribute("sizes");
      image.src = fallback;
    };

    const onError = (event: Event) => {
      const target = event.target;
      if (target instanceof HTMLImageElement) retry(target);
    };

    // `error` on an image does not bubble, so it is heard in the capture phase.
    document.addEventListener("error", onError, true);

    // Catch a failure that fired before hydration.
    for (const image of document.querySelectorAll<HTMLImageElement>("img[data-fallback-src]")) {
      if (image.complete && image.naturalWidth === 0) retry(image);
    }

    return () => document.removeEventListener("error", onError, true);
  }, []);

  return null;
}
