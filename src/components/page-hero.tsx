import { Container } from "@/components/container";
import { Photo } from "@/components/photo";
import { imageAsset } from "@/data/image-assets";
import { HERO_PHOTO_MEDIA, IMAGE_SIZES } from "@/lib/images";

/**
 * Dark-wrapper hero for interior pages, with photography under a deep-teal wash.
 *
 * The photograph is the LCP candidate on these pages, so it renders through the
 * shared photo primitive: `priority` for the preload and fetch priority, and the
 * width ladder rather than one full-size file. A CSS `background-image` here
 * would look identical and quietly skip both, which is why `src/lib/images.test.ts`
 * fails the suite on an asset URL in a background image.
 *
 * Below `md` the wash has already taken the photograph, so it is gated out of
 * the markup rather than hidden after the fact: the band is the deep-teal
 * background on its own, and a phone spends no bytes on it.
 */
export function PageHero({
  title,
  lead,
  image,
  children,
}: {
  title: string;
  lead?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="dark relative overflow-hidden bg-background text-foreground">
      {image ? (
        <>
          <Photo
            asset={imageAsset(image)}
            alt=""
            sizes={IMAGE_SIZES.hero}
            priority
            media={HERO_PHOTO_MEDIA}
            className="absolute inset-0 size-full object-cover object-center max-md:hidden"
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-background from-0% via-background/95 via-70% to-transparent lg:bg-linear-to-r lg:from-background lg:from-0% lg:via-background/90 lg:via-70% lg:to-transparent"
          />
        </>
      ) : (
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-60" />
      )}
      <Container className="relative pb-14 pt-14 sm:pb-16 sm:pt-20">
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl xl:max-w-3xl">
          {title}
        </h1>
        {lead ? (
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            {lead}
          </p>
        ) : null}
        {children}
      </Container>
    </section>
  );
}
