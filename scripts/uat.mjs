import { spawnSync } from "node:child_process";

// Promote dev to UAT: fast-forward `uat` to origin/dev and push it. The push
// triggers the Gitea workflow that deploys bmc-uat. Fast-forward only, so UAT
// is always a commit that dev already had. Client sign-off happens on UAT;
// production then moves with `npm run promote` and `npm run deploy`.

function git(args, { capture = false } = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "ignore"] : "inherit",
    shell: false,
  });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`git ${args.join(" ")} failed.`);
  return (result.stdout ?? "").trim();
}

try {
  if (git(["status", "--porcelain"], { capture: true })) {
    throw new Error("The working tree has uncommitted changes. Commit or stash them before promoting to UAT.");
  }

  git(["fetch", "origin", "dev"]);

  const fetchedUat =
    spawnSync("git", ["fetch", "origin", "uat"], {
      stdio: ["ignore", "ignore", "ignore"],
      shell: false,
    }).status === 0;

  if (fetchedUat) {
    git(["checkout", "-B", "uat", "origin/uat"]);
  } else {
    // First run: create uat from dev and push it. The push creates the branch.
    git(["checkout", "-B", "uat", "origin/dev"]);
  }

  try {
    git(["merge", "--ff-only", "origin/dev"]);
  } catch {
    throw new Error(
      "uat cannot fast-forward to origin/dev: uat has commits dev does not.\n" +
        "Land them on dev first, then promote to UAT again.",
    );
  }

  const push = spawnSync(process.execPath, ["scripts/push.mjs"], {
    stdio: "inherit",
    shell: false,
  });
  if (push.status !== 0) throw new Error("Push failed; uat was fast-forwarded locally but not pushed.");

  process.stdout.write("Promoted dev to uat. The push deploys bmc-uat for client acceptance.\n");
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
}
