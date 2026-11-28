"use client";

import { useEffect, useState } from "react";
import { Photo } from "@/components/photo";
import { imageAsset } from "@/data/image-assets";
import { IMAGE_SIZES } from "@/lib/images";

/**
 * The landing hero is a seven-photograph rotation. Only the first frame is
 * shipped in the HTML: it is the LCP image, so it loads eagerly at high
 * priority with a preload hint and the ladder the browser should choose from.
 *
 * The other six mount after the page has finished loading. They are decorative
 * and each is visible for under two seconds in the rotation, so making a phone
 * download all seven before the headline settles — which is what the CSS
 * background slideshow did, 3.0 MB of it — is pure waste. Under reduced motion
 * the stylesheet only shows the first frame, so the rest are never requested.
 */
const slides = [
  imageAsset("/assets/images/general/bmc-group-team-overlooking-industrial-facility.webp"),
  imageAsset("/assets/images/general/bmc-group-team-on-industrial-site.webp"),
  imageAsset("/assets/images/general/bmc-group-team-site-walkthrough.webp"),
  imageAsset("/assets/images/general/bmc-group-team-walking-on-site.webp"),
  imageAsset("/assets/images/general/bmc-group-team-members-on-site.webp"),
  imageAsset("/assets/images/services/fabrication/bmc-group-fabrication-egp-valve-skids.webp"),
  imageAsset("/assets/images/services/civil/bmc-group-civil-road-crew-in-action.webp"),
];

/** Seconds each frame holds, matching the 70s rotation in globals.css. */
const FRAME_INTERVAL_SECONDS = 10;

export function HeroSlides() {
  const [rotating, setRotating] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const reveal = () => setRotating(true);
    if (document.readyState === "complete") {
      reveal();
      return;
    }

    window.addEventListener("load", reveal, { once: true });
    return () => window.removeEventListener("load", reveal);
  }, []);

  const visible = rotating ? slides : slides.slice(0, 1);

  return visible.map((asset, index) => (
    <Photo
      key={asset.src}
      asset={asset}
      alt=""
      sizes={IMAGE_SIZES.hero}
      priority={index === 0}
      className="hero-rotating-image absolute inset-0 size-full object-cover object-center"
      style={{ animationDelay: `${index * FRAME_INTERVAL_SECONDS}s` }}
    />
  ));
}
