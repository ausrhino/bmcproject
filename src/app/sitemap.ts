import type { MetadataRoute } from "next";
import { capabilities } from "@/data/capabilities";
import { absoluteSiteUrl, allowIndexing } from "@/lib/site-config";

export const dynamic = "force-static";

const staticRoutes = [
  "/",
  "/about/",
  "/careers/",
  "/community/",
  "/contact/",
  "/how-we-work/",
  "/people/",
  "/privacy/",
  "/projects/",
];

export default function sitemap(): MetadataRoute.Sitemap {
  if (!allowIndexing) return [];

  const lastModified = new Date();

  return [
    ...staticRoutes.map((route) => ({
      url: absoluteSiteUrl(route) ?? route,
      lastModified,
    })),
    ...capabilities.map((capability) => ({
      url:
        absoluteSiteUrl(`/capabilities/${capability.slug}/`) ??
        `/capabilities/${capability.slug}/`,
      lastModified,
    })),
  ];
}
