import type { Metadata } from "next";
import { site } from "@/data/site";
import { openGraphSocialImage, twitterSocialImage } from "@/lib/social-image";
import { absoluteSiteUrl, allowIndexing, siteUrl } from "@/lib/site-config";

type PageMetadataInput = {
  description: string;
  path: string;
  title?: string;
};

export function buildPageMetadata({
  description,
  path,
  title,
}: PageMetadataInput): Metadata {
  const pageTitle = title ? `${title} | ${site.name}` : site.fullName;
  const canUsePublicOrigin = allowIndexing && siteUrl !== null;
  const canonicalUrl = canUsePublicOrigin ? path : undefined;
  const openGraphUrl = canUsePublicOrigin ? absoluteSiteUrl(path) ?? undefined : undefined;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: canonicalUrl ? { canonical: canonicalUrl } : undefined,
    openGraph: {
      type: "website",
      title: pageTitle,
      description,
      url: openGraphUrl,
      siteName: site.name,
      images: openGraphSocialImage(),
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description,
      images: twitterSocialImage(),
    },
    robots: allowIndexing ? undefined : { index: false, follow: false },
  };
}
