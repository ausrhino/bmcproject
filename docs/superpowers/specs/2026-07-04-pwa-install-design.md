# PWA Install Support — Design

**Date:** 2026-07-04
**Status:** Approved
**Scope:** Installable-only PWA (no service worker, no offline mode)

## Goal

Make the BMC site installable from Chrome/Edge/Android ("Install app" prompt,
standalone window, branded home-screen icon) and give iOS a proper
Add-to-Home-Screen icon. Chrome no longer requires a service worker for
installability, so a web app manifest plus icons is sufficient.

Explicitly out of scope: service worker, offline caching, push notifications.
A marketing site gains nothing from offline mode and risks serving stale
content after deploys.

Side note: the `GET /sw.js 404` seen in dev is a stale service worker
registered in the developer's browser from a previous localhost project — not
a site bug. Fix locally via DevTools → Application → Service Workers →
Unregister. No repo change needed.

## Approach

Use Next.js 15's `manifest.ts` metadata route (works with static export,
emits `/manifest.webmanifest`, auto-linked in `<head>`). Rejected alternative:
hand-written `public/manifest.json` + manual `<link>` — same result, more
manual steps, no type checking.

## Components

### 1. Icons (`public/icons/`)

The star mark already exists as `src/app/icon.png` (512×512, transparent
background) and `src/app/apple-icon.png` (180×180, transparent) — Next.js
file conventions that already serve the favicon and apple-touch-icon links.
So no cropping from the wordmark is needed.

Generated once with a throwaway `sharp` script run in the session scratchpad
(script not committed; only the output PNGs are). Source: `src/app/icon.png`.

| File | Size | Notes |
|---|---|---|
| `public/icons/icon-192.png` | 192×192 | manifest, `purpose: any`, flattened onto white |
| `public/icons/icon-512.png` | 512×512 | manifest, `purpose: any`, flattened onto white |
| `public/icons/icon-512-maskable.png` | 512×512 | white background + extra padding so the star sits inside Android's ~80% safe zone, `purpose: maskable` |
| `src/app/apple-icon.png` | 180×180 | **replaced in place**: flattened onto white — iOS renders transparent icon regions as black |

### 2. `src/app/manifest.ts`

```
name:             "BMC Group"
short_name:       "BMC"
description:      reuse site description from layout metadata
start_url:        "/"
display:          "standalone"
theme_color:      "#00788A"   (brand teal)
background_color: "#ffffff"
icons:            entries for 192 / 512 / 512-maskable
```

Raw hex is acceptable here: it is config consumed by the browser, not a
component style (the "semantic tokens only" rule targets components).

### 3. `src/app/layout.tsx`

- Add `appleWebApp: { title: "BMC Group", capable: true, statusBarStyle: "default" }`
  to the metadata export.
- Add a `viewport` export with `themeColor: "#00788A"`.
- No `icons.apple` entry needed — the `src/app/apple-icon.png` file convention
  already emits the `<link rel="apple-touch-icon">`.

## Error handling

None at runtime — everything is static files served as-is. A malformed
manifest simply means the browser doesn't offer install; verified before
shipping (below).

## Verification

1. `npm run build` succeeds; `out/manifest.webmanifest` and `out/icons/*` exist.
2. `npm run serve`, open in Chrome → DevTools → Application → Manifest: no
   installability warnings, icons render.
3. Install prompt appears in the omnibox; installed app opens standalone with
   teal theme.
