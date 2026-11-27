/**
 * Public documents are served from the R2 downloads bucket on its own host,
 * not from the Pages export. The combined capability statement is larger than
 * Cloudflare Pages' 25 MiB per-file limit, so it cannot ship in `out/`.
 *
 * `NEXT_PUBLIC_DOWNLOADS_BASE_URL` overrides the host at build time; the
 * default keeps every build working without configuration.
 */
export const DEFAULT_DOWNLOADS_BASE_URL = "https://downloads.sentdata.pro";

export const capabilityStatementFile = "BMC-Combined-Capability-Statement-2026.pdf";

export function resolveDownloadsBaseUrl(rawBaseUrl?: string): string {
  const configured = rawBaseUrl?.trim();
  return (configured || DEFAULT_DOWNLOADS_BASE_URL).replace(/\/+$/, "");
}

export function resolveCapabilityStatementUrl(rawBaseUrl?: string): string {
  return `${resolveDownloadsBaseUrl(rawBaseUrl)}/${capabilityStatementFile}`;
}
