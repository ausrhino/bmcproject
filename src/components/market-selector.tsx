"use client";

import { Fragment, useEffect, useId, useReducer } from "react";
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
import { Photo } from "@/components/photo";
import { ActionLink } from "@/components/ui/link";
import { Container } from "@/components/container";
import { SectionHeading } from "@/components/section-heading";
import type { ImageAsset } from "@/data/image-assets";
import type { Market, MarketName, MarketSector } from "@/data/markets";
import {
  initialMarketState,
  marketReducer,
  type MarketEvent,
  type MarketState,
} from "@/lib/market-selection";
import { IMAGE_SIZES } from "@/lib/images";
import { MARKET_PANEL_CLASS, MARKET_PANEL_LINK_CLASS } from "@/lib/market-panel";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

const icons: Record<Market["icon"], LucideIcon> = {
  Wind,
  Zap,
  Droplets,
  FlaskConical,
  Flame,
  Building2,
  Trees,
};

/** How long the outgoing photograph sits under the incoming one while it fades in. */
const FADE_MS = 300;

/**
 * The three states a market pill can wear.
 *
 * The resting and pressed treatments are each one class string, so a change to
 * the pill's shape or its fill is a change in one place. The hover treatment is
 * a named export: the pills used to hover to a translucent wash with a cyan
 * label, which was the last surface wearing its own interaction colour. They now
 * read the same tokens as the outline button, so one hover language covers the
 * whole site — and the interaction suite asserts that against this constant
 * rather than against the markup below it.
 */
export const PILL_CLASS = {
  base: `group flex items-center gap-2.5 rounded-md border px-4 py-2.5 text-sm font-medium outline-none ${MOTION} focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background`,
  active:
    "border-pill-active bg-pill-active font-semibold text-pill-active-foreground shadow-md shadow-overlay/30",
  resting: "border-foreground/25 bg-background/60 text-foreground backdrop-blur-sm",
  hover:
    "hover:border-secondary-hover-border hover:bg-secondary-hover hover:text-secondary-hover-foreground hover:shadow-md hover:shadow-overlay/30",
} as const;

/**
 * The markets band. The seven pills are pressed buttons rather than links:
 * nothing here navigates, they narrow the sentence underneath to one sector
 * and swap the photograph behind the whole band. The section opens with no
 * sector chosen, which is why the accessible pattern is a labelled group of
 * toggle buttons with a polite live region, not tabs — the tabs pattern has no
 * unselected state.
 *
 * Hovering a pill previews its photograph without changing the words below;
 * pressing it pins the sector, revealing its line and recent work and keeping
 * its photograph once the pointer leaves the row. With nothing pinned, leaving
 * the row returns the band to its opening backdrop. The preview is decorative,
 * so keyboard visitors get the same photograph when they press the pill.
 *
 * The photograph sits at 30% over the deep-teal `.dark` surface, the same
 * treatment as the impact callout, so every sector image reads as a teal tint.
 * The outgoing photograph stays mounted beneath the incoming one so a preview
 * cross-fades instead of dipping to the teal base; reduced motion skips the fade.
 *
 * The rules live in `lib/market-selection.ts`: this component only dispatches
 * what the visitor did. What the band shows, including the photograph swap
 * that has to land in one commit to avoid a flash, is the reducer's state.
 */
export function MarketSelector({
  title,
  sectors,
  summary,
  backdrop,
}: {
  title: string;
  sectors: MarketSector[];
  summary: string;
  backdrop: ImageAsset;
}) {
  // The reducer reads each sector's photograph from this render. The backdrop
  // is stable; the key is the sector's name, and the image is what the band
  // shows and cross-fades between.
  const sectorImage = new Map<MarketName, ImageAsset>(
    sectors.map((market) => [market.name, market.image]),
  );
  const [state, dispatch] = useReducer(
    (current: MarketState<MarketName, ImageAsset>, event: MarketEvent<MarketName>) =>
      marketReducer(current, event, {
        backdrop,
        photoFor: (market) => sectorImage.get(market),
      }),
    backdrop,
    initialMarketState<MarketName, ImageAsset>,
  );
  const panelId = useId();
  const { pinned, shown, outgoing } = state;
  const sector = sectors.find((candidate) => candidate.name === pinned) ?? null;

  useEffect(() => {
    if (!outgoing) return;
    const timer = setTimeout(() => dispatch({ type: "settled" }), FADE_MS);
    return () => clearTimeout(timer);
  }, [outgoing]);

  return (
    <section
      id="markets"
      className="dark relative overflow-hidden border-y border-border bg-background pb-20 pt-14 text-foreground sm:pt-20"
    >
      <div aria-hidden className="absolute inset-0 opacity-30">
        {/* The outgoing photograph stays put while the incoming one fades over
            it, so sweeping along the pills cross-fades rather than flashing the
            teal base between sectors. */}
        {outgoing ? (
          <Photo
            key={outgoing.src}
            asset={outgoing}
            alt=""
            sizes={IMAGE_SIZES.hero}
            className="absolute inset-0 size-full object-cover object-center animate-out fade-out-0 duration-300 ease-in-out motion-reduce:animate-none motion-reduce:opacity-0"
          />
        ) : null}
        {/* The key remounts the photograph so a new preview always restarts the
            fade, even when it replaces one that is still arriving. */}
        <Photo
          key={shown.src}
          asset={shown}
          alt=""
          sizes={IMAGE_SIZES.hero}
          className="absolute inset-0 size-full object-cover object-center animate-in fade-in-0 duration-300 ease-in-out motion-reduce:animate-none"
        />
      </div>
      {/* A light teal wash pulls every sector photograph toward the brand tint,
          so bright skies and hi-vis orange still belong to the same band. */}
      <div aria-hidden className="absolute inset-0 bg-background/25" />

      <Container className="relative">
        <SectionHeading title={title} align="center" />

        <div
          role="group"
          aria-label="Choose a market"
          onPointerLeave={() => dispatch({ type: "leave" })}
          onKeyDown={(event) => {
            // Escape belongs to the row; handles pressed from the panel's links
            // must not unmount the link under the cursor.
            if (event.key === "Escape" && pinned) dispatch({ type: "escape" });
          }}
          className="mt-10 flex flex-wrap justify-center gap-3"
        >
          {sectors.map((market) => {
            const Icon = icons[market.icon];
            const isActive = market.name === pinned;

            return (
              <button
                key={market.name}
                type="button"
                aria-pressed={isActive}
                aria-controls={panelId}
                onPointerEnter={(event) =>
                  // Touch fires pointerenter just before the press, so the
                  // preview is gated on pointers that can actually hover.
                  dispatch({
                    type: "preview",
                    market: market.name,
                    hoverable: event.pointerType === "mouse",
                  })
                }
                onClick={() =>
                  dispatch({ type: "press", market: isActive ? null : market.name })
                }
                className={cn(
                  PILL_CLASS.base,
                  isActive
                    ? PILL_CLASS.active
                    : cn(PILL_CLASS.resting, PILL_CLASS.hover),
                )}
              >
                <Icon
                  aria-hidden
                  className={cn(
                    "size-4",
                    isActive
                      ? "text-pill-active-foreground"
                      : "text-link group-hover:text-secondary-hover-foreground",
                  )}
                />
                {market.name}
              </button>
            );
          })}
        </div>

        {/* At desktop the panel reserves the height of its tallest state — Power,
            whose sector line and three project links run to about 130 px — plus
            the card's own padding, so pressing a pill swaps the words without
            resizing the band. */}
        <div
          id={panelId}
          aria-live="polite"
          className="mx-auto mt-8 max-w-3xl text-center lg:min-h-[11rem]"
        >
          {sector ? (
            /* A light card on the photograph. The panel tokens are declared once
               in :root and inherit into .dark, so this surface stays light while
               everything around it inverts (ADR 0006). */
              <div className={MARKET_PANEL_CLASS}>
              <h3 className="text-base font-bold tracking-tight">
                {sector.name}
              </h3>
              <p className="mx-auto mt-2 max-w-2xl text-sm font-medium text-panel-muted-foreground">
                {sector.line}
              </p>
              {sector.proof.length > 0 ? (
                <p className="mx-auto mt-4 flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-sm font-medium text-panel-muted-foreground">
                  <span className="text-xs font-semibold text-panel-foreground">
                    Recent work
                  </span>
                  {sector.proof.map((item, index) => (
                    <Fragment key={item.href}>
                      {index > 0 ? (
                        <span
                          aria-hidden
                          className="text-panel-muted-foreground/50"
                        >
                          ·
                        </span>
                      ) : null}
                      <ActionLink href={item.href} className={MARKET_PANEL_LINK_CLASS}>
                        {item.title}
                        <span className="sr-only">, {item.client}</span>
                      </ActionLink>
                    </Fragment>
                  ))}
                </p>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">{summary}</p>
          )}
        </div>
      </Container>
    </section>
  );
}
