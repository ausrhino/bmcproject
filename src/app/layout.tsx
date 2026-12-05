import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { PhotoFailureRecovery } from "@/components/photo-failure-recovery";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";
import { imageBaseUrl } from "@/lib/images";
import {
  allowIndexing,
  mainContentId,
  siteUrl,
} from "@/lib/site-config";
import { buildSiteSchemas } from "@/lib/structured-data";
import { MOTION } from "@/lib/motion";
// @ts-ignore: Global CSS import is handled by Next.js
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

/**
 * Shell metadata only. Each page owns its title, description, canonical and
 * social card through `buildPageMetadata`; a sitewide `openGraph` or `twitter`
 * here would give the not-found route the home page's identity and URL.
 */
export const metadata: Metadata = {
  title: {
    default: "BMC Maintenance & Construction Services | A Monadelphous business",
    template: "%s | BMC",
  },
  description: site.description,
  metadataBase: allowIndexing ? siteUrl ?? undefined : undefined,
  appleWebApp: {
    title: site.name,
    capable: true,
    statusBarStyle: "default",
  },
  robots: allowIndexing
    ? undefined
    : {
        index: false,
        follow: false,
        nocache: true,
        googleBot: {
          index: false,
          follow: false,
          noimageindex: true,
        },
      },
};

export const viewport: Viewport = {
  themeColor: "#00788A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteSchemas = buildSiteSchemas({ allowIndexing, siteUrl, site });

  return (
    <html lang="en">
      <head>
        {/* Release builds serve every photograph from the image host, a second
            origin, so the LCP preload would otherwise wait on DNS and TLS
            there. The hint is emitted only when a host is configured; the
            preview build is same-origin and has nothing to connect to. */}
        {imageBaseUrl ? (
          <link rel="preconnect" href={imageBaseUrl} crossOrigin="anonymous" />
        ) : null}
      </head>
      <body
        className={`${instrumentSans.variable} font-sans antialiased`}
      >
        {siteSchemas.map((schema) => (
          <script
            key={String(schema["@type"])}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
          />
        ))}
        <a
          href={`#${mainContentId}`}
          className={`sr-only ${MOTION} focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-md focus-visible:bg-background focus-visible:px-4 focus-visible:py-3 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-foreground focus-visible:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring`}
        >
          Skip to main content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
        {/* One instance for the whole page: a photograph whose transformed
            rendition fails falls back to its committed file rather than sitting
            on the browser's broken-image placeholder. See `photo.tsx`. */}
        <PhotoFailureRecovery />
      </body>
    </html>
  );
}
