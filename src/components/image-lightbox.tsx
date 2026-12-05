"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Photo } from "@/components/photo";
import { brandMark } from "@/data/brand";
import { IMAGE_SIZES, type ImageAsset } from "@/lib/images";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

/**
 * The props the opened photograph is rendered with. `lightbox-preload.test.ts`
 * reads this record by name: the test tree has no JSX loader, so the props a
 * `Photo` receives are asserted as values rather than by slicing this file.
 */
export const LIGHTBOX_PHOTO_PROPS = {
  sizes: IMAGE_SIZES.lightbox,
  role: "lightbox",
  eager: true,
} as const;

/**
 * The opened photograph, shared by the galleries that step through a set.
 *
 * One instance serves a whole gallery: a tile sets the position and the previous
 * and next controls move it, wrapping at both ends so the set reads as a loop.
 * The sidebar copy belongs to the caller, because a capability names its recent
 * works while a project carries market, location and period instead.
 *
 * `open` and `image` are separate so the photograph stays painted while the
 * dialog plays its closing animation; closing only flips `open`.
 */
export function ImageLightbox({
  image,
  alt,
  images,
  position,
  count,
  open,
  onOpenChange,
  onIndexChange,
  announcement,
  mark = false,
  children,
}: {
  /** The photograph on show, or null before a tile has been chosen. */
  image: ImageAsset | null;
  /** The enlarged photograph's accessible description. */
  alt: string;
  /** The whole set, so the images either side of `position` can be prefetched. */
  images: ImageAsset[];
  /** Zero-based position of `image` in the set. */
  position: number;
  /** How many images the gallery holds. */
  count: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onIndexChange: (position: number) => void;
  /** Read out after "Image X of N" whenever the visitor moves. */
  announcement: string;
  /** Places the four-blade mark in the enlarged photo's top-right corner. */
  mark?: boolean;
  /** The sidebar: heading, caption and any further detail for this image. */
  children: ReactNode;
}) {
  const step = (delta: number) =>
    onIndexChange((position + delta + count) % count);

  /**
   * The photographs either side of the one on show. They are never rendered,
   * only hinted, so an arrow press lands on a cached photograph rather than a
   * cold edge transform. Only while open: a closed lightbox should not fetch
   * anything, and the dialog is unmounted anyway.
   */
  const neighbours =
    open && count > 1
      ? [images[(position - 1 + count) % count], images[(position + 1) % count]].filter(
          (candidate, index, all) =>
            candidate !== undefined && all.indexOf(candidate) === index,
        )
      : [];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl overflow-y-auto p-0 lg:max-w-[72rem]"
        onKeyDown={(event) => {
          if (count < 2) return;
          if (event.key === "ArrowLeft") {
            event.preventDefault();
            step(-1);
          }
          if (event.key === "ArrowRight") {
            event.preventDefault();
            step(1);
          }
        }}
      >
        <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_22rem]">
          {/*
            The stage scrolls, the photograph does not shrink to fit it.

            A gallery mixes landscape and portrait frames — one civil set holds
            an 887x1920 file, over twice as tall as it is wide. Constraining
            such a photograph by height alone leaves a narrow sliver floating in
            a wide pane, so instead the photo takes the full pane width at its
            own aspect ratio and the pane scrolls when that is taller than the
            cap. A landscape frame still comes in under the cap, so it fills the
            pane with no scrollbar and no dead space.
          */}
          <div className="relative min-w-0 bg-muted">
            <div className="flex max-h-[55svh] items-start justify-center overflow-y-auto overscroll-contain p-3 sm:max-h-[72svh] sm:p-6">
              {neighbours.map((neighbour) => (
                <Photo
                  key={neighbour.src}
                  asset={neighbour}
                  sizes={IMAGE_SIZES.lightbox}
                  prefetch
                />
              ))}
              {image ? (
                <Photo
                  asset={image}
                  alt={alt}
                  {...LIGHTBOX_PHOTO_PROPS}
                  className="h-auto w-full rounded-xl"
                />
              ) : null}
            </div>
            {/*
              The mark and the counter stay on the pane rather than on the
              photograph: they are furniture of the stage, so scrolling a tall
              frame must not carry them out of reach.
            */}
            {mark ? (
              <Photo
                asset={brandMark}
                alt=""
                transform={false}
                className="pointer-events-none absolute right-4 top-4 h-10 w-auto drop-shadow-lg"
              />
            ) : null}
            {count > 1 ? (
              <span className="pointer-events-none absolute bottom-3 left-1/2 z-10 -translate-x-1/2 rounded-full border border-border bg-card/85 px-3 py-1 text-xs font-medium tabular-nums text-card-foreground backdrop-blur-sm">
                {`${position + 1} / ${count}`}
              </span>
            ) : null}
            {count > 1 ? (
              <>
                <NavButton
                  side="left"
                  label="Previous image"
                  onClick={() => step(-1)}
                />
                <NavButton
                  side="right"
                  label="Next image"
                  onClick={() => step(1)}
                />
              </>
            ) : null}
          </div>
          <div className="min-w-0 border-t border-border bg-card/50 p-5 sm:p-6 lg:border-t-0 lg:border-l">
            {children}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {`Image ${position + 1} of ${count}: ${announcement}`}
        </p>
      </DialogContent>
    </Dialog>
  );
}

function NavButton({
  side,
  label,
  onClick,
}: {
  side: "left" | "right";
  label: string;
  onClick: () => void;
}) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className={cn(
        `absolute top-1/2 z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-card/85 text-muted-foreground shadow-lg shadow-overlay/20 outline-none backdrop-blur-sm ${MOTION} hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`,
        side === "left" ? "left-2 sm:left-3" : "right-2 sm:right-3",
      )}
    >
      <Icon className="size-5" />
    </button>
  );
}
