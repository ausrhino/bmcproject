import type { MetadataRoute } from "next";
import { buildRobots } from "@/lib/robots";
import { allowIndexing, siteUrl } from "@/lib/site-config";

export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return buildRobots({ allowIndexing, siteUrl });
}
