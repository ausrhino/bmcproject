import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CLOUDFLARE_ACCOUNT_ID,
  DEPLOY_MODES,
  DEV_SITE_URL,
  IMAGE_HOST,
  RETIRED_ACCOUNT_IDS,
  UAT_SITE_URL,
  resolveLaunchSiteUrl,
} from "./deploy-config.mjs";

/**
 * Build the static export for a mode, then publish `out/` to the matching
 * Cloudflare Pages project.
 *
 *   node scripts/deploy.mjs production        -> release build (indexable), production deployment
 *                                                (main only: clean tree, level with origin/main)
 *   node scripts/deploy.mjs main              -> main-branch deployment, noindex until launch
 *   node scripts/deploy.mjs uat               -> uat-branch deployment (client acceptance), noindex
 *   node scripts/deploy.mjs dev               -> dev-branch deployment (client preview), noindex
 *   node scripts/deploy.mjs preview [branch]  -> noindex preview deployment for any branch
 *
 * The repo lives on self-hosted Gitea, which Cloudflare cannot read, so the
 * Gitea Actions workflow in .gitea/workflows/deploy.yml runs these modes on a
 * push. They are equally runnable by hand.
 */

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const requireFromRoot = createRequire(join(repoRoot, "package.json"));

// Hosts, the account and each mode's project and branch are named once in
// scripts/deploy-config.mjs. The project names and the warm bases keep an
// environment override for a renamed project or a staging host.
const MAIN_PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT ?? DEPLOY_MODES.production.project;
const DEV_PROJECT = process.env.CLOUDFLARE_PAGES_DEV_PROJECT ?? DEPLOY_MODES.dev.project;
const UAT_PROJECT = process.env.CLOUDFLARE_PAGES_UAT_PROJECT ?? DEPLOY_MODES.uat.project;
const PRODUCTION_BRANCH = process.env.CLOUDFLARE_PAGES_PRODUCTION_BRANCH ?? DEPLOY_MODES.production.branch;
// Every mode below that bakes a public site URL sets it explicitly, so a stray
// value in the operator's or CI's environment cannot become the canonical host.
const LAUNCH_SITE_URL = resolveLaunchSiteUrl();
const DEV_PREVIEW_URL = process.env.BMC_DEV_SITE_URL ?? DEV_SITE_URL;
const UAT_PREVIEW_URL = process.env.BMC_UAT_SITE_URL ?? UAT_SITE_URL;

// The preview host is in the image zone, so its URLs can stay relative; the
// launch domain is not (Monadelphous' DNS is on Netregistry), so main,
// production and branch previews point at the image host, a custom domain on
// the same Pages project.
const WARM_IMAGE_HOST = process.env.BMC_IMAGE_HOST ?? IMAGE_HOST;

// Indexing is baked into the static export at build time, so the build runs
// here with the mode's env. Cloudflare Pages env vars never reach it.
//   production: BMC_RELEASE=true, which fails the build if NEXT_PUBLIC_SITE_URL
//               is missing or NEXT_PUBLIC_ALLOW_INDEXING=false.
//   main:       the launch domain is not live yet, so the production deployment
//               stays noindexed. BMC_RELEASE is left unset because a release
//               build refuses noindex on purpose.
//   dev:        noindex client preview.
//   uat:        noindex client acceptance; the build is what the client signs off.
//   preview:    noindex preview; public/_headers adds X-Robots-Tag as well.
const MODES = {
  production: {
    project: MAIN_PROJECT,
    // Where the warm step asks the edge to render. The release page lives on
    // Monadelphous' DNS, where /cdn-cgi/image/ does not exist, so its
    // photographs are warmed through the image host it actually points at.
    warmBase: WARM_IMAGE_HOST,
    buildEnv: {
      BMC_RELEASE: "true",
      NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL,
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
    branch: () => PRODUCTION_BRANCH,
    done: () => `Production deploy complete for project "${MAIN_PROJECT}".`,
  },
  main: {
    project: MAIN_PROJECT,
    warmBase: WARM_IMAGE_HOST,
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL,
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
    branch: () => PRODUCTION_BRANCH,
    done: () =>
      `Main deploy complete for project "${MAIN_PROJECT}". It is noindex until the launch domain is live; see README "Indexing".`,
  },
  dev: {
    project: DEV_PROJECT,
    warmBase: DEV_PREVIEW_URL,
    // No image base: bmc-dev.sentdata.pro is in the same zone as the image
    // host, so relative /cdn-cgi/image/ URLs work there.
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: DEV_PREVIEW_URL,
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
    },
    branch: () => DEPLOY_MODES.dev.branch,
    done: () =>
      `Dev deploy complete for project "${DEV_PROJECT}". The client preview is noindexed by public/_headers.`,
  },
  uat: {
    project: UAT_PROJECT,
    warmBase: UAT_PREVIEW_URL,
    // No image base: bmc-uat.sentdata.pro is in the same zone as the image
    // host, so relative /cdn-cgi/image/ URLs work there.
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_SITE_URL: UAT_PREVIEW_URL,
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
    },
    branch: () => DEPLOY_MODES.uat.branch,
    done: () =>
      `UAT deploy complete for project "${UAT_PROJECT}". The client acceptance build is noindexed by public/_headers.`,
  },
  preview: {
    project: MAIN_PROJECT,
    // A preview deployment gets its own <hash>.bmc-prod.pages.dev host, which
    // wrangler prints rather than returns here, so there is no host to warm
    // without parsing its output. Skipping is honest: the preview is noindexed
    // and short-lived.
    warmBase: "",
    buildEnv: {
      BMC_RELEASE: "",
      NEXT_PUBLIC_ALLOW_INDEXING: "false",
      NEXT_PUBLIC_IMAGE_BASE_URL: IMAGE_HOST,
    },
    branch: () => process.argv[3] ?? git(["branch", "--show-current"]),
    done: (branch) =>
      `Preview deploy complete for branch "${branch}". The URL is printed above; previews are noindexed by public/_headers.`,
  },
};

const mode = process.argv[2] ?? "preview";
const config = Object.hasOwn(MODES, mode) ? MODES[mode] : null;
if (!config) fail(`Unknown mode "${mode}". Use "production", "main", "uat", "dev" or "preview".`);

function fail(message) {
  process.stderr.write(`\n${message}\n\n`);
  process.exit(1);
}

// Run a package's JS bin with this Node, resolved from the repo root. Spawning
// node directly avoids `.cmd` shims, which spawnSync refuses on Windows
// without a shell (EINVAL), and pins the locally installed version.
function binPath(pkg, name = pkg) {
  const manifestPath = requireFromRoot.resolve(`${pkg}/package.json`);
  const { bin } = requireFromRoot(manifestPath);
  const relative = typeof bin === "string" ? bin : bin?.[name];
  if (!relative) fail(`${pkg} has no "${name}" bin in its package.json.`);
  return join(dirname(manifestPath), relative);
}

function runBin(pkg, args, label, env = process.env) {
  const result = spawnSync(process.execPath, [binPath(pkg), ...args], {
    stdio: "inherit",
    shell: false,
    cwd: repoRoot,
    env,
  });
  if (result.error) fail(`${label} could not start: ${result.error.message}`);
  if (result.status !== 0) fail(`${label} failed with exit code ${result.status ?? 1}.`);
}

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8", shell: false, cwd: repoRoot });
  if (result.error) fail(`git could not start: ${result.error.message}`);
  if (result.status !== 0) fail(`git ${args.join(" ")} failed.`);
  return (result.stdout ?? "").trim();
}

// A release only ships what dev promoted to main: the production branch, a
// clean tree, and level with origin. Checked before credentials or a build.
//
// Gitea Actions checks out the pushed SHA detached and has already run the
// tests, so those workstation checks do not apply there. The trigger is the
// gate instead: the workflow calls this mode only for a push to main.
const IN_ACTIONS = process.env.GITHUB_ACTIONS === "true";

if (mode === "production") {
  if (IN_ACTIONS) {
    if (process.env.GITHUB_REF_NAME !== PRODUCTION_BRANCH) {
      fail(
        `Production deploys only from "${PRODUCTION_BRANCH}" (this run is "${process.env.GITHUB_REF_NAME || "unknown"}").`,
      );
    }
    if (process.env.GITHUB_SHA && git(["rev-parse", "HEAD"]) !== process.env.GITHUB_SHA) {
      fail("The checked-out commit does not match GITHUB_SHA, so the deploy would not be the pushed commit.");
    }
  } else {
    const current = git(["branch", "--show-current"]);
    if (current !== PRODUCTION_BRANCH) {
      fail(
        `Production deploys only from "${PRODUCTION_BRANCH}" (you are on "${current || "a detached HEAD"}").
` +
          "Promote dev first: npm run promote",
      );
    }
    if (git(["status", "--porcelain"])) fail("The working tree has uncommitted changes. Commit or stash them before a production deploy.");
    git(["fetch", "origin", PRODUCTION_BRANCH]);
    if (git(["rev-parse", "HEAD"]) !== git(["rev-parse", `origin/${PRODUCTION_BRANCH}`])) {
      fail(`Local "${PRODUCTION_BRANCH}" is not level with origin/${PRODUCTION_BRANCH}. Pull or push it first.`);
    }
  }
}

// Secrets pasted into a CI settings form often arrive with a trailing newline
// or stray whitespace. A token carrying one produces an unparseable
// Authorization header, which Cloudflare reports as an authentication failure
// far away from the real cause, so normalise them before wrangler sees them.
const CREDENTIAL_KEYS = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"];

for (const key of CREDENTIAL_KEYS) {
  if (process.env[key]) process.env[key] = process.env[key].trim();
}

// A workstation can reuse the `wrangler login` session, which already carries
// the account wrangler deploys to, so a missing pair there only earns a note.
// CI has no login to fall back on, and a deploy that fails later inside wrangler
// is harder to read than one that fails here, so the pair is required there.
// Setting only one of the two is a mistake on either path.
const missing = CREDENTIAL_KEYS.filter((key) => !process.env[key]);
if (missing.length === CREDENTIAL_KEYS.length && !process.env.CI) {
  process.stderr.write(
    `\n${CREDENTIAL_KEYS.join(" and ")} are not set, so this deploy uses the wrangler login.\n` +
      "Run `wrangler login` if that session is missing or lacks Pages:Edit.\n\n",
  );
} else if (missing.length) {
  fail(
    `Missing ${missing.join(" and ")}.\n` +
      "In CI the CLOUDFLARE_API_TOKEN secret is required; on a workstation, run `wrangler login` instead.\n" +
      "Create a Cloudflare API token with the Pages:Edit permission, then export it:\n\n" +
      "  CLOUDFLARE_API_TOKEN=<token>\n\n" +
      `The account (${CLOUDFLARE_ACCOUNT_ID}) is named in scripts/deploy-config.mjs; CLOUDFLARE_ACCOUNT_ID only needs setting if it disagrees.\n`,
  );
}

if (process.env.CLOUDFLARE_ACCOUNT_ID && RETIRED_ACCOUNT_IDS.includes(process.env.CLOUDFLARE_ACCOUNT_ID)) {
  fail(
    `CLOUDFLARE_ACCOUNT_ID points at the retired account ${process.env.CLOUDFLARE_ACCOUNT_ID}.\n` +
      "The bmc-prod and bmc-dev Pages projects live in the account that replaced it.\n" +
      `Set it to ${CLOUDFLARE_ACCOUNT_ID}, or unset it on a workstation, before deploying.`,
  );
}

// A token that names an account other than the one the config names is the same
// mistake as a retired ID, one step less obvious, so refuse it too. With no
// account in the environment, the deploy uses the configured one rather than
// whatever account a workstation's wrangler login happens to belong to.
if (process.env.CLOUDFLARE_ACCOUNT_ID && process.env.CLOUDFLARE_ACCOUNT_ID !== CLOUDFLARE_ACCOUNT_ID) {
  fail(
    `CLOUDFLARE_ACCOUNT_ID is ${process.env.CLOUDFLARE_ACCOUNT_ID}, but this repo deploys to ${CLOUDFLARE_ACCOUNT_ID}.\n` +
      "Update or unset the variable; scripts/deploy-config.mjs names the account.",
  );
}
if (process.env.CLOUDFLARE_API_TOKEN) process.env.CLOUDFLARE_ACCOUNT_ID = CLOUDFLARE_ACCOUNT_ID;

const branch = config.branch();
if (!branch) fail("Could not determine a branch. Pass one explicitly: node scripts/deploy.mjs preview <branch>.");

// A release whose image host is not transforming would ship a page of missing
// photographs, and both prerequisites — the zone toggle and the custom domain —
// are dashboard steps that nothing in this repo can see. Probe before building.
if (mode === "production") {
  const probe = `${IMAGE_HOST}/cdn-cgi/image/width=480,format=auto/assets/brand/logos/bmc-group-logo-primary.png`;
  let response;
  try {
    response = await fetch(probe);
  } catch (error) {
    fail(
      `The image host ${IMAGE_HOST} could not be reached, so a release would ship broken images.\n` +
        `Check the custom domain and TLS: ${error.message}`,
    );
  }
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.startsWith("image/")) {
    fail(
      `The image host answered ${response.status} (${type || "no content type"}) for a transform URL.\n` +
        `Enable Images > Transformations on the sentdata.pro zone and confirm ${IMAGE_HOST} is a custom domain on project "${MAIN_PROJECT}".\n` +
        `See README "Images".`,
    );
  }
}

/**
 * Record the tree's cleanliness before the toolchain touches it.
 *
 * `npm test` runs `next typegen`, which rewrites `tsconfig.json` on every run,
 * so by the time `next build` loads the config the tree is always dirty by one
 * file. Probing here, before the build, is what stops a manual deploy stamping
 * itself `-dirty` for the toolchain's own edit — the deploy workflow records the
 * same verdict straight after checkout. An explicit `BMC_BUILD_DIRTY` in the
 * environment still wins, so CI keeps its own reading.
 */
const buildDirty =
  process.env.BMC_BUILD_DIRTY?.trim().toLowerCase() === "true"
    ? "true"
    : process.env.BMC_BUILD_DIRTY?.trim().toLowerCase() === "false"
      ? "false"
      : git(["status", "--porcelain"])
        ? "true"
        : "false";
if (buildDirty === "true") {
  process.stderr.write(
    "\nThe tree has uncommitted changes, so this build will be stamped -dirty.\n" +
      `  ${git(["status", "--porcelain"]).split("\n").join("\n  ")}\n`,
  );
}

process.stdout.write(`\nBuilding the static export for ${mode}.\n\n`);
runBin("next", ["build"], "next build", {
  ...process.env,
  ...config.buildEnv,
  BMC_BUILD_DIRTY: buildDirty,
});

const account = process.env.CLOUDFLARE_ACCOUNT_ID ? ` in account ${process.env.CLOUDFLARE_ACCOUNT_ID}` : "";
process.stdout.write(
  `\nDeploying out/ to Cloudflare Pages project "${config.project}"${account} as ${mode} (branch: ${branch}).\n\n`,
);

runBin(
  "wrangler",
  ["pages", "deploy", "out", "--project-name", config.project, "--branch", branch, "--commit-dirty=true"],
  "wrangler pages deploy",
);

// Every photograph is a unique edge transform, rendered on first request at
// roughly a second each. A visitor who reaches a page before its images have
// been asked for once meets a blank tile until they refresh. Ask for them all
// now, after the deployment is live, so the first visitor gets a cache hit.
//
// This runs only after a successful publish, and a failure here is reported but
// does not fail the deploy: the site is already live, and a cold transform
// falls back to the committed file rather than breaking the page.
if (config.warmBase) {
  process.stdout.write(`\nWarming image transforms on ${config.warmBase}.\n`);
  const warm = spawnSync(
    process.execPath,
    [join(repoRoot, "scripts", "warm-images.mjs"), "--base", config.warmBase],
    { stdio: "inherit", shell: false, cwd: repoRoot },
  );
  if (warm.error) {
    process.stderr.write(`\nThe image warm step could not start: ${warm.error.message}\n`);
  } else if (warm.status !== 0) {
    process.stderr.write(
      "\nSome image transforms could not be warmed. The deployment is unaffected and the\n" +
        "site falls back to the committed files; re-run `npm run images:warm -- --base " +
        `${config.warmBase}\` to retry.\n`,
    );
  }
}

process.stdout.write(`\n${config.done(branch)}\n`);
