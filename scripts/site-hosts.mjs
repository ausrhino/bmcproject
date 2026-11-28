/**
 * The one place the launch host is named.
 *
 * A release bakes `NEXT_PUBLIC_SITE_URL` into every canonical, sitemap `<loc>`
 * and the robots `Host:` line, so a wrong value survives only until a crawler
 * reads it. `scripts/deploy.mjs` builds production and main from this value
 * rather than from ambient environment. Override it for a staging deploy with
 * `BMC_LAUNCH_SITE_URL`; the default is the launch domain decided on #123.
 */
export const DEFAULT_LAUNCH_SITE_URL = "https://bmc.monadel.com.au";

/** The launch origin, trimmed of trailing slashes so callers can append paths.
 * @param {Record<string, string | undefined>} [env]
 */
export function resolveLaunchSiteUrl(env = process.env) {
  const configured = env.BMC_LAUNCH_SITE_URL?.trim();
  return (configured || DEFAULT_LAUNCH_SITE_URL).replace(/\/+$/, "");
}
