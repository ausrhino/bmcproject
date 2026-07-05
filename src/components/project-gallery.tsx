"use client";

import { useState } from "react";
import { Expand, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Project } from "@/data/projects";

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const label = `${project.client} — ${project.title}`;

          return (
            <Dialog
              key={`${project.client}-${project.title}`}
              open={activeProject?.title === project.title}
              onOpenChange={(open) => setActiveProject(open ? project : null)}
            >
              <Card className="group gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10">
                <div className="relative h-44 overflow-hidden">
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="absolute inset-0 z-10 cursor-zoom-in focus:outline-hidden focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-card"
                      aria-label={`Open image for ${label}`}
                    >
                      <span className="sr-only">{`Open image for ${label}`}</span>
                    </button>
                  </DialogTrigger>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={project.image.src}
                    alt={project.image.alt ?? label}
                    width={project.image.width}
                    height={project.image.height}
                    className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-t from-foreground/70 via-foreground/20 to-transparent" />
                  <Badge className="absolute left-3 top-3 font-mono text-[0.6rem] uppercase tracking-[0.14em]">
                    {project.market}
                  </Badge>
                  <div className="pointer-events-none absolute right-3 bottom-3 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[0.65rem] font-medium tracking-[0.14em] text-white uppercase backdrop-blur-sm">
                    <Expand className="size-3.5" />
                    View image
                  </div>
                </div>
                <CardContent className="flex flex-1 flex-col p-6">
                  <p className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-primary">
                    {project.client}
                  </p>
                  <h3 className="mt-2 font-display text-lg font-semibold leading-snug tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {project.location}
                    </p>
                    <p className="font-mono text-[0.65rem] uppercase tracking-[0.14em] text-muted-foreground">
                      {project.period}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <DialogContent className="overflow-hidden p-0">
                <div className="grid max-h-[92vh] gap-0 lg:grid-cols-[minmax(0,1fr)_22rem]">
                  <div className="relative flex min-h-[20rem] items-center justify-center bg-black/20 p-4 sm:p-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={project.image.src}
                      alt={project.image.alt ?? label}
                      width={project.image.width}
                      height={project.image.height}
                      className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
                    />
                  </div>
                  <div className="border-t border-white/10 bg-white/4 p-6 lg:border-t-0 lg:border-l">
                    <DialogHeader>
                      <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-[#8fc63f]">
                        {project.client}
                      </p>
                      <DialogTitle>{project.title}</DialogTitle>
                      <DialogDescription>{project.description}</DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 space-y-4 border-t border-white/10 pt-5 text-sm text-white/78">
                      <div className="flex items-center justify-between gap-4">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/48">
                          Market
                        </span>
                        <Badge className="bg-white/10 text-white hover:bg-white/10">
                          {project.market}
                        </Badge>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/48">
                          Location
                        </span>
                        <span className="text-right">{project.location}</span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-white/48">
                          Period
                        </span>
                        <span className="text-right">{project.period}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          );
        })}
      </div>
    </>
  );
}
