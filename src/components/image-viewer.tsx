"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Photo } from "@/components/photo";
import { IMAGE_SIZES, type ImageAsset, type RenditionRole } from "@/lib/images";
import { MOTION } from "@/lib/motion";

/** One photograph the viewer can show, with the description it is announced by. */
export type ViewerImage = {
  image: ImageAsset;
  alt: string;
  /** `enlarged` for a diagram that may be upscaled, `lightbox` for a photo. */
  role?: RenditionRole;
};

/** How far a finger has to travel before it counts as a swipe, in CSS px. */
const PAGE_SWIPE = 56;
/** How far a finger has to travel downwards to dismiss, in CSS px. */
const DISMISS_SWIPE = 90;
/** Two taps closer together than this zoom the photograph, in ms. */
const DOUBLE_TAP_MS = 300;
/** The scale a double tap opens to, and the ceiling pinch can reach. */
const DOUBLE_TAP_SCALE = 2.5;
const MAX_SCALE = 4;

/**
 * The phone photograph viewer: tap a content image and it opens full screen.
 *
 * It is a portal to `document.body`, not a child of the page, and it carries a
 * z-index above the sticky header. Both matter: the site header is `z-50` and
 * sits in its own stacking context, so a viewer painted inside the page renders
 * underneath it and the top of the photograph disappears behind the menu.
 *
 * The photograph is fitted with `object-fit: contain` at scale 1, so the whole
 * frame is on screen — never cropped, never distorted. Pinch, double tap and
 * one-finger pan move a `translate3d`/`scale` transform on the wrapper, which
 * leaves the image itself untouched.
 *
 * Dismissal follows the platform: a tap outside the photograph, a downward
 * swipe while it is not zoomed, the close button, or Escape. A horizontal swipe
 * steps through the set. Background scrolling is held while it is open and the
 * page returns to where the visitor left it.
 *
 * Desktop and tablet keep the dialog cards; this mounts only below `lg`.
 */
export function ImageViewer({
  items,
  position,
  onPositionChange,
  open,
  onClose,
}: {
  items: ViewerImage[];
  /** Which photograph is on show; the gallery owns this so swiping steps it. */
  position: number;
  onPositionChange: (position: number) => void;
  open: boolean;
  onClose: () => void;
}) {
  /** The portal target exists only in the browser. */
  const [portal, setPortal] = useState<HTMLElement | null>(null);
  /** Kept mounted through the closing animation, then dropped. */
  const [render, setRender] = useState(open);
  const [shown, setShown] = useState(open);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLDivElement>(null);

  const scale = useRef(1);
  const offsetX = useRef(0);
  const offsetY = useRef(0);

  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ distance: number; scale: number } | null>(null);
  const origin = useRef<{ x: number; y: number; offsetX: number; offsetY: number } | null>(null);
  const lastTap = useRef(0);

  const current = items[position];
  /** A photograph with no alt still needs a name for the dialog. */
  const currentAlt =
    current && (current.alt.trim() || `Image ${position + 1} of ${items.length}`);

  useEffect(() => setPortal(document.body), []);

  /**
   * Opening and closing are an opacity and a small scale on the overlay. The
   * component stays mounted for the closing transition, then unmounts.
   */
  useEffect(() => {
    if (open) {
      setRender(true);
      const frame = requestAnimationFrame(() => setShown(true));
      return () => cancelAnimationFrame(frame);
    }
    setShown(false);
    const timer = setTimeout(() => setRender(false), 220);
    return () => clearTimeout(timer);
  }, [open]);

  /**
   * Hold the page still, and put it back exactly where it was. iOS Safari
   * ignores `overflow: hidden` on the body, so the body is fixed at its current
   * scroll offset instead and the offset is restored on close — otherwise the
   * page jumps to the top behind the viewer.
   */
  useEffect(() => {
    if (!render) return;
    const body = document.body;
    const previous = body.style.cssText;
    const scrollY = window.scrollY;

    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.style.overflow = "hidden";

    return () => {
      body.style.cssText = previous;
      window.scrollTo(0, scrollY);
    };
  }, [render]);

  const apply = useCallback(() => {
    const element = canvas.current;
    if (!element) return;
    element.style.transform = `translate3d(${offsetX.current}px, ${offsetY.current}px, 0) scale(${scale.current})`;
  }, []);

  /** Keep the photograph from being dragged off the screen when zoomed. */
  const clamp = useCallback(() => {
    const element = stage.current;
    if (!element) return;
    const limitX = (element.clientWidth * (scale.current - 1)) / 2;
    const limitY = (element.clientHeight * (scale.current - 1)) / 2;
    offsetX.current = Math.min(limitX, Math.max(-limitX, offsetX.current));
    offsetY.current = Math.min(limitY, Math.max(-limitY, offsetY.current));
  }, []);

  const reset = useCallback(() => {
    scale.current = 1;
    offsetX.current = 0;
    offsetY.current = 0;
    if (canvas.current) canvas.current.style.transition = "transform 200ms ease-out";
    apply();
  }, [apply]);

  /** A different photograph, or a fresh open, always starts unzoomed. */
  useEffect(() => {
    if (!render) return;
    reset();
  }, [position, render, reset]);

  /**
   * Whether a point falls inside the painted photograph. At scale 1 the frame
   * is letterboxed inside the stage, so the painted rectangle is the
   * photograph's aspect ratio fitted to the stage box.
   */
  const isOnImage = useCallback(
    (clientX: number, clientY: number) => {
      const element = stage.current;
      if (!element) return false;
      const box = element.getBoundingClientRect();
      const natural = current?.image.width;
      const naturalHeight = current?.image.height;
      if (!natural || !naturalHeight) return false;

      const ratio = Math.min(box.width / natural, box.height / naturalHeight);
      const width = natural * ratio;
      const height = naturalHeight * ratio;
      const left = box.left + (box.width - width) / 2;
      const top = box.top + (box.height - height) / 2;

      return (
        clientX >= left &&
        clientX <= left + width &&
        clientY >= top &&
        clientY <= top + height
      );
    },
    [current],
  );

  const onPointerDown = (event: React.PointerEvent) => {
    event.currentTarget.setPointerCapture?.(event.pointerId);
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (canvas.current) canvas.current.style.transition = "none";

    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()];
      pinch.current = {
        distance: Math.hypot(a.x - b.x, a.y - b.y),
        scale: scale.current,
      };
      origin.current = null;
      return;
    }
    if (pointers.current.size === 1) {
      origin.current = {
        x: event.clientX,
        y: event.clientY,
        offsetX: offsetX.current,
        offsetY: offsetY.current,
      };
    }
  };

  const onPointerMove = (event: React.PointerEvent) => {
    if (!pointers.current.has(event.pointerId)) return;
    pointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()];
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      scale.current = Math.min(
        MAX_SCALE,
        Math.max(1, pinch.current.scale * (distance / pinch.current.distance)),
      );
      clamp();
      apply();
      return;
    }

    if (pointers.current.size === 1 && origin.current && scale.current > 1) {
      offsetX.current = origin.current.offsetX + (event.clientX - origin.current.x);
      offsetY.current = origin.current.offsetY + (event.clientY - origin.current.y);
      clamp();
      apply();
    }
  };

  const onPointerUp = (event: React.PointerEvent) => {
    const start = pointers.current.get(event.pointerId);
    pointers.current.delete(event.pointerId);

    if (pointers.current.size === 1) {
      const [remaining] = [...pointers.current.values()];
      origin.current = {
        x: remaining.x,
        y: remaining.y,
        offsetX: offsetX.current,
        offsetY: offsetY.current,
      };
      pinch.current = null;
      return;
    }
    if (pointers.current.size > 0) return;

    const from = origin.current;
    origin.current = null;
    pinch.current = null;

    if (scale.current > 1) {
      // A tap while zoomed returns to the whole frame.
      if (start && from && Math.abs(event.clientX - from.x) < 10 && Math.abs(event.clientY - from.y) < 10) {
        reset();
      }
      return;
    }
    if (!start || !from) return;

    const dx = event.clientX - from.x;
    const dy = event.clientY - from.y;

    // A swipe steps the set, or dismisses when it is downwards.
    if (Math.abs(dx) > PAGE_SWIPE && Math.abs(dx) > Math.abs(dy)) {
      const next = (position + (dx < 0 ? 1 : -1) + items.length) % items.length;
      onPositionChange(next);
      return;
    }
    if (dy > DISMISS_SWIPE && Math.abs(dy) > Math.abs(dx)) {
      onClose();
      return;
    }

    // A tap on the photograph zooms it; a double tap zooms in and back out.
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && isOnImage(event.clientX, event.clientY)) {
      const now = Date.now();
      if (now - lastTap.current < DOUBLE_TAP_MS) {
        lastTap.current = 0;
        scale.current = DOUBLE_TAP_SCALE;
        clamp();
        if (canvas.current) canvas.current.style.transition = "transform 200ms ease-out";
        apply();
      } else {
        lastTap.current = now;
      }
      return;
    }

    // Anything else is a tap on the surround, which closes the viewer.
    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) onClose();
  };

  /**
   * Keyboard support for anyone using a phone with a keyboard, or a narrow
   * browser window: Escape closes, the arrows step the set.
   */
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight" && items.length > 1) {
        onPositionChange((position + 1) % items.length);
      }
      if (event.key === "ArrowLeft" && items.length > 1) {
        onPositionChange((position - 1 + items.length) % items.length);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, position, items.length, onClose, onPositionChange]);

  if (!portal || !render || !current) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={currentAlt}
      className={`fixed inset-0 grid place-items-center ${
        shown ? "opacity-100" : "opacity-0"
      }`}
      style={{
        zIndex: 200,
        backgroundColor: "var(--overlay)",
        // The page must not pan behind the photograph; every gesture is ours.
        touchAction: "none",
        // The fade is the viewer's own, not the interactive transition the
        // site moves on: it runs only while the overlay mounts and unmounts.
        transition: "opacity 200ms ease-out",
        // Safe areas: the stage keeps its content clear of the notch and the
        // home indicator in either orientation.
        paddingTop: "env(safe-area-inset-top)",
        paddingBottom: "env(safe-area-inset-bottom)",
        paddingLeft: "env(safe-area-inset-left)",
        paddingRight: "env(safe-area-inset-right)",
      }}
    >
      {/*
        The gestures belong to the stage, not to the overlay. The close button
        is a sibling painted above it: a photograph that fills the screen sits
        under the button, so a pointer handler on the overlay would read the tap
        on the X as a tap on the photograph and never close anything.
      */}
      <div
        ref={stage}
        className="relative h-full w-full"
        style={{ overflow: "hidden" }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          ref={canvas}
          className="absolute inset-0 flex items-center justify-center"
          style={{ transformOrigin: "center center", willChange: "transform" }}
        >
          <Photo
            asset={current.image}
            alt={current.alt}
            sizes="100vw"
            role={current.role ?? "lightbox"}
            eager
            className="h-full w-full object-contain"
            style={{ pointerEvents: "none" }}
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onClose}
        onPointerDown={(event) => event.stopPropagation()}
        // `touch-action: none` on the overlay suppresses the click a tap would
        // normally synthesise on some engines, so the pointer release closes it
        // too. Closing twice is harmless.
        onPointerUp={onClose}
        autoFocus
        aria-label="Close image"
        className={`absolute inline-flex size-11 items-center justify-center rounded-full border border-overlay-foreground/25 bg-overlay/70 text-overlay-foreground backdrop-blur-sm ${MOTION} hover:bg-overlay focus-visible:ring-2 focus-visible:ring-ring`}
        style={{
          top: "max(0.75rem, env(safe-area-inset-top))",
          right: "max(0.75rem, env(safe-area-inset-right))",
          zIndex: 1,
        }}
      >
        <X className="size-5" />
      </button>

      {items.length > 1 ? (
        <p className="sr-only" aria-live="polite">
          {`Image ${position + 1} of ${items.length}: ${current.alt}`}
        </p>
      ) : null}
    </div>,
    portal,
  );
}
