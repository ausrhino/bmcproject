import { Card, CardContent } from "@/components/ui/card";

export function TestimonialCard({
  quote,
  attribution,
  context,
}: {
  quote: string;
  attribution: string;
  context: string;
}) {
  return (
    <Card className="group h-full border-border bg-card transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <CardContent className="flex h-full flex-col justify-between gap-6">
        <p className="text-base leading-relaxed text-card-foreground">
          <span
            aria-hidden
            className="mr-1 font-display text-2xl leading-none text-highlight"
          >
            &ldquo;
          </span>
          {quote}
          <span aria-hidden className="font-display text-highlight">
            &rdquo;
          </span>
        </p>
        <footer className="border-t border-border pt-4">
          <p className="font-display text-sm font-semibold">{attribution}</p>
          <p className="mt-0.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
            {context}
          </p>
        </footer>
      </CardContent>
    </Card>
  );
}
