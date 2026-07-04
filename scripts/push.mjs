import { spawnSync } from "node:child_process";

function run(command, args, label) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(`${label} failed with exit code ${result.status ?? 1}`);
  }
}

function getCurrentBranch() {
  const result = spawnSync("git", ["branch", "--show-current"], {
    encoding: "utf8",
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  const branch = (result.stdout ?? "").trim();
  if (!branch) {
    throw new Error("Unable to determine the current branch.");
  }

  return branch;
}

try {
  const branch = getCurrentBranch();

  run("npm", ["run", "test"], "test");
  run("npm", ["run", "build"], "build");

  run(
    "git",
    ["push", "--no-verify", "origin", branch],
    "push to configured remotes",
  );

  process.stdout.write(`Pushed ${branch} to the configured origin remotes.\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`${message}\n`);
  process.exit(1);
}
