import type { Metadata, Viewport } from "next";
import { Archivo, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import { SiteAccessGate } from "@/components/site-access-gate";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { site } from "@/data/site";
import {
  absoluteSiteUrl,
  allowIndexing,
  mainContentId,
  siteGateEnabled,
  siteGatePassword,
  siteUrl,
} from "@/lib/site-config";
// @ts-ignore: Global CSS import is handled by Next.js
import "./globals.css";

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument-sans",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-plex-mono",
});

export const metadata: Metadata = {
  title: {
    default: "BMC Group — Maintenance & Construction Services | A Monadelphous Business",
    template: "%s | BMC Group",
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
    title: site.legalName,
    description: site.description,
    siteName: site.name,
    url: allowIndexing ? absoluteSiteUrl("/") ?? undefined : undefined,
    images: allowIndexing && siteUrl
      ? [
          {
            url: absoluteSiteUrl("/icon.png") ?? "",
            alt: site.legalName,
          },
        ]
      : undefined,
  },
  twitter: {
    card: "summary_large_image",
    title: site.legalName,
    description: site.description,
    images: allowIndexing && siteUrl ? [absoluteSiteUrl("/icon.png") ?? ""] : undefined,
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
        legalName: site.legalName,
        description: site.description,
        url: siteUrl.toString(),
        logo: absoluteSiteUrl("/icon.png"),
        sameAs: [site.contact.linkedin],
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
        className={`${archivo.variable} ${instrumentSans.variable} ${plexMono.variable} font-sans antialiased`}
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
        <SiteAccessGate enabled={siteGateEnabled} password={siteGatePassword}>
          <a
            href={`#${mainContentId}`}
            className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-background focus:px-4 focus:py-3 focus:text-sm focus:font-semibold focus:text-foreground focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-primary"
          >
            Skip to main content
          </a>
          <SiteHeader />
          {children}
          <SiteFooter />
        </SiteAccessGate>
      </body>
    </html>
  );
}
