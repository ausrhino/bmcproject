"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { LinkedInLink } from "@/components/linkedin-link";
import { PersonAvatar } from "@/components/person-avatar";
import { people } from "@/data/people";
import { cn } from "@/lib/utils";

/** Where the pointer pressed, so a fold is re-measured against it. */
type Press = { anchor: HTMLElement; top: number };

/**
 * The contact page's leadership grid. The seven cards sit in the three-column
 * grid with the call tile above the third. Pressing anywhere on a card lifts
 * that leader into a featured card spanning the full grid above the others —
 * their name moves up and their bio opens out — while the remaining six close
 * ranks beneath. The Close control folds the bio away and drops them back into
 * the stack, under the pointer that closed them.
 *
 * The page holds the pressed card still across the fold: the card's own
 * position is what the visitor is looking at, so that is what is preserved
 * rather than the section's top.
 */
export function LeadershipGrid() {
  const [expandedSlug, setExpandedSlug] = useState<string | null>(null);
  const cardRefs = useRef(new Map<string, HTMLDivElement>());
  /** The card the visitor last pressed; measured across the next fold. */
  const pressRef = useRef<Press | null>(null);
  const scrollFrame = useRef(0);

  const expanded =
    people.find((person) => person.slug === expandedSlug) ?? null;
  const listed = expanded
    ? people.filter((person) => person.slug !== expanded.slug)
    : people;

  // Wait two frames before scrolling: one for the new layout, one for the
  // browser to have settled the resulting scroll position.
  function settle(scroll: number) {
    cancelAnimationFrame(scrollFrame.current);
    scrollFrame.current = requestAnimationFrame(() =>
      requestAnimationFrame(() => window.scrollBy({ top: scroll })),
    );
  }

  useLayoutEffect(() => {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press) return;
    const delta = press.anchor.getBoundingClientRect().top - press.top;
    if (Math.abs(delta) > 1) settle(delta);
    // After a close, put the keyboard back on the card it was pressed from.
    if (!expanded) press.anchor.focus({ preventScroll: true });
  }, [expanded]);

  useEffect(() => () => cancelAnimationFrame(scrollFrame.current), []);

  const open = (slug: string) => {
    const anchor = cardRefs.current.get(slug);
    if (anchor) {
      pressRef.current = { anchor, top: anchor.getBoundingClientRect().top };
    }
    setExpandedSlug(slug);
  };

  const close = () => {
    const anchor = cardRefs.current.get(expandedSlug ?? "");
    if (anchor) {
      pressRef.current = { anchor, top: anchor.getBoundingClientRect().top };
    }
    setExpandedSlug(null);
  };

  return (
    <div className="mt-10">
      <div
        className={cn(
          "grid transition-all duration-300 ease-in-out motion-reduce:transition-none",
          expanded ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <div className="pb-4">
            {expanded ? (
              <section
                aria-label={`${expanded.name}, ${expanded.role}`}
                className="rounded-xl border border-link bg-card text-card-foreground shadow-lg shadow-primary/5 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300"
              >
                <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:gap-5 sm:p-6">
                  <PersonAvatar
                    name={expanded.name}
                    className="size-16 text-xl"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-xl font-semibold tracking-tight">
                          {expanded.name}
                        </h3>
                        <p className="text-xs font-medium text-link">
                          {expanded.role}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {expanded.linkedin ? (
                          <LinkedInLink
                            name={expanded.name}
                            href={expanded.linkedin}
                          />
                        ) : null}
                        <button
                          type="button"
                          onClick={close}
                          aria-label={`Close ${expanded.name}'s bio`}
                          className="inline-flex h-9 items-center gap-2 rounded-md border border-border px-3 text-sm font-medium text-muted-foreground outline-none transition-all duration-300 ease-in-out hover:border-link hover:text-link focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                        >
                          Close
                          <span aria-hidden className="text-base leading-none">
                            ×
                          </span>
                        </button>
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground">
                      {expanded.bio}
                    </p>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {listed.map((person) => {
          const linkedinId = `linkedin-${person.slug}`;
          return (
            <Card
              key={person.slug}
              ref={(node: HTMLDivElement | null) => {
                if (node) cardRefs.current.set(person.slug, node);
                else cardRefs.current.delete(person.slug);
              }}
              id={person.slug}
              className="group relative h-full scroll-mt-28 gap-0 border-border py-0 transition-all duration-300 ease-in-out motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300 hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5 focus-within:border-link"
            >
              {/* The whole card selects the person. This cover sits above the
                  card's own content so every point inside the card reaches it,
                  including the padding and the gaps between lines; the LinkedIn
                  icon and its new-tab hint are lifted above the cover so they
                  keep pointing at the profile. */}
              <button
                type="button"
                onClick={() => open(person.slug)}
                aria-expanded={false}
                aria-controls={person.slug}
                aria-label={`Read ${person.name}'s bio`}
                className="absolute inset-0 z-0 cursor-pointer rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              />
              <CardContent className="flex h-full gap-4 p-5">
                <PersonAvatar
                  name={person.name}
                  className="size-11 text-base"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-semibold tracking-tight">
                        {person.name}
                      </h3>
                      <p className="text-xs font-medium text-link">
                        {person.role}
                      </p>
                    </div>
                    {person.linkedin ? (
                      <LinkedInLink
                        id={linkedinId}
                        name={person.name}
                        href={person.linkedin}
                      />
                    ) : null}
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {person.summary}
                  </p>
                  <p
                    aria-hidden
                    className="pointer-events-none relative z-10 mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-link"
                  >
                    Read bio
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
