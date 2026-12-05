"use client";

import { useState } from "react";
import { Linkedin } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { ActionLink, linkVariants } from "@/components/ui/link";
import { LinkedInLink } from "@/components/linkedin-link";
import { PersonAvatar } from "@/components/person-avatar";
import { people, type Person } from "@/data/people";
import { cn } from "@/lib/utils";
import { MOTION } from "@/lib/motion";

/**
 * The contact page's leadership grid. The seven cards sit in the three-column
 * grid with the call tile above the third, and they never change: pressing a
 * card opens that leader's bio in a dialog over the page, so nothing in the
 * grid resizes, reflows or jumps at any breakpoint.
 *
 * The dialog is the shared primitive the galleries already use, so it arrives
 * with the focus trap, Escape, the restored focus on close and the inert
 * background that Radix provides. It is overridden to the page's light card
 * surface rather than the primitive's dark default, because a bio is reading
 * matter and the grid behind it is white.
 */
export function LeadershipGrid() {
  const [selected, setSelected] = useState<Person | null>(null);

  return (
    <>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {people.map((person) => (
          <Card
            key={person.slug}
            id={person.slug}
            className={`group relative h-full scroll-mt-28 gap-0 border-border py-0 ${MOTION} hover:-translate-y-1 hover:border-link hover:shadow-lg hover:shadow-primary/5 focus-within:border-link`}
          >
            {/* The whole card selects the person. This cover sits above the
                card's own content so every point inside the card reaches it,
                including the padding and the gaps between lines; the LinkedIn
                icon and the "Read bio" label are lifted above the cover so
                they keep their own actions. */}
            <button
              type="button"
              onClick={() => setSelected(person)}
              tabIndex={-1}
              aria-hidden
              className="absolute inset-0 z-0 cursor-pointer rounded-xl"
            />
            <CardContent className="flex h-full gap-4 p-5">
              <PersonAvatar name={person.name} className="size-11 text-base" />
              <div className="flex min-w-0 flex-1 flex-col">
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
                      id={`linkedin-${person.slug}`}
                      name={person.name}
                      href={person.linkedin}
                    />
                  ) : null}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {person.summary}
                </p>
                <button
                  type="button"
                  onClick={() => setSelected(person)}
                  aria-haspopup="dialog"
                  aria-label={`Read ${person.name}'s bio`}
                  className={cn(
                    linkVariants({ variant: "text" }),
                    "relative z-10 mt-auto self-start pt-3",
                  )}
                >
                  Read bio
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent
          surface="light"
          className="w-[min(92vw,42rem)] overflow-hidden p-0"
          aria-describedby={selected ? "leader-bio" : undefined}
        >
          {selected ? (
            <div className="flex flex-col">
              {/* Branded header: the teal band carries the identity, so the
                  card opens like a business card rather than a block of text.
                  The round close sits inside the band's own padding. */}
              <div className="dark relative bg-background px-7 pb-7 pt-8 sm:px-9">
                <div className="flex items-center gap-5 pr-14">
                  <PersonAvatar
                    name={selected.name}
                    className="size-16 shrink-0 text-xl ring-2 ring-foreground/15"
                  />
                  <div className="min-w-0">
                    <DialogTitle className="text-2xl text-foreground">
                      {selected.name}
                    </DialogTitle>
                    <p className="mt-1 text-sm font-medium text-link">
                      {selected.role}
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-7 py-7 sm:px-9">
                <DialogDescription
                  id="leader-bio"
                  className="text-base text-muted-foreground"
                >
                  {selected.bio}
                </DialogDescription>

                {selected.linkedin ? (
                  <div className="mt-7 border-t border-border pt-6">
                    <ActionLink
                      href={selected.linkedin}
                      variant="secondary"
                      newTab
                      className="gap-2"
                    >
                      <Linkedin aria-hidden className="size-4" />
                      Connect on LinkedIn
                    </ActionLink>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
