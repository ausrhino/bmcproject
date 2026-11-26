#!/usr/bin/env node
/**
 * Regenerate the 1200x630 social share card:
 *
 *   npm run social-image
 *
 * The card is built from the brand photography, the supplied white logo and the
 * site's own typeface, so nothing is drawn from scratch. Colours are read from
 * `src/app/globals.css` at generation time: changing a token and re-running the
 * command keeps the card in step with the palette. The JPEG lands at the path
 * advertised by `src/lib/social-image.ts`.
 */
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import React from "react";
import { ImageResponse } from "next/og.js";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const fontDir = join(root, "scripts/assets");

const sourcePhoto = join(
  root,
  "public/assets/images/services/civil/bmc-group-civil-concrete-pour-at-dusk.webp",
);
const sourceLogo = join(root, "public/assets/brand/logos/bmc-group-logo-white.png");
const output = join(root, "public/assets/brand/social/bmc-social-share.jpg");

const width = 1200;
const height = 630;

// Copy mirrors the homepage headline and the site description. Update it here
// when that copy changes, then re-run the generator.
const headline =
  "Seamless project delivery for major industry and key utilities.";
const support = "Maintenance and construction from Morwell, Victoria";

const stylesheet = await readFile(join(root, "src/app/globals.css"), "utf8");

function tokenBlock(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = stylesheet.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\n\\}`));
  if (!match) throw new Error(`globals.css no longer declares ${selector}`);
  return new Map(
    [...match[1].matchAll(/--([\w-]+):\s*([^;]+);/g)].map((entry) => [
      entry[1],
      entry[2].trim(),
    ]),
  );
}

const light = tokenBlock(":root");
const dark = tokenBlock(".dark");

function token(set, name) {
  const value = set.get(name);
  if (!value) throw new Error(`globals.css no longer declares --${name}`);
  return value;
}

const surface = token(dark, "background");
const foreground = token(dark, "foreground");
const accent = token(dark, "link");
const lime = token(light, "primary");

function rgba(hex, alpha) {
  const channels = [1, 3, 5].map((offset) =>
    Number.parseInt(hex.slice(offset, offset + 2), 16),
  );
  return `rgba(${channels.join(", ")}, ${alpha})`;
}

const [fontRegular, fontSemibold, logo, photo] = await Promise.all([
  readFile(join(fontDir, "instrument-sans-400.woff")),
  readFile(join(fontDir, "instrument-sans-600.woff")),
  readFile(sourceLogo),
  sharp(sourcePhoto)
    .resize(width, height, { fit: "cover", position: "centre" })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer(),
]);

const photoUri = `data:image/jpeg;base64,${photo.toString("base64")}`;
const logoUri = `data:image/png;base64,${logo.toString("base64")}`;

const element = React.createElement(
  "div",
  {
    style: {
      position: "relative",
      display: "flex",
      flexDirection: "column",
      width: `${width}px`,
      height: `${height}px`,
      backgroundColor: surface,
      color: foreground,
      fontFamily: "Instrument Sans",
    },
  },
  React.createElement("img", {
    src: photoUri,
    width,
    height,
    style: {
      position: "absolute",
      top: 0,
      left: 0,
      width: `${width}px`,
      height: `${height}px`,
    },
  }),
  React.createElement("div", {
    style: {
      position: "absolute",
      top: 0,
      left: 0,
      width: `${width}px`,
      height: `${height}px`,
      backgroundImage: `linear-gradient(90deg, ${rgba(surface, 0.97)} 0%, ${rgba(surface, 0.92)} 45%, ${rgba(surface, 0.55)} 72%, ${rgba(surface, 0.15)} 100%)`,
    },
  }),
  React.createElement(
    "div",
    {
      style: {
        position: "relative",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: `${width}px`,
        height: `${height}px`,
        padding: "60px 68px 58px",
      },
    },
    React.createElement("img", {
      src: logoUri,
      width: 236,
      height: 126,
      alt: "",
    }),
    React.createElement(
      "div",
      { style: { display: "flex", flexDirection: "column" } },
      React.createElement(
        "div",
        {
          style: {
            display: "flex",
            fontSize: "72px",
            fontWeight: 600,
            lineHeight: 1.04,
            letterSpacing: "-0.02em",
            maxWidth: "790px",
          },
        },
        headline,
      ),
      React.createElement("div", {
        style: {
          display: "flex",
          width: "112px",
          height: "6px",
          marginTop: "30px",
          backgroundColor: lime,
        },
      }),
      React.createElement(
        "div",
        {
          style: {
            display: "flex",
            marginTop: "20px",
            fontSize: "31px",
            color: accent,
          },
        },
        support,
      ),
    ),
  ),
);

const rendered = new ImageResponse(element, {
  width,
  height,
  fonts: [
    { name: "Instrument Sans", data: fontRegular, weight: 400, style: "normal" },
    { name: "Instrument Sans", data: fontSemibold, weight: 600, style: "normal" },
  ],
});

const card = await sharp(Buffer.from(await rendered.arrayBuffer()))
  .jpeg({ quality: 90, mozjpeg: true })
  .toBuffer();

await mkdir(dirname(output), { recursive: true });
await writeFile(output, card);
console.log(
  `Wrote ${relative(root, output).replaceAll("\\", "/")} (${Math.round(card.byteLength / 1024)}KB)`,
);
