import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "BMC Group",
    short_name: "BMC",
    description:
      "BMC Group helps major industry and utility customers deliver critical works safely and reliably. Civil, structural, mechanical, HV electrical and fleet servicing from Morwell, Victoria — backed by Monadelphous.",
    start_url: "/",
    display: "standalone",
    theme_color: "#00788A",
    background_color: "#ffffff",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
