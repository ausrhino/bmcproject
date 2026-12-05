/**
 * The one place the deploy targets are named: the hosts the site is served
 * from, the images, and the Cloudflare account and Pages projects behind them.
 *
 * A release bakes `NEXT_PUBLIC_SITE_URL` into every canonical, sitemap `<loc>`
 * and the robots `Host:` line, so a wrong value survives only until a crawler
 * reads it. The same is true of the image host, which is baked into every
 * `<img src>`: point a release at the wrong one and every photograph 404s.
 * Both therefore have one source here. `scripts/deploy.mjs`, the Gitea Actions
 * workflow and `src/lib/images.ts` read it rather than restating a value, and
 * the tests import it rather than matching a copy in another file's text.
 *
 * Every public value keeps an environment override, because a staging host or a
 * renamed Pages project should not need a code change.
 */

/** The launch origin, trimmed of trailing slashes so callers can append paths. */
function origin(value, fallback) {
  return (value?.trim() || fallback).replace(/\/+$/, "");
}

/** The launch domain decided on #123, served from Monadelphous' DNS. */
export const DEFAULT_LAUNCH_SITE_URL = "https://bmc.monadel.com.au";

/** The client preview host, in the sentdata.pro zone. */
export const DEV_SITE_URL = "https://bmc-dev.sentdata.pro";

/** The client acceptance host, in the sentdata.pro zone. */
export const UAT_SITE_URL = "https://bmc-uat.sentdata.pro";

/**
 * Photographs are resized at the Cloudflare edge, which only answers on a
 * hostname in a zone we control. This is that host: a custom domain on the
 * production Pages project. The preview hosts are in the same zone, so they can
 * compose relative `/cdn-cgi/image/` URLs instead; the launch domain is not.
 */
export const IMAGE_HOST = "https://images.sentdata.pro";

/**
 * The launch origin. `BMC_LAUNCH_SITE_URL` overrides it for a staging deploy.
 * @param {Record<string, string | undefined>} [env]
 */
export function resolveLaunchSiteUrl(env = process.env) {
  return origin(env.BMC_LAUNCH_SITE_URL, DEFAULT_LAUNCH_SITE_URL);
}

/**
 * The image host release builds point at. `NEXT_PUBLIC_IMAGE_BASE_URL` overrides
 * it, which is how `next dev` and the preview build stay same-origin: unset the
 * variable and the helpers compose relative paths.
 * @param {Record<string, string | undefined>} [env]
 */
export function resolveImageHost(env = process.env) {
  return origin(env.NEXT_PUBLIC_IMAGE_BASE_URL, IMAGE_HOST);
}

/**
 * The Cloudflare account the Pages projects live in. `CLOUDFLARE_ACCOUNT_ID`
 * overrides it for the deploy, and a value that is set must match this one, so a
 * stale ID in a shell or CI setting cannot quietly deploy somewhere else.
 */
export const CLOUDFLARE_ACCOUNT_ID = "bf9b89ccc40e8c076e8056916c3339e7";

/**
 * The account this repo used to deploy to. A stale CLOUDFLARE_ACCOUNT_ID is the
 * one credential mistake that still looks healthy: the token is valid, the build
 * succeeds and wrangler reports a deployment, just not in the account anyone is
 * watching. Refusing the retired ID is the only check that catches a stale token
 * and a stale ID together, so it is named here rather than left to fail inside
 * wrangler with a misleading message.
 */
export const RETIRED_ACCOUNT_IDS = ["480eb51ece6047bbcd829dd5b60e8d8d"];

/**
 * The branch each mode publishes under, the Pages project it publishes to, and
 * the public origin it bakes. `branch: null` is a preview, which takes the
 * branch's name from the command line. `siteUrl: null` means the mode names no
 * origin of its own: production and main bake the launch domain
 * (`resolveLaunchSiteUrl`), and a preview bakes none at all.
 */
export const DEPLOY_MODES = {
  production: { project: "bmc-prod", branch: "main", siteUrl: null },
  main: { project: "bmc-prod", branch: "main", siteUrl: null },
  dev: { project: "bmc-dev", branch: "dev", siteUrl: DEV_SITE_URL },
  uat: { project: "bmc-uat", branch: "uat", siteUrl: UAT_SITE_URL },
  preview: { project: "bmc-prod", branch: null, siteUrl: null },
};
