"use client";

import type { ReactNode } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Photo } from "@/components/photo";
import { ImageViewer } from "@/components/image-viewer";
import { brandMark } from "@/data/brand";
import { IMAGE_SIZES, type ImageAsset } from "@/lib/images";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";
import { useIsDesktop } from "@/lib/viewport";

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
  const isDesktop = useIsDesktop();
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

  /**
   * Below `lg` the viewer is the photograph and nothing else, so it is a
   * different component rather than the same card with its furniture hidden.
   * See `ImageViewer` for why a dialog is the wrong container there.
   */
  if (!isDesktop) {
    return (
      <ImageViewer
        items={images.map((entry) => ({
          image: entry,
          alt: entry.alt ?? "",
        }))}
        position={position}
        onPositionChange={onIndexChange}
        open={open && image !== null}
        onClose={() => onOpenChange(false)}
      />
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-3xl p-0 lg:max-w-[72rem]"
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
        {/*
          The desktop card: a stage holding the photograph, a sidebar carrying
          the caller's copy, and the controls that step through the set.
        */}
        <div className="grid grid-cols-[minmax(0,1fr)_22rem]">
          <div className="relative flex min-w-0 items-center justify-center bg-muted p-6">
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
                className="max-h-[72svh] w-auto max-w-full rounded-xl object-contain"
              />
            ) : null}
            {mark ? (
              <Photo
                asset={brandMark}
                transform={false}
                ariaHidden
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
          <div className="min-w-0 border-l border-border bg-card/50 p-6">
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
