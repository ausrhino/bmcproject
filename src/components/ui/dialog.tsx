"use client"

import * as React from "react"
import { XIcon } from "lucide-react"
import { Dialog as DialogPrimitive } from "radix-ui"

import { cn } from "@/lib/utils"
import { MOTION } from "@/lib/motion";

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay>) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-overlay/80 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0",
        className
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  surface = "dark",
  fullBleed = false,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean;
  /**
   * Which token surface the card sits on: `dark` (the primitive's original
   * default, for the gallery lightboxes) or `light`, for reading matter on a
   * white page such as a leadership bio.
   */
  surface?: "dark" | "light";
  /**
   * Drops the gutter and the card's radius so the content can reach the edges
   * of the viewport. A full-bleed dialog sizes itself; the caller supplies its
   * own `w-`/`h-` and restores the card treatment at `lg` where it wants one.
   * The phone photograph viewers use it, because a photograph pinned inside a
   * 24 px gutter on a 412 px screen has 364 px to live in.
   */
  fullBleed?: boolean;
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      {/* The centring lives on this wrapper, not on the content. The content
          animates `transform` (zoom-in-95), and an animation on `transform`
          beats any `-translate-*` utility sitting on the same element, so a
          translated content drifts half its width to the right the moment the
          animation ends. A flex parent centres by layout instead, which the
          animation cannot touch, and its padding is the card's gutter on a
          phone — no `vw` arithmetic needed. */}
      <div className={cn("fixed inset-0 z-50 grid place-items-center", fullBleed ? "p-0" : "p-3 sm:p-5")}>
        <DialogPrimitive.Content
          data-slot="dialog-content"
          className={cn(
            "relative max-h-[calc(100svh-1.5rem)] w-full overflow-hidden rounded-2xl border text-foreground shadow-2xl shadow-overlay/40 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 sm:max-h-[calc(100svh-2.5rem)]",
            fullBleed && "max-h-none rounded-none border-0 shadow-none sm:max-h-none",
            surface === "dark" && "dark border-border bg-background/96",
            surface === "light" && "border-border bg-card text-card-foreground",
            className
          )}
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DialogPrimitive.Close
              className={cn(
                `absolute top-3 right-3 z-10 inline-flex size-10 items-center justify-center rounded-full border border-border bg-card text-muted-foreground outline-none sm:top-4 sm:right-4 ${MOTION} hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`,
                // A full-bleed dialog is a bare photograph, so the control
                // loses its card-coloured disc on the small screen and reads
                // as a mark on the image instead.
                fullBleed &&
                  "max-lg:border-0 max-lg:bg-transparent max-lg:text-overlay-foreground max-lg:drop-shadow-lg max-lg:hover:bg-transparent max-lg:hover:text-overlay-foreground",
              )}
            >
              <XIcon className="size-5 max-lg:size-6" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>
          ) : null}
        </DialogPrimitive.Content>
      </div>
    </DialogPortal>
  )
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn("flex flex-col gap-1.5", className)}
      {...props}
    />
  )
}

function DialogTitle({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title>) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("text-2xl font-semibold tracking-tight", className)}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
}
