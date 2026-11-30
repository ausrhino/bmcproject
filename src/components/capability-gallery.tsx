"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ImageLightbox } from "@/components/image-lightbox";
import { Photo } from "@/components/photo";
import { brandMark } from "@/data/brand";
import type { ImageAsset } from "@/data/image-assets";
import { IMAGE_SIZES } from "@/lib/images";

export function CapabilityGallery({
  images,
  title,
}: {
  images: ImageAsset[];
  title: string;
}) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [open, setOpen] = useState(false);

  const opened =
    activeIndex === null
      ? null
      : {
          position: activeIndex,
          image: images[activeIndex],
          caption:
            images[activeIndex].alt ?? `${title} image ${activeIndex + 1}`,
        };

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((image, index) => {
          const caption = image.alt ?? `${title} image ${index + 1}`;

          return (
            <figure
              key={image.src}
              className="group relative aspect-[4/3] overflow-hidden rounded-md border border-border"
            >
              <button
                type="button"
                onClick={() => {
                  setActiveIndex(index);
                  setOpen(true);
                }}
                className="absolute inset-0 z-10 cursor-zoom-in rounded-md outline-none transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                aria-label={`Open image: ${caption}`}
              >
                <span className="sr-only">{`Open image: ${caption}`}</span>
              </button>
              <Photo
                asset={image}
                alt={caption}
                sizes={IMAGE_SIZES.tile}
                className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
              />
              <div className="image-caption-scrim pointer-events-none absolute inset-x-0 bottom-0 h-28" />
              <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-full border border-overlay-foreground/25 bg-overlay/85 px-3 py-1.5 text-xs font-medium text-overlay-foreground backdrop-blur-sm">
                <Expand className="size-3.5" />
                View image
              </div>
              <Photo
                asset={brandMark}
                alt=""
                transform={false}
                className="pointer-events-none absolute right-3 bottom-3 h-10 w-auto drop-shadow-lg"
              />
              <figcaption className="absolute inset-x-0 bottom-0 py-3 pl-4 pr-14 text-xs font-medium text-overlay-foreground">
                {caption}
              </figcaption>
            </figure>
          );
        })}
      </div>

      <ImageLightbox
        image={opened?.image ?? null}
        alt={opened?.caption ?? ""}
        images={images}
        position={opened?.position ?? 0}
        count={images.length}
        open={open && opened !== null}
        onOpenChange={setOpen}
        onIndexChange={setActiveIndex}
        announcement={opened?.caption ?? ""}
      >
        <DialogHeader>
          <p className="text-xs font-medium text-link">
            Recent works in the field
          </p>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{opened?.caption}</DialogDescription>
        </DialogHeader>
      </ImageLightbox>
    </>
  );
}
