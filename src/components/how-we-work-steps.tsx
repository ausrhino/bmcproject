import { howWeWork } from "@/data/site";
import { MOTION } from "@/lib/motion";

/**
 * The five-step delivery grid: one card per step, divided by the page's own
 * border colour through the `gap-px` grid, closing on a raised border and
 * radius.
 *
 * The grid lived byte-for-byte in two pages, home and how-we-work, so a change
 * to a step's treatment had to be made twice or the two pages drifted. The
 * steps themselves stay in `data/site.ts`; this module only holds the layout.
 *
 * The steps carry no printed number (numbering is retired), so each opens on
 * its `h3` under the section's `h2`. The grid is laid out wider than the card
 * grids around it, because five narrow cards do not fit the three-column
 * rhythm.
 */
const STEP_GRID_CLASS =
  "mt-12 grid gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-2 lg:grid-cols-5";

export function HowWeWorkSteps() {
  return (
    <div className={STEP_GRID_CLASS}>
      {howWeWork.map((step) => (
        <div key={step.title} className={`group bg-card p-6 ${MOTION} hover:bg-accent`}>
          <h3 className="text-base font-semibold tracking-tight">
            {step.title}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">{step.copy}</p>
        </div>
      ))}
    </div>
  );
}
