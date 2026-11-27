import { spawnSync } from "node:child_process";

// Promote dev to production: fast-forward main to origin/dev and push it
// through the pre-push hook. Fast-forward only, so main is always a commit that
// dev (and the client preview) already had. Deploying is a separate step:
// `npm run deploy` once this succeeds.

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

  git(["fetch", "origin", "main", "dev"]);
  git(["checkout", "main"]);
  git(["merge", "--ff-only", "origin/main"]);
  try {
    git(["merge", "--ff-only", "origin/dev"]);
  } catch {
    throw new Error(
      "main cannot fast-forward to origin/dev: main has commits dev does not.\n" +
        "Land them on dev first (merge origin/main into dev through a PR), then promote again.",
    );
  }

  const push = spawnSync(process.execPath, ["scripts/push.mjs"], {
    stdio: "inherit",
    shell: false,
    env: { ...process.env, BMC_PROMOTE: "1" },
  });
  if (push.status !== 0) throw new Error("Push failed; main was fast-forwarded locally but not pushed.");

  process.stdout.write("Promoted dev to main. Deploy production with `npm run deploy`.\n");
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
