import { spawnSync } from "node:child_process";

// Promote UAT to production: fast-forward main to origin/uat and push it
// through the pre-push hook. Fast-forward only, so main is always a commit that
// uat (and the client) already signed off. The push deploys production: the
// Gitea Actions workflow publishes `bmc-prod` and tags the commit. `npm run
// deploy` is the manual retry. Pass a branch name to promote something else,
// e.g. `npm run promote -- dev`.
//
//   npm run promote            -> main to origin/uat (the signed-off build)
//   npm run promote -- dev     -> main to origin/dev (escape hatch)

const source = process.argv[2] ?? "uat";

function git(args, { capture = false } = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args.join(" ")} failed.`);
  return (result.stdout ?? "").trim();
}

try {
  if (git(["status", "--porcelain"], { capture: true })) {
    throw new Error("The working tree has uncommitted changes. Commit or stash them before promoting.");
  }

  git(["fetch", "origin", "main", source]);
  git(["checkout", "main"]);
  git(["merge", "--ff-only", "origin/main"]);
  try {
    git(["merge", "--ff-only", `origin/${source}`]);
  } catch {
    throw new Error(
      `main cannot fast-forward to origin/${source}: main has commits ${source} does not.\n` +
        `Land them on ${source} first (merge origin/main into ${source} through a PR), then promote again.`,
    );
  }

  const push = spawnSync(process.execPath, ["scripts/push.mjs"], {
    stdio: "inherit",
    shell: false,
    env: { ...process.env, BMC_PROMOTE: "1" },
  });
  if (push.status !== 0) throw new Error("Push failed; main was fast-forwarded locally but not pushed.");

  process.stdout.write(`Promoted ${source} to main. The push is deploying production; watch the Gitea Actions run.\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
