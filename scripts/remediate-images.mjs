// One-off remediation of the supplied asset library, run once for #129.
//
// Photography arrived at camera sizes — 50 of the 84 photographs were wider
// than 2560px, one at 10364px — and the logo strip carried a 1.4 MB JPEG. The
// edge resizes what it serves, so this is not about saving bytes on a phone;
// it is about the origin the edge has to fetch and decode before it can make
// the first rendition, and about the file a desktop downloads, because above
// 1280 the committed source is the widest rendition the site serves.
//
// Rules, in order:
//   - nothing is ever upscaled;
//   - nothing is written that ends up larger than it started, unless the edge
//     ceiling forces the re-encode;
//   - the 1200x630 social card is excluded: its dimensions are a tested contract;
//   - photography is capped at 1920px and pushed under a byte target at the
//     highest quality that fits, so a well-encoded source is not re-encoded
//     for no reason;
//   - logos are capped at 1200px and 150 KB; they render 36-64px tall.
//
// It only touches files that break the ceilings, so re-running it on an already
// remediated library is a no-op.
//
//   node scripts/remediate-images.mjs --dry-run
//   node scripts/remediate-images.mjs
//
// Then run `npm run images:manifest` so the manifest picks up the new sizes.

import { readdir, readFile, stat, writeFile } from "node:fs/promises";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const projectRoot = fileURLToPath(new URL("..", import.meta.url));
const assetsDir = join(projectRoot, "public", "assets");
const dryRun = process.argv.includes("--dry-run");

/** Photography: 1920 is the widest rendition the site serves, and the source is
 * that rendition, so it gets a quality that still reads as premium. */
const PHOTO = { maxWidth: 1920, targetBytes: 520 * 1024, qualities: [80, 74, 68] };
/** Logos: 1200px is generous for artwork drawn 36-64px tall. */
const LOGO = { maxWidth: 1200, targetBytes: 150 * 1024, qualities: [88, 82, 76] };

const RASTER = new Set([".webp", ".png", ".jpg", ".jpeg"]);
/** Dimensions are the tested contract for the share card; never touch it. */
const EXCLUDED_PREFIXES = ["brand/social/"];

async function collect(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...(await collect(full)));
    else if (RASTER.has(entry.name.slice(entry.name.lastIndexOf(".")).toLowerCase())) files.push(full);
  }
  return files;
}

function assetPath(file) {
  return relative(assetsDir, file).split(sep).join("/");
}

function limitsFor(path) {
  return path.startsWith("brand/") ? LOGO : PHOTO;
}

function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(0)} KB`;
}

async function encode(source, extension, maxEdge, quality) {
  const pipeline = sharp(source).resize({
    width: maxEdge,
    height: maxEdge,
    fit: "inside",
    withoutEnlargement: true,
  });
  if (extension === ".png") {
    return pipeline.png({ compressionLevel: 9, palette: true, quality }).toBuffer();
  }
  if (extension === ".webp") return pipeline.webp({ quality }).toBuffer();
  return pipeline.jpeg({ quality, mozjpeg: true }).toBuffer();
}

const rows = [];
let saved = 0;

for (const file of await collect(assetsDir)) {
  const path = assetPath(file);
  if (EXCLUDED_PREFIXES.some((prefix) => path.startsWith(prefix))) continue;

  const limits = limitsFor(path);
  const extension = file.slice(file.lastIndexOf(".")).toLowerCase();
  // Read once and hand sharp the buffer. Opening the path with sharp leaves a
  // cached file handle behind, which on Windows blocks the write back to the
  // same path.
  const source = await readFile(file);
  const metadata = await sharp(source).metadata();
  const { size } = await stat(file);
  // Logos are served as committed files, never transformed, so their cost is
  // the bytes the browser downloads, not a rendition. They still get a cap:
  // 2582px of logo for a 64px-tall slot is bytes nobody can see.
  const tooWide = Math.max(metadata.width, metadata.height) > limits.maxWidth;
  const tooHeavy = size > limits.targetBytes;

  if (!tooWide && !tooHeavy) continue;

  const maxEdge = limits.maxWidth;
  let buffer;
  const ceiling = Math.max(size, limits.targetBytes);
  let best = null;
  for (const quality of limits.qualities) {
    buffer = await encode(source, extension, maxEdge, quality);
    if (!best || buffer.length < best.length) best = buffer;
    if (buffer.length <= ceiling && buffer.length <= limits.targetBytes) break;
  }
  buffer = best;

  if (buffer.length >= size && !tooWide) continue;
  // A photo already inside the edge cap that only shaves a few percent would
  // be re-encoded again on the next run, losing a little quality each time.
  if (!tooWide && buffer.length > size * 0.95) continue;

  rows.push({
    file: relative(projectRoot, file).split(sep).join("/"),
    from: `${metadata.width}x${metadata.height} ${formatBytes(size)}`,
    to: `${formatBytes(buffer.length)}`,
  });
  saved += size - buffer.length;

  if (!dryRun) await writeWithRetry(file, buffer);
}

async function writeWithRetry(file, buffer) {
  for (let attempt = 1; ; attempt++) {
    try {
      await writeFile(file, buffer);
      return;
    } catch (error) {
      if (attempt >= 5) throw error;
      await new Promise((resolve) => setTimeout(resolve, attempt * 200));
    }
  }
}

if (rows.length === 0) {
  console.log("Nothing over the ceilings; the library is already remediated.");
} else {
  for (const row of rows) console.log(`${row.from.padEnd(16)} → ${row.to.padEnd(16)} ${row.file}`);
  console.log(
    `${dryRun ? "Would rewrite" : "Rewrote"} ${rows.length} files, saving ${(saved / 1024 / 1024).toFixed(1)} MB.`,
  );
  if (!dryRun) console.log("Now run: npm run images:manifest");
}
