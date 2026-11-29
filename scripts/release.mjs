import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The release preflight: confirm the version is new, then promote the
// signed-off UAT line to main. The push is what deploys: the Gitea Actions
// `deploy` workflow publishes `bmc-prod` and tags the commit it shipped.
// Deploying here as well would publish twice, so this script stops at the push.
//
//   npm run release
//
// The source is `uat`, matching `npm run promote`. Version comes from
// package.json on the source branch, so the preflight names the tag the
// workflow will create rather than whatever happens to be checked out locally.

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const SOURCE = "uat";

function git(args, { capture = false } = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    // cwd matters after promote switches the checkout to main.
    cwd: repoRoot,
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  return result;
}

function gitOrFail(args) {
  const result = git(args, { capture: true });
  if (result.status !== 0) throw new Error(`git ${args.join(" ")} failed.`);
  return (result.stdout ?? "").trim();
}

function readSourceVersion() {
  const manifest = JSON.parse(gitOrFail(["show", `origin/${SOURCE}:package.json`]));
  const version = typeof manifest.version === "string" ? manifest.version.trim() : "";
  if (!/^\d+\.\d+\.\d+$/.test(version)) {
    throw new Error(
      `package.json on origin/${SOURCE} has version "${manifest.version}", which is not a plain semver version.`,
    );
  }
  return version;
}

function runScript(script, args = []) {
  const result = spawnSync(process.execPath, [join(repoRoot, "scripts", script), ...args], {
    cwd: repoRoot,
    stdio: "inherit",
    shell: false,
  });
  if (result.status !== 0) {
    throw new Error(`scripts/${script} failed with exit code ${result.status ?? 1}.`);
  }
}

function tagExists(tag) {
  const local = git(["rev-parse", "-q", "--verify", `refs/tags/${tag}`], { capture: true });
  if (local.status === 0) return "locally";
  const remote = git(["ls-remote", "--tags", "origin", tag], { capture: true });
  if (remote.status !== 0) throw new Error("git ls-remote failed; cannot confirm the tag is free.");
  return (remote.stdout ?? "").trim() ? "on origin" : null;
}

try {
  if (gitOrFail(["status", "--porcelain"])) {
    throw new Error("The working tree has uncommitted changes. Commit or stash them before releasing.");
  }

  git(["fetch", "origin", SOURCE]);

  const version = readSourceVersion();
  const tag = `v${version}`;

  const existing = tagExists(tag);
  if (existing) {
    throw new Error(
      `Tag ${tag} already exists ${existing}. Bump the version in package.json on ${SOURCE} and release again; never move a tag.`,
    );
  }

  process.stdout.write(
    `Releasing ${version}: promote ${SOURCE} to main, where the deploy workflow publishes production and tags ${tag}.\n`,
  );

  runScript("promote.mjs");

  process.stdout.write(
    `\nPromoted. The push to main is deploying production; the workflow creates ${tag} once the deploy succeeds.\n` +
      'Watch the run in Gitea Actions (workflow "deploy", branch main).\n',
  );
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
