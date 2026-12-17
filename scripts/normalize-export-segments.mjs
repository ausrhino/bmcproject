// Normalises Next's per-segment static export files when the build runs on
// Windows.
//
// Next 16.4.6 builds the static export filename with
// `convertSegmentPathToStaticExportFilename`, which replaces `/` with `.` but
// leaves Windows backslashes as path separators. A segment that should land at
// `out/capabilities/__next.capabilities.__PAGE__.txt` is therefore written as
// `out/capabilities/__next.capabilities/__PAGE__.txt`, so the browser's prefetch
// request gets a 404. Flattening every `__next.*` directory joins its children
// with dots and produces the filename the client asks for. On Linux the export
// already has the flat files, so this is a no-op.

import { existsSync, readdirSync, renameSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

/**
 * Flatten `__next.*` directories under `outDir` into the dotted filenames the
 * Next client requests. Returns the number of files moved; a second run is a
 * no-op.
 *
 * @param {string} outDir
 * @returns {number}
 */
export function normalizeExportSegments(outDir) {
  if (!existsSync(outDir)) return 0;
  let moved = 0;

  /** @param {string} dir @param {string} parent @param {string} prefix */
  function flatten(dir, parent, prefix) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      const source = join(dir, entry.name);
      const name = `${prefix}.${entry.name}`;
      if (entry.isDirectory()) {
        flatten(source, parent, name);
        continue;
      }
      const target = join(parent, name);
      if (existsSync(target)) {
        throw new Error(`Cannot flatten ${source}: ${target} already exists.`);
      }
      renameSync(source, target);
      moved += 1;
    }
    rmSync(dir, { recursive: true, force: true });
  }

  /** @param {string} dir */
  function walk(dir) {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const child = join(dir, entry.name);
      if (entry.name.startsWith("__next.")) {
        flatten(child, dir, entry.name);
        continue;
      }
      walk(child);
    }
  }

  walk(outDir);
  return moved;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const moved = normalizeExportSegments(join(repoRoot, "out"));
  if (moved > 0) {
    console.log(`Flattened ${moved} static-export segment file(s).`);
  }
}
