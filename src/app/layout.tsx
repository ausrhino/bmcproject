import type { Metadata, Viewport } from "next";
import { Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { contact } from "@/data/contact";
import { site } from "@/data/site";
import { openGraphSocialImage, twitterSocialImage } from "@/lib/social-image";
import {
  absoluteSiteUrl,
  allowIndexing,
  mainContentId,
  siteUrl,
} from "@/lib/site-config";
// @ts-ignore: Global CSS import is handled by Next.js
import "./globals.css";

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: {
    default: "BMC — Maintenance & Construction Services | A Monadelphous Business",
    template: "%s | BMC",
  },
  description: site.description,
  metadataBase: allowIndexing ? siteUrl ?? undefined : undefined,
  alternates: allowIndexing ? { canonical: "/" } : undefined,
  appleWebApp: {
    title: site.name,
    capable: true,
    statusBarStyle: "default",
  },
  openGraph: {
    type: "website",
    title: site.fullName,
    description: site.description,
    siteName: site.name,
    url: allowIndexing ? absoluteSiteUrl("/") ?? undefined : undefined,
    images: openGraphSocialImage(),
  },
  twitter: {
    card: "summary_large_image",
    title: site.fullName,
    description: site.description,
    images: twitterSocialImage(),
  },
  robots: allowIndexing
    ? {
        index: true,
        follow: true,
      }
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
  const organizationSchema = allowIndexing && siteUrl
    ? {
        "@context": "https://schema.org",
        "@type": "Organization",
        name: site.name,
        legalName: contact.legalEntity,
        description: site.description,
        url: siteUrl.toString(),
        logo: absoluteSiteUrl("/icon.png"),
        sameAs: [contact.linkedin],
      }
    : null;

  const websiteSchema = allowIndexing && siteUrl
    ? {
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: site.name,
        description: site.description,
        url: siteUrl.toString(),
      }
    : null;

  return (
    <html lang="en">
      <body
        className={`${instrumentSans.variable} font-sans antialiased`}
      >
        {organizationSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
          />
        ) : null}
        {websiteSchema ? (
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
          />
        ) : null}
        <a
          href={`#${mainContentId}`}
          className="sr-only transition-all duration-300 ease-in-out focus-visible:not-sr-only focus-visible:fixed focus-visible:left-4 focus-visible:top-4 focus-visible:z-[100] focus-visible:rounded-md focus-visible:bg-background focus-visible:px-4 focus-visible:py-3 focus-visible:text-sm focus-visible:font-semibold focus-visible:text-foreground focus-visible:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Skip to main content
        </a>
        <SiteHeader />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
