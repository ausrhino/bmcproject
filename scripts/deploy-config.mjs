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
 *
 * This module also declares what `deploy.mjs` builds: the warm host and the
 * build environment each mode uses, so a new mode is one entry here and one case
 * in the workflow. Only what genuinely varies by machine — a renamed project, a
 * staging host — is layered on in `deploy.mjs`.
 */

/** The launch origin, trimmed of trailing slashes so callers can append paths. */
function origin(value, fallback) {
  return (value?.trim() || fallback).replace(/\/+$/, "");
}

/** The launch domain decided on #123, served from Monadelphous' DNS. */
export const DEFAULT_LAUNCH_SITE_URL = "https://www.bmc.monadel.com.au";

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
 * @typedef {object} DeployMode
 * @property {string} project The Cloudflare Pages project.
 * @property {string | null} branch The branch published under; null takes it from the command line.
 * @property {string | null} siteUrl The origin baked, or null to name none.
 * @property {string} warmBase The host the warm step renders on; empty skips it.
 * @property {Record<string, string>} buildEnv The env the static export builds with.
 */

/**
 * The branch each mode publishes under, the Pages project it publishes to, the
 * public origin it bakes, the host its photographs are warmed on and the build
 * environment that bakes them. `branch: null` is a preview, which takes the
 * branch's name from the command line. `siteUrl: null` means the mode names no
 * origin of its own: production and main bake the launch domain
 * (`resolveLaunchSiteUrl`), and a preview bakes none at all.
 *
 * `warmBase` is where the warm step asks the edge to render, after the publish.
 * An empty warm base skips the warm: a preview gets its own
 * `<hash>.bmc-prod.pages.dev` host, which wrangler prints rather than returns,
 * so there is no host to name without parsing its output.
 *
 * Indexing is baked into the static export at build time, so `buildEnv` is the
 * env the build runs with. Cloudflare Pages env vars never reach it.
 * `BMC_RELEASE: "true"` makes a release, which fails the build if
 * `NEXT_PUBLIC_SITE_URL` is missing or `NEXT_PUBLIC_ALLOW_INDEXING=false`;
 * every other mode is noindexed. Dev and UAT are in the image zone, so they
 * leave `NEXT_PUBLIC_IMAGE_BASE_URL` unset and compose relative
 * `/cdn-cgi/image/` URLs; production, main and a preview point at `IMAGE_HOST`,
 * which is a custom domain on the production project.
 *
 * @type {Record<string, DeployMode>}
 */
export const DEPLOY_MODES = {
  production: {
    project: "bmc-prod",
    branch: "main",
    siteUrl: null,
    warmBase: IMAGE_HOST,
    buildEnv: {
      BMC_RELEASE: "true",
      NEXT_PUBLIC_SITE_URL: resolveLaunchSiteUrl(),
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
  },
  main: {
    project: "bmc-prod",
    branch: "main",
    siteUrl: null,
    warmBase: IMAGE_HOST,
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: resolveLaunchSiteUrl(),
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
  },
  dev: {
    project: "bmc-dev",
    branch: "dev",
    siteUrl: DEV_SITE_URL,
    warmBase: DEV_SITE_URL,
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: DEV_SITE_URL,
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
    },
  },
  uat: {
    project: "bmc-uat",
    branch: "uat",
    siteUrl: UAT_SITE_URL,
    warmBase: UAT_SITE_URL,
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: UAT_SITE_URL,
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
    },
  },
  preview: {
    project: "bmc-prod",
    branch: null,
    siteUrl: null,
    warmBase: "",
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
  },
};
