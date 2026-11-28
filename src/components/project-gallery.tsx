"use client";

import { useState } from "react";
import { Expand, MapPin } from "lucide-react";
import { Photo } from "@/components/photo";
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
import { brandMark } from "@/data/brand";
import { projectAnchor, type Project } from "@/data/projects";
import { IMAGE_SIZES } from "@/lib/images";

export function ProjectGallery({ projects }: { projects: Project[] }) {
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  return (
    <>
      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => {
          const label = `${project.client}: ${project.title}`;

          return (
            <Dialog
              key={`${project.client}-${project.title}`}
              open={activeProject?.title === project.title}
              onOpenChange={(open) => setActiveProject(open ? project : null)}
            >
              <Card
                id={projectAnchor(project.title)}
                className="group gap-0 overflow-hidden border-border py-0 transition-all duration-300 ease-in-out hover:-translate-y-1 hover:border-link hover:shadow-xl hover:shadow-primary/10"
              >
                <div className="relative h-44 overflow-hidden">
                  <DialogTrigger asChild>
                    <button
                      type="button"
                      className="absolute inset-0 z-10 cursor-zoom-in rounded-md outline-none transition-all duration-300 ease-in-out focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
                      aria-label={`Open image for ${label}`}
                    >
                      <span className="sr-only">{`Open image for ${label}`}</span>
                    </button>
                  </DialogTrigger>
                  <Photo
                    asset={project.image}
                    alt={project.image.alt ?? ""}
                    sizes={IMAGE_SIZES.tile}
                    className="size-full object-cover transition-all duration-300 ease-in-out group-hover:scale-105"
                  />
                  <div className="image-caption-scrim pointer-events-none absolute inset-x-0 bottom-0 h-24" />
                  <Badge className="absolute left-3 top-3">
                    {project.market}
                  </Badge>
                  <Photo
                    asset={brandMark}
                    alt=""
                    transform={false}
                    className="pointer-events-none absolute right-3 bottom-3 h-10 w-auto drop-shadow-lg"
                  />
                  <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-2 rounded-full border border-overlay-foreground/25 bg-overlay/85 px-3 py-1.5 text-xs font-medium text-overlay-foreground backdrop-blur-sm">
                    <Expand className="size-3.5" />
                    View image
                  </div>
                </div>
                <CardContent className="flex flex-1 flex-col p-6">
                  <p className="text-xs font-medium text-link">
                    {project.client}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold leading-snug tracking-tight">
                    {project.title}
                  </h3>
                  <p className="mt-2.5 flex-1 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
                    <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <MapPin className="size-3.5" />
                      {project.location}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {project.period}
                    </p>
                  </div>
                </CardContent>
              </Card>

              <DialogContent className="max-h-[92vh] overflow-y-auto p-0">
                <div className="grid gap-0 lg:grid-cols-[minmax(0,1fr)_22rem]">
                  <div className="relative flex min-h-[20rem] items-center justify-center bg-muted p-4 sm:p-6">
                    <div className="relative">
                      <Photo
                        asset={project.image}
                        alt={project.image.alt ?? ""}
                        sizes={IMAGE_SIZES.lightbox}
                        className="max-h-[72vh] w-auto max-w-full rounded-xl object-contain"
                      />
                      <Photo
                        asset={brandMark}
                        alt=""
                        transform={false}
                        className="pointer-events-none absolute right-4 top-4 h-10 w-auto drop-shadow-lg"
                      />
                    </div>
                  </div>
                  <div className="border-t border-border bg-card/50 p-6 lg:border-t-0 lg:border-l">
                    <DialogHeader>
                      <p className="text-xs font-medium text-link">
                        {project.client}
                      </p>
                      <DialogTitle>{project.title}</DialogTitle>
                      <DialogDescription>{project.description}</DialogDescription>
                    </DialogHeader>

                    <div className="mt-6 space-y-4 border-t border-border pt-5 text-sm text-foreground">
                      <div className="flex items-center justify-between gap-4">
                        <span className="text-xs text-muted-foreground">
                          Market
                        </span>
                        <Badge className="bg-secondary text-secondary-foreground hover:bg-secondary">
                          {project.market}
                        </Badge>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-xs text-muted-foreground">
                          Location
                        </span>
                        <span className="text-right">{project.location}</span>
                      </div>
                      <div className="flex items-start justify-between gap-4">
                        <span className="text-xs text-muted-foreground">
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
