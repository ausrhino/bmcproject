"use client";

import { Fragment, useId, useState } from "react";
import {
  Building2,
  Droplets,
  FlaskConical,
  Flame,
  Trees,
  Wind,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { ActionLink } from "@/components/ui/link";
import type { Market } from "@/data/markets";
import { cn } from "@/lib/utils";

const icons: Record<Market["icon"], LucideIcon> = {
  Wind,
  Zap,
  Droplets,
  FlaskConical,
  Flame,
  Building2,
  Trees,
};

export type MarketProof = {
  client: string;
  title: string;
  href: string;
};

export type MarketSector = {
  name: string;
  icon: Market["icon"];
  line: string;
  proof: MarketProof[];
};

/**
 * The markets strip. The seven pills are pressed buttons rather than links:
 * nothing here navigates, they narrow the sentence underneath to one sector.
 * The section opens with no sector chosen, which is why the accessible pattern
 * is a labelled group of toggle buttons with a polite live region, not tabs —
 * the tabs pattern has no unselected state.
 */
export function MarketSelector({
  sectors,
  summary,
}: {
  sectors: MarketSector[];
  summary: string;
}) {
  const [active, setActive] = useState<string | null>(null);
  const panelId = useId();
  const sector = sectors.find((candidate) => candidate.name === active) ?? null;

  return (
    <>
      <div
        role="group"
        aria-label="Choose a market"
        onKeyDown={(event) => {
          // Escape belongs to the row; handles pressed from the panel's links
          // must not unmount the link under the cursor.
          if (event.key === "Escape" && active) setActive(null);
        }}
        className="mt-10 flex flex-wrap justify-center gap-3"
      >
        {sectors.map((market) => {
          const Icon = icons[market.icon];
          const isActive = market.name === active;

          return (
            <button
              key={market.name}
              type="button"
              aria-pressed={isActive}
              aria-controls={panelId}
              onClick={() => setActive(isActive ? null : market.name)}
              className={cn(
                "flex items-center gap-2.5 rounded-md border px-4 py-2.5 text-sm font-medium outline-none transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-card",
                isActive
                  ? "border-link bg-secondary text-link shadow-md shadow-primary/5"
                  : "border-border bg-background text-foreground hover:border-link hover:text-link hover:shadow-md hover:shadow-primary/5",
              )}
            >
              <Icon aria-hidden className="size-4 text-link" />
              {market.name}
            </button>
          );
        })}
      </div>

      <div
        id={panelId}
        aria-live="polite"
        className="mx-auto mt-8 max-w-3xl text-center"
      >
        {sector ? (
          <>
            <h3 className="text-base font-semibold tracking-tight">
              {sector.name}
            </h3>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted-foreground">
              {sector.line}
            </p>
            {sector.proof.length > 0 ? (
              <p className="mx-auto mt-4 flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-sm text-muted-foreground">
                <span className="text-xs font-medium text-foreground">
                  Recent work
                </span>
                {sector.proof.map((item, index) => (
                  <Fragment key={item.href}>
                    {index > 0 ? (
                      <span aria-hidden className="text-border">
                        ·
                      </span>
                    ) : null}
                    <ActionLink href={item.href}>
                      {item.title}
                      <span className="sr-only"> — {item.client}</span>
                    </ActionLink>
                  </Fragment>
                ))}
              </p>
            ) : null}
          </>
        ) : (
          <p className="text-sm text-muted-foreground">{summary}</p>
        )}
      </div>
    </>
  );
}
