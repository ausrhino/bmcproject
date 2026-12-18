import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { POSTHOG_BUILD_ENV } from "./analytics-config.mjs";
import {
  CLOUDFLARE_ACCOUNT_ID,
  DEPLOY_MODES,
  IMAGE_HOST,
  RETIRED_ACCOUNT_IDS,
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

// Hosts, the account and every mode's project, branch, warm host and build env
// are named once in scripts/deploy-config.mjs. What is left here is what varies
// by machine: a renamed Pages project or branch, a staging host, and the mode's
// closing line, which names the project actually deployed to.
const MAIN_PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT ?? DEPLOY_MODES.production.project;
const DEV_PROJECT = process.env.CLOUDFLARE_PAGES_DEV_PROJECT ?? DEPLOY_MODES.dev.project;
const UAT_PROJECT = process.env.CLOUDFLARE_PAGES_UAT_PROJECT ?? DEPLOY_MODES.uat.project;
const PRODUCTION_BRANCH = process.env.CLOUDFLARE_PAGES_PRODUCTION_BRANCH ?? DEPLOY_MODES.production.branch;

// Every mode below that bakes a public site URL sets it explicitly, so a stray
// value in the operator's or CI's environment cannot become the canonical host.
// The launch URL is the one the config resolved; only a staging deploy overrides
// it, and it lands on production and main, which both bake it.
const LAUNCH_SITE_URL = resolveLaunchSiteUrl();
const DEV_PREVIEW_URL = process.env.BMC_DEV_SITE_URL ?? DEPLOY_MODES.dev.buildEnv.NEXT_PUBLIC_SITE_URL;
const UAT_PREVIEW_URL = process.env.BMC_UAT_SITE_URL ?? DEPLOY_MODES.uat.buildEnv.NEXT_PUBLIC_SITE_URL;

// The warm host follows the same overrides as the build it warms: a staging
// launch URL is warmed on itself, a renamed project on the image host it
// points at. An empty warm base (a preview) stays empty.
const WARM_IMAGE_HOST = process.env.BMC_IMAGE_HOST ?? DEPLOY_MODES.production.warmBase;

/**
 * The workstation overrides layered on a mode entry: the renamed project or
 * branch, the staging hosts, and the closing line, which names the project
 * actually deployed to. The declarative fields — `warmBase` and `buildEnv` —
 * come from the config untouched.
 */
const MODE_OVERRIDES = {
  production: {
    project: MAIN_PROJECT,
    buildEnv: {
      ...DEPLOY_MODES.production.buildEnv,
      ...POSTHOG_BUILD_ENV,
      NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL,
    },
    warmBase: WARM_IMAGE_HOST,
    branch: () => PRODUCTION_BRANCH,
    done: () => `Production deploy complete for project "${MAIN_PROJECT}".`,
  },
  main: {
    project: MAIN_PROJECT,
    buildEnv: {
      ...DEPLOY_MODES.main.buildEnv,
      NEXT_PUBLIC_SITE_URL: LAUNCH_SITE_URL,
    },
    warmBase: WARM_IMAGE_HOST,
    branch: () => PRODUCTION_BRANCH,
    done: () =>
      `Main deploy complete for project "${MAIN_PROJECT}". It is noindex until the launch domain is live; see README "Indexing".`,
  },
  dev: {
    project: DEV_PROJECT,
    buildEnv: {
      ...DEPLOY_MODES.dev.buildEnv,
      NEXT_PUBLIC_SITE_URL: DEV_PREVIEW_URL,
    },
    warmBase: DEPLOY_MODES.dev.warmBase,
    branch: () => DEPLOY_MODES.dev.branch,
    done: () =>
      `Dev deploy complete for project "${DEV_PROJECT}". The client preview is noindexed by public/_headers.`,
  },
  uat: {
    project: UAT_PROJECT,
    buildEnv: {
      ...DEPLOY_MODES.uat.buildEnv,
      NEXT_PUBLIC_SITE_URL: UAT_PREVIEW_URL,
    },
    warmBase: DEPLOY_MODES.uat.warmBase,
    branch: () => DEPLOY_MODES.uat.branch,
    done: () =>
      `UAT deploy complete for project "${UAT_PROJECT}". The client acceptance build is noindexed by public/_headers.`,
  },
  preview: {
    project: MAIN_PROJECT,
    buildEnv: DEPLOY_MODES.preview.buildEnv,
    warmBase: DEPLOY_MODES.preview.warmBase,
    branch: () => process.argv[3] ?? git(["branch", "--show-current"]),
    done: (branch) =>
      `Preview deploy complete for branch "${branch}". The URL is printed above; previews are noindexed by public/_headers.`,
  },
};

const mode = process.argv[2] ?? "preview";
const deployMode = Object.hasOwn(DEPLOY_MODES, mode) ? DEPLOY_MODES[mode] : null;
if (!deployMode) fail(`Unknown mode "${mode}". Use "production", "main", "uat", "dev" or "preview".`);
const config = { ...deployMode, ...MODE_OVERRIDES[mode] };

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

// The token is the one credential that must come from the environment. The
// account ID is named in scripts/deploy-config.mjs and assigned below, so it is
// never required from CI: requiring it here failed every workflow run once the
// workflow stopped exporting it (#217). It still needs setting only if it should
// disagree with the config, which the checks below refuse.
//
// A workstation can reuse the `wrangler login` session, which already carries
// the account wrangler deploys to, so no token there only earns a note. CI has
// no login to fall back on, and a deploy that fails later inside wrangler is
// harder to read than one that fails here, so the token is required there.
const missing = CREDENTIAL_KEYS.filter((key) => !process.env[key]);
if (missing.includes("CLOUDFLARE_API_TOKEN") && !process.env.CI) {
  process.stderr.write(
    `\n${CREDENTIAL_KEYS.join(" and ")} are not set, so this deploy uses the wrangler login.\n` +
      "Run `wrangler login` if that session is missing or lacks Pages:Edit.\n\n",
  );
} else if (missing.includes("CLOUDFLARE_API_TOKEN")) {
  fail(
    "Missing CLOUDFLARE_API_TOKEN.\n" +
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
const deployEnv = {
  ...process.env,
  ...config.buildEnv,
  BMC_BUILD_DIRTY: buildDirty,
};
runBin("next", ["build"], "next build", deployEnv);

// `next build` writes the export; `/llms.txt` is written after it, because the
// static export cannot omit a route handler's file and a crawler must find no
// map on a noindex host. npm runs this as `postbuild` for `npm run build`; a
// deploy skips npm, so it is run here with the same build env.
const llms = spawnSync(
  process.execPath,
  [join(repoRoot, "scripts", "generate-llms-txt.mjs")],
  { stdio: "inherit", shell: false, cwd: repoRoot, env: deployEnv },
);
if (llms.error) fail(`llms.txt could not start: ${llms.error.message}`);
if (llms.status !== 0) fail(`llms.txt failed with exit code ${llms.status ?? 1}.`);

// Windows builds write Next's segment prefetch files as directories with
// backslash-separated names; flatten them so the deployed export contains the
// dotted filenames the client requests. Linux builds already have the flat
// files, so this is a no-op there.
const segments = spawnSync(
  process.execPath,
  [join(repoRoot, "scripts", "normalize-export-segments.mjs")],
  { stdio: "inherit", shell: false, cwd: repoRoot, env: deployEnv },
);
if (segments.error) fail(`export segment normalisation could not start: ${segments.error.message}`);
if (segments.status !== 0) fail(`export segment normalisation failed with exit code ${segments.status ?? 1}.`);

// IndexNow: snapshot what the launch host currently serves before publishing,
// so the post-deploy step can submit only pages whose content changed. A
// capture failure skips submission rather than holding up a release. Only a
// production deploy takes part; dev, UAT, previews and pre-launch main publish
// without ever creating this baseline.
const INDEXNOW_BASELINE = join(repoRoot, ".wrangler", "indexnow-baseline.json");
let indexNowBaseline = null;
if (mode === "production") {
  rmSync(INDEXNOW_BASELINE, { force: true });
  process.stdout.write("\nCapturing the live IndexNow baseline before publishing.\n");
  const capture = spawnSync(
    process.execPath,
    [join(repoRoot, "scripts", "submit-indexnow.mjs"), "--capture", INDEXNOW_BASELINE],
    { stdio: "inherit", shell: false, cwd: repoRoot, env: deployEnv },
  );
  if (capture.error) {
    process.stderr.write(`\nIndexNow baseline could not start: ${capture.error.message}\n`);
  } else if (capture.status !== 0) {
    process.stderr.write(
      `\nIndexNow baseline capture exited ${capture.status ?? 1}; this deploy will not submit URLs.\n`,
    );
  } else {
    indexNowBaseline = INDEXNOW_BASELINE;
  }
}

const account = process.env.CLOUDFLARE_ACCOUNT_ID ? ` in account ${process.env.CLOUDFLARE_ACCOUNT_ID}` : "";
process.stdout.write(
  `\nDeploying out/ to Cloudflare Pages project "${config.project}"${account} as ${mode} (branch: ${branch}).\n\n`,
);

runBin(
  "wrangler",
  ["pages", "deploy", "out", "--project-name", config.project, "--branch", branch, "--commit-dirty=true"],
  "wrangler pages deploy",
);

// Notify IndexNow only after the new build is live. Like the image warm below,
// a failure here is reported and never fails a deploy that already shipped.
if (mode === "production" && indexNowBaseline) {
  process.stdout.write("\nSubmitting changed page URLs to IndexNow.\n");
  const indexNow = spawnSync(
    process.execPath,
    [join(repoRoot, "scripts", "submit-indexnow.mjs"), "--from", indexNowBaseline],
    { stdio: "inherit", shell: false, cwd: repoRoot, env: deployEnv },
  );
  if (indexNow.error) {
    process.stderr.write(`\nThe IndexNow submission could not start: ${indexNow.error.message}\n`);
  } else if (indexNow.status !== 0) {
    process.stderr.write(
      "\nThe IndexNow submission failed. The deployment is unaffected and the sitemap remains\n" +
        "the full inventory; run `npm run indexnow -- --all` if the pages need an immediate nudge.\n",
    );
  }
  rmSync(indexNowBaseline, { force: true });
}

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
