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
import type { ImageAsset } from "@/data/image-assets";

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
                  className="absolute inset-0 z-10 cursor-zoom-in focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card"
                  aria-label={`Open image: ${caption}`}
                >
                  <span className="sr-only">{`Open image: ${caption}`}</span>
                </button>
              </DialogTrigger>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.src}
                alt={caption}
                width={image.width}
                height={image.height}
                className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                loading="lazy"
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-foreground/80 via-foreground/20 to-transparent" />
              <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.65rem] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-sm">
                <Expand className="size-3.5" />
                View image
              </div>
              <figcaption className="absolute inset-x-0 bottom-0 px-4 py-3 text-xs text-background">
                {caption}
              </figcaption>
            </figure>

            <DialogContent className="max-h-[92vh] overflow-y-auto p-0">
              <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_20rem]">
                <div className="relative flex min-h-[20rem] items-center justify-center bg-black/20 p-4 sm:p-6">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={image.src}
                    alt={caption}
                    width={image.width}
                    height={image.height}
                    className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
                  />
                </div>
                <div className="border-t border-white/10 bg-white/4 p-6 lg:border-t-0 lg:border-l">
                  <DialogHeader>
                    <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-[#8fc63f]">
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
