/**
 * Public documents ship inside the static export from `public/downloads/`.
 *
 * The reduced 2026 capability statement (10.8 MiB) fits Cloudflare Pages'
 * 25 MiB per-file limit, so it is served from the site rather than the retired
 * R2 downloads host. `src/lib/downloads.test.ts` holds the file to that limit.
 */
export const downloadsDirectory = "public/downloads";

export const capabilityStatementFile = "BMC-Capability-Statement-2026.pdf";

/** Site-relative path, which `ActionLink` treats as a file and never as a route. */
export function resolveCapabilityStatementUrl(): string {
  return `/downloads/${capabilityStatementFile}`;
}
