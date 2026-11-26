import { spawnSync } from "node:child_process";

// Promote staging to production: fast-forward main to origin/staging and push it
// through the pre-push hook. Fast-forward only, so main is always a commit that
// staging (and the client preview) already had. Deploying is a separate step:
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

  git(["fetch", "origin", "main", "staging"]);
  git(["checkout", "main"]);
  git(["merge", "--ff-only", "origin/main"]);
  try {
    git(["merge", "--ff-only", "origin/staging"]);
  } catch {
    throw new Error(
      "main cannot fast-forward to origin/staging: main has commits staging does not.\n" +
        "Land them on staging first (merge origin/main into staging through a PR), then promote again.",
    );
  }

  const push = spawnSync(process.execPath, ["scripts/push.mjs"], {
    stdio: "inherit",
    shell: false,
    env: { ...process.env, BMC_PROMOTE: "1" },
  });
  if (push.status !== 0) throw new Error("Push failed; main was fast-forwarded locally but not pushed.");

  process.stdout.write("Promoted staging to main. Deploy production with `npm run deploy`.\n");
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
