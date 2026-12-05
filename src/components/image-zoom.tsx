"use client";

import { MOTION } from "@/lib/motion";
import { useState } from "react";
import { Expand } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionLink } from "@/components/ui/link";
import { Photo } from "@/components/photo";
import type { ImageAsset } from "@/data/image-assets";
import { IMAGE_SIZES, imageOptions, renditionUrl } from "@/lib/images";

/**
 * A single diagram that opens enlarged, so the map's small labels can be read
 * or a phone can pinch into them.
 *
 * The galleries use `ImageLightbox`, which steps through a set and carries a
 * sidebar; this is the one-off stand-alone figure. The thumbnail stays in place
 * while the dialog holds its own copy, so closing puts the visitor back without
 * a jump. "Open original" is the plain escape hatch: the committed file in a new
 * tab, where the browser's own zoom applies.
 *
 * The opened copy asks for the `enlarged` role rather than the ladder, which
 * stops at the source width. A 1200px diagram in an 88rem dialog is the one
 * place the committed file is too small to read, so it takes an upscaled
 * rendition from the same edge transform (`fit=scale-down`, so nothing smaller
 * ever grows on a host that will not upscale). The width lives in
 * `RENDITION_ROLE_WIDTHS`, not here; "Open original" is the `original` role.
 *
 * The dialog sits on the light `surface` with a white stage, because a diagram
 * arrives printed on white: black labels on the dark gallery surface are
 * unreadable, which is exactly what this dialog exists to fix.
 */
export function ZoomPhoto({
  asset,
  caption,
}: {
  asset: ImageAsset;
  /** The photograph's accessible description, used for the thumbnail and the dialog. */
  caption: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="group relative">
        <Photo
          asset={asset}
          alt={caption}
          sizes={IMAGE_SIZES.half}
          className="w-full object-contain"
        />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className={`absolute inset-0 z-10 cursor-zoom-in rounded-md outline-none ${MOTION} focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset`}
        >
          <span className="sr-only">{`Enlarge: ${caption}`}</span>
        </button>
        <span
          aria-hidden
          className={`pointer-events-none absolute right-3 top-3 inline-flex items-center gap-2 rounded-full border border-overlay-foreground/25 bg-overlay/85 px-3 py-1.5 text-xs font-medium text-overlay-foreground opacity-0 backdrop-blur-sm ${MOTION} group-focus-within:opacity-100 group-hover:opacity-100 motion-reduce:opacity-100`}
        >
          <Expand className="size-3.5" />
          Enlarge
        </span>
      </figure>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="flex max-h-[94vh] w-[min(96vw,88rem)] flex-col p-0"
          surface="light"
          aria-describedby={undefined}
        >
          <DialogTitle className="sr-only">{caption}</DialogTitle>
          {/* The diagram is drawn on white, so the stage is white too: its black
              labels cannot be read on the dark gallery surface, or on the faint
              teal page colour. */}
          <div className="flex min-h-0 flex-1 items-center justify-center bg-card p-3 sm:p-6">
            {open ? (
              <Photo
                asset={asset}
                alt={caption}
                sizes={IMAGE_SIZES.lightbox}
                role="enlarged"
                eager
                className="max-h-[82vh] w-auto max-w-full object-contain"
              />
            ) : null}
          </div>
          <DialogDescription asChild>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4 pr-16 text-sm text-muted-foreground">
              {caption}
              <ActionLink
                href={renditionUrl(asset.src, "original", imageOptions)}
                variant="tertiary"
                newTab
              >
                Open original
              </ActionLink>
            </div>
          </DialogDescription>
        </DialogContent>
      </Dialog>
    </>
  );
}
