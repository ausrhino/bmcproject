import { spawnSync } from "node:child_process";

/**
 * Publish the static export in `out/` to the Cloudflare Pages project.
 *
 *   node scripts/deploy.mjs production        -> production deployment (main)
 *   node scripts/deploy.mjs preview [branch]  -> preview deployment for a branch
 *
 * The repo lives on self-hosted Gitea, which Cloudflare Pages cannot read, so
 * deploys are pushed by CLI rather than triggered by a Git integration.
 */

const PROJECT = process.env.CLOUDFLARE_PAGES_PROJECT ?? "bmc";
const PRODUCTION_BRANCH = process.env.CLOUDFLARE_PAGES_PRODUCTION_BRANCH ?? "main";

const mode = process.argv[2] ?? "preview";
if (mode !== "production" && mode !== "preview") {
  fail(`Unknown mode "${mode}". Use "production" or "preview".`);
}

function fail(message) {
  process.stderr.write(`\n${message}\n\n`);
  process.exit(1);
}

function run(command, args, label) {
  const result = spawnSync(command, args, { stdio: "inherit", shell: false });
  if (result.error) fail(`${label} could not start: ${result.error.message}`);
  if (result.status !== 0) fail(`${label} failed with exit code ${result.status ?? 1}.`);
}

function git(args) {
  const result = spawnSync("git", args, { encoding: "utf8", shell: false });
  if (result.error) fail(`git could not start: ${result.error.message}`);
  if (result.status !== 0) fail(`git ${args.join(" ")} failed.`);
  return (result.stdout ?? "").trim();
}

// A deploy without a build is the most common mistake, so check it first and
// say exactly what to do about it.
const buildIndex = "out/index.html";
try {
  const { statSync } = await import("node:fs");
  statSync(buildIndex);
} catch {
  fail(
    "No build output found in out/.\n" +
      "Run `npm run build` first — or use `npm run deploy` / `npm run deploy:preview`, which build for you.",
  );
}

const missing = ["CLOUDFLARE_API_TOKEN", "CLOUDFLARE_ACCOUNT_ID"].filter((key) => !process.env[key]);
if (missing.length) {
  fail(
    `Missing ${missing.join(" and ")}.\n` +
      "Create a Cloudflare API token with the Pages:Edit permission, then export it alongside your account ID:\n\n" +
      "  CLOUDFLARE_API_TOKEN=<token>\n" +
      "  CLOUDFLARE_ACCOUNT_ID=480eb51ece6047bbcd829dd5b60e8d8d\n",
  );
}

let branch;
if (mode === "production") {
  branch = PRODUCTION_BRANCH;
} else {
  branch = process.argv[3] ?? git(["branch", "--show-current"]);
  if (!branch) fail("Could not determine a branch. Pass one explicitly: node scripts/deploy.mjs preview <branch>.");
}

process.stdout.write(
  `\nDeploying out/ to Cloudflare Pages project "${PROJECT}" as ${mode} (branch: ${branch}).\n\n`,
);

// `npx --no-install` keeps this on the pinned local wrangler instead of
// reaching for a different version from the network.
const npx = process.platform === "win32" ? "npx.cmd" : "npx";
run(
  npx,
  [
    "--no-install",
    "wrangler",
    "pages",
    "deploy",
    "out",
    "--project-name",
    PROJECT,
    "--branch",
    branch,
    "--commit-dirty=true",
  ],
  "wrangler pages deploy",
);

process.stdout.write(
  mode === "production"
    ? `\nProduction deploy complete for project "${PROJECT}".\n`
    : `\nPreview deploy complete for branch "${branch}". The URL is printed above; previews are noindexed by public/_headers.\n`,
);
