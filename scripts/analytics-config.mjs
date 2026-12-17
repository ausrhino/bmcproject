/**
 * PostHog Cloud project for the live BMC website. The project API token is a
 * public client-side value (it ships in the page HTML), not a secret.
 *
 * Kept in its own module rather than `deploy-config.mjs` because client
 * components import deploy-config for the launch URL and image host; keeping
 * analytics out of that module means dev, UAT and preview builds never carry
 * the token in their JavaScript. Only `scripts/deploy.mjs` merges these env
 * values into the production release build.
 */
export const POSTHOG_PROJECT_TOKEN = "phc_CUWpAuekFeCqXu2Uk76GxEVFKRxUSsZSNt6gWFvrgKAA";
export const POSTHOG_HOST = "https://us.i.posthog.com";

export const POSTHOG_BUILD_ENV = {
  NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN: POSTHOG_PROJECT_TOKEN,
  NEXT_PUBLIC_POSTHOG_HOST: POSTHOG_HOST,
};
