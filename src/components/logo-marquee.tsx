import { Photo } from "@/components/photo";
import { customerLogos } from "@/data/site";
import { MOTION } from "@/lib/motion";

export function LogoMarquee() {
  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Customer logos"
      tabIndex={0}
      className="pause-on-hover relative overflow-hidden border-y border-border bg-card py-8 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-card to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-card to-transparent"
      />
      <div className="logo-marquee-track flex w-max items-center gap-16 pr-16">
        {[...customerLogos, ...customerLogos].map((logo, i) => (
          /* each logo renders as committed: a transform would add a quota entry
             for no visible gain on artwork this small. */
          <Photo
            key={`${logo.name}-${i}`}
            asset={logo.image}
            transform={false}
            alt={logo.image.alt ?? `${logo.name} logo`}
            ariaHidden={i >= customerLogos.length}
            className={`h-9 w-auto max-w-32 object-contain opacity-60 grayscale ${MOTION} hover:opacity-100 hover:grayscale-0`}
          />
        ))}
      </div>
    </div>
  );
}
