import { spawnSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The full release: promote the signed-off UAT line to main, publish it, then
// tag the commit that actually shipped. Deploying before tagging means the tag
// always points at something live; the pre-flight check on the tag runs before
// main moves, so a stale tag cannot leave main promoted and undeployed.
//
//   npm run release
//
// The source is `uat`, matching `npm run promote`. Version comes from
// package.json on the source branch, so the tag names what is being released
// rather than whatever happens to be checked out locally.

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

  git(["fetch", "origin", SOURCE, "main"]);

  const version = readSourceVersion();
  const tag = `v${version}`;

  const existing = tagExists(tag);
  if (existing) {
    throw new Error(
      `Tag ${tag} already exists ${existing}. Bump the version in package.json on ${SOURCE} and release again; never move a tag.`,
    );
  }

  process.stdout.write(`Releasing ${version}: promote ${SOURCE} to main, deploy, then tag ${tag}.\n`);

  runScript("promote.mjs");
  runScript("deploy.mjs", ["production"]);

  const head = gitOrFail(["rev-parse", "HEAD"]);
  const short = gitOrFail(["rev-parse", "--short", "HEAD"]);
  git(["tag", "-a", tag, "-m", `BMC website ${version}`]);
  git(["push", "origin", tag]);

  process.stdout.write(
    `\nReleased ${tag} at ${short} (${head}).\n` +
      `The privacy page now shows "Site version ${version} · ${short}".\n`,
  );
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
