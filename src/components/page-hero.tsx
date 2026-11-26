import { Container } from "@/components/container";
import { Eyebrow } from "@/components/eyebrow";

/** Dark-wrapper hero for interior pages, with photography under a teal wash. */
export function PageHero({
  index,
  eyebrow,
  title,
  lead,
  image,
  children,
}: {
  index?: string;
  eyebrow: string;
  title: string;
  lead?: string;
  image?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="dark relative overflow-hidden bg-background text-foreground">
      {image ? (
        <>
          <div
            aria-hidden
            className="absolute inset-0 bg-cover bg-center"
            style={{ backgroundImage: `url(${image})` }}
          />
          <div
            aria-hidden
            className="absolute inset-0 bg-linear-to-b from-background from-0% via-background/95 via-70% to-transparent lg:bg-linear-to-r lg:from-background lg:from-0% lg:via-background/90 lg:via-70% lg:to-transparent"
          />
        </>
      ) : (
        <div aria-hidden className="absolute inset-0 bg-blueprint opacity-60" />
      )}
      <Container className="relative py-20 sm:py-28">
        <Eyebrow index={index}>{eyebrow}</Eyebrow>
        <h1 className="mt-5 max-w-2xl text-4xl font-semibold tracking-tight text-balance sm:text-5xl xl:max-w-3xl">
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
