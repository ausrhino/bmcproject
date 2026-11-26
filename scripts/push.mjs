import { spawnSync } from "node:child_process";

// Pushes the current branch to origin. The checks are NOT run here: they run
// in the repo's pre-push hook (`npm run verify`), so this script refuses to
// push unless that hook is active. That keeps one gate and no bypass.

function git(args, { capture = false } = {}) {
  const result = spawnSync("git", args, {
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  return result;
}

try {
  const hooksPath = (git(["config", "core.hooksPath"], { capture: true }).stdout ?? "").trim();
  if (hooksPath !== ".githooks") {
    throw new Error(
      "The repo pre-push hook is not installed, so the checks would not run.\n" +
        "Run `npm run hooks:install` (or `npm install`) and try again.",
    );
  }

  const branch = (git(["branch", "--show-current"], { capture: true }).stdout ?? "").trim();
  if (!branch) {
    throw new Error("Unable to determine the current branch.");
  }

  // main only moves by promotion from staging (npm run promote).
  if (branch === "main" && process.env.BMC_PROMOTE !== "1") {
    throw new Error(
      "Refusing to push main directly. Land work on staging through a PR, then run `npm run promote`.",
    );
  }

  const push = git(["push", "origin", branch]);
  if (push.status !== 0) {
    throw new Error(`Push failed with exit code ${push.status ?? 1} (the pre-push checks may have failed).`);
  }

  process.stdout.write(`Pushed ${branch} to origin.\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
