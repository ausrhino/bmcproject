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
import { IMAGE_SIZES, imageOptions, renditionUrl, type ImageAsset } from "@/lib/images";

/**
 * A figure that opens enlarged: the one-off stand-alone image, rather than
 * a gallery.
 *
 * The galleries use `ImageLightbox`, which steps through a set and carries a
 * sidebar. This is the single image that a visitor asks to see bigger — the
 * operating-locations map whose small labels cannot be read at half-column
 * width, or a workshop photograph on the contact page. The thumbnail stays in
 * place while the dialog holds its own copy, so closing puts the visitor back
 * without a jump. "Open original" is the plain escape hatch: the committed file
 * in a new tab, where the browser's own zoom applies.
 *
 * `role` picks how the opened copy is fetched, and it is the only thing that
 * differs between a diagram and a photograph:
 *
 * - `enlarged` (the default) for a diagram. It asks for an upscaled rendition
 *   from the same edge transform (`fit=scale-down`, so nothing smaller ever
 *   grows on a host that will not upscale). A 1200px map in an 88rem dialog is
 *   the one place the committed file is too small to read.
 * - `lightbox` for a photograph, which gains nothing from an upscale: the
 *   normal ladder, stopping at the source width, is the right copy.
 *
 * `thumbnailClassName` lets the caller keep its own framing of the thumbnail —
 * a fixed-height cover crop inside a card, say — while the dialog and its
 * behaviour stay here. The button, the pill and the dialog do not change with
 * it.
 *
 * The dialog sits on the light `surface` with a white stage, because a diagram
 * arrives printed on white: black labels on the dark gallery surface are
 * unreadable, which is exactly what this dialog exists to fix. A photograph on
 * that white stage reads as a white mat, consistent with the galleries.
 *
 * The stage clips to the card's radius. Without `overflow-hidden` the white
 * stage is painted over the rounded corners, which square off the dialog while
 * the photograph still looks inset. The primitive never carried a radius for
 * its children to inherit, so the clip belongs on the content itself.
 */
export function ZoomPhoto({
  asset,
  caption,
  role = "enlarged",
  thumbnailClassName = "w-full object-contain",
}: {
  asset: ImageAsset;
  /** The photograph's accessible description, used for the thumbnail and the dialog. */
  caption: string;
  /** How the opened copy is fetched; `enlarged` for a diagram, `lightbox` for a photo. */
  role?: "enlarged" | "lightbox";
  /** The thumbnail's own classes, for a caller that frames it (crop, height, hover). */
  thumbnailClassName?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <figure className="group relative overflow-hidden">
        <Photo
          asset={asset}
          alt={caption}
          sizes={role === "lightbox" ? IMAGE_SIZES.card : IMAGE_SIZES.half}
          className={thumbnailClassName}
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
          fullBleed
          className="flex h-[100svh] max-w-none flex-col overflow-hidden bg-transparent p-0 lg:h-auto lg:w-[calc(100%-2rem)] lg:max-w-[88rem] lg:bg-card"
          surface="light"
          aria-describedby={undefined}
        >
          <DialogTitle className="sr-only">{caption}</DialogTitle>
          {/* Below `lg` the diagram is the whole dialog: the stage fills the
              screen and the caption bar is hidden, so the drawing gets every
              pixel a phone has. The caption and "Open original" belong to the
              desktop card, where there is room for them beside the artwork. */}
          <div className="flex min-h-0 flex-1 items-center justify-center bg-transparent p-0 lg:bg-card lg:p-6">
            {open ? (
              <Photo
                asset={asset}
                alt={caption}
                sizes={IMAGE_SIZES.lightbox}
                role={role}
                eager
                className="h-full w-full object-contain lg:h-auto lg:max-h-[72svh] lg:w-auto lg:max-w-full"
              />
            ) : null}
          </div>
          <DialogDescription asChild>
            <div className="hidden flex-wrap items-center justify-between gap-3 border-t border-border px-6 py-4 pr-16 text-sm text-muted-foreground lg:flex">
              {caption}
              <ActionLink
                href={renditionUrl(asset, "original", imageOptions)}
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
