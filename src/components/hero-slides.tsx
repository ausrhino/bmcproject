"use client";

import { useEffect, useState } from "react";
import { Photo } from "@/components/photo";
import { HERO_PHOTO_MEDIA, IMAGE_SIZES, imageAsset, type ImageAsset } from "@/lib/images";
import { cn } from "@/lib/utils";

/**
 * The landing hero is a seven-photograph rotation. Only the first frame is
 * shipped in the HTML: it is the LCP image, so it loads eagerly at high
 * priority with a preload hint and the ladder the browser should choose from.
 *
 * The rest arrive one rotation step at a time. Mounting all six after `load`
 * looked deferred but was not: the frames sit in the viewport, so the browser
 * fetched the whole 312 KB set at high priority before the first handover. Each
 * following frame now mounts while the frame before it is on screen, which
 * gives it a full interval on the wire and keeps one extra photograph in
 * flight instead of six.
 *
 * A frame mounted late still has to join the rotation where it already is, so
 * its delay is the time from the start of the cycle to its own slot, not a
 * delay counted from its mount. Otherwise every frame would drift a step
 * further behind the one before it. The start of the cycle is read from the
 * first frame's running CSS animation, so a slow hydration does not push every
 * later frame back by the same amount.
 *
 * Under reduced motion the stylesheet only shows the first frame, so the rest
 * are never requested. Below `md` the same is true for a different reason: the
 * hero wash has already covered the photograph, so the rotation is not mounted
 * at all and each frame is gated out of the markup by `Photo`'s `media` prop.
 */
const slides = [
  imageAsset(
    "/assets/images/general/bmc-group-team-overlooking-industrial-facility.webp",
    "BMC team overlooking an industrial facility",
  ),
  imageAsset(
    "/assets/images/general/bmc-group-team-on-industrial-site.webp",
    "BMC team members on an industrial site",
  ),
  imageAsset(
    "/assets/images/general/bmc-group-team-site-walkthrough.webp",
    "BMC team on a site walkthrough",
  ),
  imageAsset(
    "/assets/images/general/bmc-group-team-walking-on-site.webp",
    "BMC team walking through a work site",
  ),
  imageAsset(
    "/assets/images/general/bmc-group-team-members-on-site.webp",
    "BMC team members on site",
  ),
  imageAsset(
    "/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp",
    "Fabricated valve skids for the EGP Reversal and Expansion Project",
  ),
  imageAsset(
    "/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp",
    "BMC civil road crew at work",
  ),
];

/** Seconds each frame holds, matching the 70s rotation in globals.css. */
const FRAME_INTERVAL_SECONDS = 10;
const FRAME_INTERVAL_MS = FRAME_INTERVAL_SECONDS * 1000;

type MountedSlide = { asset: ImageAsset; delaySeconds: number };

export function HeroSlides() {
  const [mounted, setMounted] = useState<MountedSlide[]>([
    { asset: slides[0], delaySeconds: 0 },
  ]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    /**
     * A phone never shows the rotation, so it never asks for frames 2-7. The
     * first frame is already in the HTML and gated by its own media query.
     */
    if (!window.matchMedia(HERO_PHOTO_MEDIA).matches) return;

    const hydrationStart = performance.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let next = 1;

    /**
     * How far into the rotation the first frame's CSS animation already is.
     * The stylesheet starts it at paint, so counting from hydration would land
     * every later frame a hydration-delay late. `currentTime` is milliseconds
     * into the animation; fall back to the hydration clock only when it has not
     * resolved yet.
     */
    const rotationSeconds = () => {
      const currentTime = document
        .querySelector(".hero-rotating-image")
        ?.getAnimations()[0]?.currentTime;
      return typeof currentTime === "number"
        ? currentTime / 1000
        : (performance.now() - hydrationStart) / 1000;
    };

    const step = () => {
      const index = next;
      if (index >= slides.length) return;
      next += 1;

      const delaySeconds = index * FRAME_INTERVAL_SECONDS - rotationSeconds();
      const asset = slides[index];

      setMounted((frames) =>
        frames.some((frame) => frame.asset.src === asset.src)
          ? frames
          : [...frames, { asset, delaySeconds }],
      );

      if (next < slides.length) timer = setTimeout(step, FRAME_INTERVAL_MS);
    };

    if (document.readyState === "complete") {
      step();
      return () => clearTimeout(timer);
    }

    const reveal = () => step();
    window.addEventListener("load", reveal, { once: true });
    return () => {
      window.removeEventListener("load", reveal);
      clearTimeout(timer);
    };
  }, []);

  return mounted.map(({ asset, delaySeconds }, index) => (
    <Photo
      key={asset.src}
      asset={asset}
      sizes={IMAGE_SIZES.hero}
      ariaHidden
      priority={index === 0}
      media={HERO_PHOTO_MEDIA}
      className={cn(
        "hero-rotating-image absolute inset-0 size-full object-cover object-center max-md:hidden",
        index === 0 && "hero-rotating-image--lead",
      )}
      style={{ animationDelay: `${delaySeconds}s` }}
    />
  ));
}
