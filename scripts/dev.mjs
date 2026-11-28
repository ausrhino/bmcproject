import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { connect } from "node:net";
import { dirname, join } from "node:path";

// Run one development server per working copy.
//
// Next happily takes the next free port when the one it wants is busy, so a
// second `next dev` starts on 3001 against the same .next directory. The two
// servers then share one build output and one webpack cache, which leaves the
// newer one unable to finish a compile: it serves whatever it managed to build
// and drops every Fast Refresh update, so edits appear to be ignored. Refuse to
// start instead, and say which server is in the way.

const projectRoot = process.cwd();
// Not inside .next: Next rewrites that directory when it boots, which took the
// lock file with it. node_modules/.cache is already ignored and survives it.
const lockPath = join(projectRoot, "node_modules", ".cache", "bmc", "dev-server.json");
const defaultPort = 3000;

function fail(message) {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

// Mirror how Next reads the port: an explicit --port/-p, else PORT, else 3000.
function readPort(argv) {
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === "--port" || arg === "-p") return Number(argv[index + 1]);
    if (arg.startsWith("--port=")) return Number(arg.slice("--port=".length));
  }
  return process.env.PORT ? Number(process.env.PORT) : defaultPort;
}

// A pid that no longer exists means the last run died without cleaning up.
function isAlive(pid) {
  try {
    process.kill(pid, 0);
    return true;
  } catch (error) {
    return error.code === "EPERM";
  }
}

// A stale lock is not the only way a server gets in the way: one started from
// another checkout of the project, or before this guard existed, is only
// visible on the port itself. A socket is enough — asking for a page would
// mean waiting out a cold compile on the server we are checking.
function isListening(port, timeout = 500) {
  return new Promise((resolve) => {
    const socket = connect({ host: "127.0.0.1", port });
    const settle = (listening) => {
      socket.destroy();
      resolve(listening);
    };
    socket.setTimeout(timeout);
    socket.once("connect", () => settle(true));
    socket.once("timeout", () => settle(false));
    socket.once("error", () => settle(false));
  });
}

function readLock() {
  try {
    return JSON.parse(readFileSync(lockPath, "utf8"));
  } catch {
    return null;
  }
}

function cleanUp() {
  rmSync(lockPath, { force: true });
}

const argv = process.argv.slice(2);
const port = readPort(argv);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  fail(`Not a valid port: ${port}`);
}

const lock = readLock();
if (lock?.pid && isAlive(lock.pid)) {
  fail(
    `A dev server is already running for this project (pid ${lock.pid}, ${lock.url}).\n` +
      `Stop it before starting another: two servers would share this working copy's\n` +
      `.next directory and stop hot reloading, whatever port they are on.`,
  );
}
if (lock) cleanUp();

if (await isListening(port)) {
  fail(
    `Port ${port} is already in use. Next.js would move this server to the next free\n` +
      `port, which is how two servers end up sharing one working copy's .next directory\n` +
      `and hot reloading stops. Stop whatever is on ${port} (it may be another checkout\n` +
      `of this project), or choose the port yourself:\n` +
      `  npm run dev -- --port ${port + 1}`,
  );
}

const requireFromProject = createRequire(join(projectRoot, "package.json"));
const nextCli = requireFromProject.resolve("next/dist/bin/next");
const child = spawn(process.execPath, [nextCli, "dev", ...argv], {
  cwd: projectRoot,
  stdio: "inherit",
});

child.once("spawn", () => {
  mkdirSync(dirname(lockPath), { recursive: true });
  writeFileSync(
    lockPath,
    `${JSON.stringify(
      {
        pid: child.pid,
        port,
        url: `http://localhost:${port}`,
        startedAt: new Date().toISOString(),
      },
      null,
      2,
    )}\n`,
  );
});

child.on("error", (error) => {
  cleanUp();
  fail(`Could not start Next.js: ${error.message}`);
});

child.on("exit", (code, signal) => {
  cleanUp();
  process.exit(code ?? (signal ? 1 : 0));
});

// Ctrl+C reaches the whole console on Windows and the child exits on its own;
// killing it here covers a signal sent to this wrapper alone. The timer is the
// escape hatch for a child that will not go quietly.
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    child.kill();
    setTimeout(() => {
      cleanUp();
      process.exit(1);
    }, 2000).unref();
  });
}
process.on("exit", cleanUp);
