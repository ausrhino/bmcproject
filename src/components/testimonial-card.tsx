import { Card, CardContent } from "@/components/ui/card";
import { MOTION } from "@/lib/motion";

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
    <Card className={`group h-full border-border bg-card shadow-lg shadow-overlay/20 ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10`}>
      <CardContent className="flex h-full flex-col justify-between gap-6">
        <p className="text-base text-card-foreground">
          <span
            aria-hidden
            className="mr-1 text-2xl leading-none text-highlight"
          >
            &ldquo;
          </span>
          {quote}
          <span aria-hidden className="text-highlight">
            &rdquo;
          </span>
        </p>
        <footer className="border-t border-border pt-4">
          <p className="text-sm font-semibold">{attribution}</p>
          <p className="mt-0.5 text-xs font-medium text-muted-foreground">
            {context}
          </p>
        </footer>
      </CardContent>
    </Card>
  );
}
