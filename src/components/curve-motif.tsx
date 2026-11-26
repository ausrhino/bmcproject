import { cn } from "@/lib/utils";

/**
 * The green curve from the logo mark, extracted from
 * `.docs/asset-review/website-ready-assets/assets/brand/logos/bmc-group-logo-primary.eps`
 * (the green fill, CMYK 45/0/100/25) and translated so the viewBox starts at
 * the curve's own top-left. It is one filled path, not a redrawn shape.
 *
 * Inline SVG rather than an image asset: it is a single-colour decorative glyph
 * used at 16–24 px in many places, it has to take its colour from a semantic
 * token (`currentColor`), and inlining keeps it out of the request path and in
 * the server-rendered HTML. It is always decorative, so it never enters the
 * accessibility tree or the tab order.
 */
export function CurveMotif({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      focusable="false"
      viewBox="0 0 212.16 180.82"
      className={cn("h-4 w-auto shrink-0 text-link", className)}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fill="currentColor"
        d="M0.551 155.106C212.161 180.813 160.84 111.805 114.219 84.551C199.836 112.02 176.762 40.547 119.356 0.172C119.11 0 118.766 0.012 118.586 0.238C118.399 0.469 118.481 0.789 118.672 1.012C144.34 31.039 168.778 88.696 76.75 73.973C76.453 73.922 76.145 74.012 76.039 74.293C75.957 74.555 76.105 74.817 76.34 74.957C106.461 93.231 188.766 147.981 0.613 154.032C0.32 154.043 0.035 154.246 0.008 154.555C0 154.836 0.25 155.078 0.551 155.106Z"
      />
    </svg>
  );
}
