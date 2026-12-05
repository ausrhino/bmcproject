"use client";

import { useEffect } from "react";
import { X } from "lucide-react";
import { Photo } from "@/components/photo";
import { IMAGE_SIZES, type ImageAsset, type RenditionRole } from "@/lib/images";
import { MOTION } from "@/lib/motion";

/**
 * A photograph on a phone, and nothing else.
 *
 * This is deliberately not a `Dialog`. A dialog is a card: it has a surface, a
 * radius, a maximum height and a padded stage, and every one of those is a box
 * around the photograph. Squeezing the gallery card into a phone is exactly
 * what left the image a sliver in earlier attempts, and the card's percentage
 * heights kept resolving against the wrong parent.
 *
 * So the box model here is written inline rather than in utilities. `inset: 0`
 * gives a definite box the size of the viewport, and the photograph fills it
 * with `object-fit: contain`, which fits the whole frame on the screen without
 * cropping it. No percentage chain, no inheritance from the page, nothing the
 * card can override.
 *
 * The body scroll is held while this is open, because on a phone the page
 * behind a full-screen photograph must not move under a swipe.
 */
export function PhotoFullscreen({
  image,
  alt,
  role = "lightbox",
  onClose,
}: {
  image: ImageAsset;
  alt: string;
  /** `enlarged` for a diagram that may be upscaled, `lightbox` for a photo. */
  role?: RenditionRole;
  onClose: () => void;
}) {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={alt}
      className="bg-overlay"
      style={{ position: "fixed", inset: 0, zIndex: 100 }}
    >
      <Photo
        asset={image}
        alt={alt}
        sizes={IMAGE_SIZES.lightbox}
        role={role}
        eager
        style={{
          width: "100%",
          height: "100%",
          objectFit: "contain",
          display: "block",
        }}
      />
      <button
        type="button"
        onClick={onClose}
        autoFocus
        style={{ position: "absolute", top: "0.75rem", right: "0.75rem" }}
        className={`inline-flex size-10 items-center justify-center rounded-full text-overlay-foreground outline-none opacity-90 drop-shadow-lg hover:opacity-100 focus-visible:ring-2 focus-visible:ring-ring ${MOTION}`}
      >
        <X className="size-6" />
        <span className="sr-only">Close</span>
      </button>
    </div>
  );
}
