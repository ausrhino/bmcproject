import { rmSync, statSync } from "node:fs";
import { join } from "node:path";

const capabilityStatementFilename = "BMC-Capability-Statement-2026.pdf";
const outputPdf = join(process.cwd(), "out", "downloads", capabilityStatementFilename);
const downloadsBaseUrl = process.env.NEXT_PUBLIC_DOWNLOADS_BASE_URL?.replace(/\/$/, "");
const configuredCapabilityStatementUrl =
  process.env.NEXT_PUBLIC_CAPABILITY_STATEMENT_URL ??
  (downloadsBaseUrl ? `${downloadsBaseUrl}/${capabilityStatementFilename}` : undefined);
const usesExternalCapabilityStatement =
  Boolean(configuredCapabilityStatementUrl) &&
  !configuredCapabilityStatementUrl.startsWith("/");

if (!usesExternalCapabilityStatement) {
  process.exit(0);
}

try {
  const file = statSync(outputPdf);
  rmSync(outputPdf, { force: true });
  console.log(
    `Removed ${outputPdf} from static export (${(file.size / 1024 / 1024).toFixed(1)} MiB); using external downloads URL instead.`,
  );
} catch (error) {
  if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") {
    process.exit(0);
  }

  throw error;
}
