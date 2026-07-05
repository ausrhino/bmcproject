# PWA Install Support Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the BMC site installable as a PWA (manifest + icons only — no service worker, no offline mode).

**Architecture:** Next.js 15 `manifest.ts` metadata route emits `/manifest.webmanifest` into the static export and auto-links it in `<head>`. PNG icons are generated once from the existing `src/app/icon.png` star mark with a throwaway `sharp` script (script not committed). `layout.tsx` gains iOS metadata and a theme-color viewport export.

**Tech Stack:** Next.js 15 (App Router, `output: 'export'`), TypeScript, `sharp` 0.34.5 (already present in `node_modules` via Next — do NOT add it to `package.json`).

**Spec:** `docs/superpowers/specs/2026-07-04-pwa-install-design.md`

## Global Constraints

- No service worker. Do not create `sw.js` or any registration code. (The dev-server `GET /sw.js 404` is a stale browser registration, not a site bug.)
- No new npm dependencies.
- Manifest values (copy exactly): `name: "BMC Group"`, `short_name: "BMC"`, `start_url: "/"`, `display: "standalone"`, `theme_color: "#00788A"`, `background_color: "#ffffff"`.
- Raw hex `#00788A` / `#ffffff` is permitted in `manifest.ts` and the `viewport` export only (browser config, not component styling — approved in spec). Never in components.
- The throwaway icon script lives in the session scratchpad, never in the repo. Only generated PNGs are committed.
- Project has no unit-test framework; `npm run test` runs `tsc --noEmit`. Verification is type-check + build output + served-export checks.
- Per user global config, prefix git commands with `rtk` (e.g. `rtk git add`), and end commit messages with `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- The repo working tree has unrelated modified files (site pages/components). Stage only the files named in each task — never `git add .` or `git add -A`.

---

### Task 1: Generate PWA icons

**Files:**
- Create: `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-512-maskable.png`
- Modify (binary, replaced in place): `src/app/apple-icon.png`
- Scratchpad only (not committed): `<scratchpad>/gen-icons.mjs`

**Interfaces:**
- Consumes: `src/app/icon.png` — existing 512×512 star mark, transparent background.
- Produces: the three `public/icons/*.png` paths above, referenced verbatim by Task 2's manifest. All outputs are fully opaque on white. `src/app/apple-icon.png` stays 180×180 (Next.js file convention keeps serving it automatically).

- [ ] **Step 1: Write the icon-generation script in the scratchpad**

Write this to `<scratchpad>/gen-icons.mjs` (use the session scratchpad directory; do not place it in the repo):

```js
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";

const PROJECT = "D:/dev/projects/bmcproject";
const require = createRequire(`${PROJECT}/package.json`);
const sharp = require("sharp");

const SRC = `${PROJECT}/src/app/icon.png`;
const OUT = `${PROJECT}/public/icons`;
const WHITE = { r: 255, g: 255, b: 255, alpha: 1 };
mkdirSync(OUT, { recursive: true });

// Standard manifest icons: star mark flattened onto white
await sharp(SRC).resize(192, 192).flatten({ background: WHITE }).png()
  .toFile(`${OUT}/icon-192.png`);
await sharp(SRC).flatten({ background: WHITE }).png()
  .toFile(`${OUT}/icon-512.png`);

// Maskable: star scaled to 320px (62.5%) and padded to 512 so it sits
// inside Android's ~80%-diameter circular safe zone
await sharp(SRC).resize(320, 320).flatten({ background: WHITE })
  .extend({ top: 96, bottom: 96, left: 96, right: 96, background: WHITE })
  .png().toFile(`${OUT}/icon-512-maskable.png`);

// Apple touch icon: iOS paints transparent regions black, so replace the
// existing transparent 180px icon with a white-flattened one
await sharp(SRC).resize(180, 180).flatten({ background: WHITE }).png()
  .toFile(`${PROJECT}/src/app/apple-icon.png`);

console.log("done");
```

- [ ] **Step 2: Run the script**

Run from any directory: `node "<scratchpad>/gen-icons.mjs"`
Expected output: `done` (exit 0).

- [ ] **Step 3: Verify dimensions and opacity**

Run this PowerShell check:

```powershell
Add-Type -AssemblyName System.Drawing
foreach ($f in 'public\icons\icon-192.png','public\icons\icon-512.png','public\icons\icon-512-maskable.png','src\app\apple-icon.png') {
  $img = [System.Drawing.Image]::FromFile((Resolve-Path $f))
  $bmp = New-Object System.Drawing.Bitmap $img
  $c = $bmp.GetPixel(0,0)
  "{0}: {1}x{2}, corner A={3} R={4} G={5} B={6}" -f $f, $img.Width, $img.Height, $c.A, $c.R, $c.G, $c.B
  $bmp.Dispose(); $img.Dispose()
}
```

Expected: sizes 192×192, 512×512, 512×512, 180×180 respectively; every corner pixel `A=255 R=255 G=255 B=255` (opaque white). If any corner has `A=0`, the flatten step failed — stop and fix.

Also visually inspect each generated PNG with the Read tool: the star mark centred on white, and the maskable variant clearly smaller within its canvas.

- [ ] **Step 4: Commit**

```bash
rtk git add public/icons/icon-192.png public/icons/icon-512.png public/icons/icon-512-maskable.png src/app/apple-icon.png
rtk git commit -m "Add PWA icons and flatten apple-touch-icon onto white

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Web app manifest

**Files:**
- Create: `src/app/manifest.ts`

**Interfaces:**
- Consumes: `public/icons/icon-192.png`, `public/icons/icon-512.png`, `public/icons/icon-512-maskable.png` from Task 1.
- Produces: `/manifest.webmanifest` in the static export, auto-linked by Next in every page's `<head>`. Task 3 does not depend on it directly.

- [ ] **Step 1: Create `src/app/manifest.ts`**

```ts
import type { MetadataRoute } from "next";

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
```

- [ ] **Step 2: Type-check**

Run: `rtk npm run test`
Expected: exit 0, no TypeScript errors.

- [ ] **Step 3: Build and verify the export**

Run: `rtk next build` (or `rtk npm run build`)
Expected: build succeeds.

Then verify:
- `out/manifest.webmanifest` exists and its JSON contains `"name":"BMC Group"` and the three icon entries.
- `out/index.html` contains `rel="manifest"` (Grep for `rel="manifest"` in `out/index.html`).
- `out/icons/icon-512.png` exists (public assets copied through).

- [ ] **Step 4: Commit**

```bash
rtk git add src/app/manifest.ts
rtk git commit -m "Add web app manifest for PWA installability

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: iOS metadata and theme color in layout

**Files:**
- Modify: `src/app/layout.tsx:1` (import line) and `src/app/layout.tsx:23-30` (metadata export; line numbers from pre-task state)

**Interfaces:**
- Consumes: nothing from other tasks (independent of Task 2; `apple-icon.png` link is already emitted by the file convention).
- Produces: `<meta name="theme-color">`, `<meta name="mobile-web-app-capable">` / `<meta name="apple-mobile-web-app-capable">`, and apple web-app title tags on every page.

- [ ] **Step 1: Update `layout.tsx` imports and add viewport export**

Change line 1 from:

```tsx
import type { Metadata } from "next";
```

to:

```tsx
import type { Metadata, Viewport } from "next";
```

Then add, immediately after the closing `};` of the existing `metadata` export (after line 30):

```tsx
export const viewport: Viewport = {
  themeColor: "#00788A",
};
```

- [ ] **Step 2: Add `appleWebApp` to the metadata export**

Inside the existing `metadata` object, after the `description` property, add:

```tsx
  appleWebApp: {
    capable: true,
    title: "BMC Group",
    statusBarStyle: "default",
  },
```

The full metadata export should now read:

```tsx
export const metadata: Metadata = {
  title: {
    default: "BMC Group — Maintenance & Construction Services | A Monadelphous Business",
    template: "%s | BMC Group",
  },
  description:
    "BMC Group helps major industry and utility customers deliver critical works safely and reliably. Civil, structural, mechanical, HV electrical and fleet servicing from Morwell, Victoria — backed by Monadelphous.",
  appleWebApp: {
    capable: true,
    title: "BMC Group",
    statusBarStyle: "default",
  },
};
```

- [ ] **Step 3: Type-check and build**

Run: `rtk npm run test` — expected: exit 0.
Run: `rtk next build` — expected: build succeeds.

Verify `out/index.html` contains (Grep each):
- `name="theme-color" content="#00788A"`
- `apple-mobile-web-app-title`
- `rel="apple-touch-icon"`

- [ ] **Step 4: Commit**

```bash
rtk git add src/app/layout.tsx
rtk git commit -m "Add iOS web-app metadata and theme-color viewport

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

**Note:** `layout.tsx` also has pre-existing uncommitted edits from other work; committing the file includes them. Before committing, run `rtk git diff src/app/layout.tsx` — if the pre-existing diff is more than this task's changes, mention that in your report so the human can decide (default: commit as-is, since the file's working-tree state is what the user has been previewing).

---

### Task 4: End-to-end installability verification

**Files:** none (verification only, no commit)

**Interfaces:**
- Consumes: the complete static export produced by Tasks 1–3.
- Produces: a pass/fail installability report.

- [ ] **Step 1: Serve the export**

Run in background: `rtk npm run serve` (serves `out/` on http://localhost:3000 — but if the dev server already holds 3000, `serve` picks another port and prints it; use that port in Step 2).

- [ ] **Step 2: Automated checks against the served site**

Fetch and verify:
- `http://localhost:3000/manifest.webmanifest` → HTTP 200, JSON with `"display":"standalone"` and 3 icons.
- `http://localhost:3000/icons/icon-512.png` → HTTP 200.
- `http://localhost:3000/` → HTML contains `rel="manifest"` and `name="theme-color"`.

If the `webapp-testing` skill is available, additionally load the page with Playwright and confirm no console errors and that `document.querySelector('link[rel=manifest]')` resolves.

- [ ] **Step 3: Report manual checks for the human**

The final report must tell the user to confirm in Chrome on the served export (or the deployed site):
- DevTools → Application → Manifest: no installability warnings; identity, presentation, and icons all render.
- Install icon appears in the omnibox; installed app opens in a standalone window with the teal title bar.
- Reminder: the dev-server `GET /sw.js 404` is a stale service worker in the browser — DevTools → Application → Service Workers → Unregister to silence it.

- [ ] **Step 4: Stop the serve process**

Kill the background serve task once checks pass.
