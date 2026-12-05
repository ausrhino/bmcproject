import type { Metadata } from "next";
import { site } from "../data/site.ts";
import { markdownPath } from "./markdown.ts";
import { openGraphSocialImage, twitterSocialImage } from "./social-image.ts";
import { absoluteSiteUrl, allowIndexing, siteUrl } from "./site-config.ts";

type PageMetadataInput = {
  description: string;
  path: string;
  title?: string;
};

/**
 * The canonical a page advertises: its own path when the build has a public
 * origin to resolve it against, and nothing otherwise. Kept pure and free of
 * `@/` aliases so `node --test` can import this module and assert the decision
 * directly; the old guard only grepped the page for a `path:` declaration.
 */
export function canonicalPath(path: string, indexableWithSiteUrl: boolean): string | null {
  return indexableWithSiteUrl ? path : null;
}

export function buildPageMetadata({
  description,
  path,
  title,
}: PageMetadataInput): Metadata {
  const pageTitle = title ? `${title} | ${site.name}` : site.fullName;
  const canUsePublicOrigin = allowIndexing && siteUrl !== null;
  const canonicalUrl = canonicalPath(path, canUsePublicOrigin) ?? undefined;
  const openGraphUrl = canUsePublicOrigin ? absoluteSiteUrl(path) ?? undefined : undefined;

  return {
    ...(title ? { title } : {}),
    description,
    // The markdown companion of this page, advertised with the link relation
    // the llmstxt.org proposal names. `alternates.types` emits
    // `<link rel="alternate" type="text/markdown" href="…">`, which is what an
    // agent looks for. The file exists only on an indexable build, so the link
    // does too.
    alternates: canonicalUrl
      ? {
          canonical: canonicalUrl,
          types: {
            "text/markdown": absoluteSiteUrl(markdownPath(path)) ?? markdownPath(path),
          },
        }
      : undefined,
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
