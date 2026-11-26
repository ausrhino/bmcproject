import { customerLogos } from "@/data/site";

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
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            key={`${logo.name}-${i}`}
            src={logo.image.src}
            alt={i < customerLogos.length ? logo.name : ""}
            aria-hidden={i >= customerLogos.length}
            width={logo.image.width}
            height={logo.image.height}
            className="h-9 w-auto max-w-32 object-contain opacity-60 grayscale transition-all duration-300 ease-in-out hover:opacity-100 hover:grayscale-0"
            loading="lazy"
          />
        ))}
      </div>
    </div>
  );
}
