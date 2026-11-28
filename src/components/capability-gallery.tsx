"use client";

import { useState } from "react";
import { Expand } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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
  const [activeImage, setActiveImage] = useState<ImageAsset | null>(null);

  return (
    <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {images.map((image, index) => {
        const caption = image.alt ?? `${title} image ${index + 1}`;

        return (
          <Dialog
            key={image.src}
            open={activeImage?.src === image.src}
            onOpenChange={(open) => setActiveImage(open ? image : null)}
          >
            <figure className="group relative aspect-[4/3] overflow-hidden rounded-md border border-border">
              <DialogTrigger asChild>
                <button
                  type="button"
                  className="absolute inset-0 z-10 cursor-zoom-in rounded-md outline-none transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                  aria-label={`Open image: ${caption}`}
                >
                  <span className="sr-only">{`Open image: ${caption}`}</span>
                </button>
              </DialogTrigger>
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

            <DialogContent className="max-h-[92vh] overflow-y-auto p-0">
              <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="relative flex min-h-[20rem] items-center justify-center bg-muted p-4 sm:p-6">
                  <Photo
                    asset={image}
                    alt={caption}
                    sizes={IMAGE_SIZES.lightbox}
                    className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
                  />
                </div>
                <div className="border-t border-border bg-card/50 p-6 lg:border-t-0 lg:border-l">
                  <DialogHeader>
                    <p className="text-xs font-medium text-link">
                      Recent works in the field
                    </p>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{caption}</DialogDescription>
                  </DialogHeader>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        );
      })}
    </div>
  );
}
