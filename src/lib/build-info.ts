/** How `next typegen` writes `compilerOptions.jsx` in the installed Next version. */
const TYPEGEN_JSX = "react-jsx";

export type BuildInfoEnv = {
  version?: string;
  commit?: string;
  dirty?: string;
};

export type BuildInfo = {
  /** `package.json` version, e.g. "0.8.3". */
  version: string;
  /** Short commit the export was built from, or null when git was unavailable. */
  commit: string | null;
  /** True when the tree had uncommitted changes at build time. */
  dirty: boolean;
};

/**
 * The build stamp shown on the privacy page. The version comes from
 * `package.json`; the commit is whatever the build read from git, so two
 * environments can show the same version against different commits until a
 * promote. A missing commit drops the field rather than printing a guess.
 */
export function resolveBuildInfo(env: BuildInfoEnv, fallbackVersion: string): BuildInfo {
  const version = env.version?.trim() || fallbackVersion;
  const commit = env.commit?.trim() || null;
  return {
    version,
    commit,
    dirty: commit !== null && env.dirty?.trim() === "true",
  };
}

/**
 * The dirty flag the build stamp reports. A deploy environment records the
 * verdict itself (`BMC_BUILD_DIRTY`, written by the workflow straight after
 * checkout, before the toolchain rewrites tracked files — `next typegen`
 * touches `tsconfig.json` on every run); anything that is neither true nor
 * false falls back to what the build detected from git.
 */
export function resolveBuildDirty(
  explicit: string | null | undefined,
  detected: "true" | "false",
): "true" | "false" {
  const value = explicit?.trim().toLowerCase();
  return value === "true" || value === "false" ? value : detected;
}

/**
 * The one place the build variables map onto the stamp. The default reads each
 * variable literally (`process.env.NEXT_PUBLIC_…`) because Next inlines
 * NEXT_PUBLIC_* into client bundles only for literal accesses; reading them off
 * a `process.env` passed in would come back empty in the browser.
 */
export function resolveBuildInfoFromEnv(
  env: BuildInfoEnv = {
    version: process.env.NEXT_PUBLIC_BUILD_VERSION,
    commit: process.env.NEXT_PUBLIC_BUILD_COMMIT,
    dirty: process.env.NEXT_PUBLIC_BUILD_DIRTY,
  },
): BuildInfo {
  return resolveBuildInfo(env, "0.0.0");
}

/**
 * The committed `tsconfig.json` as the build will leave it. `next typegen` runs
 * on every build and rewrites a tracked file in place, which stamps `-dirty`
 * into the deployment even when nobody edited anything. Keeping the committed
 * file in the shape the toolchain writes is what stops that: whatever this
 * returns is what should be in git.
 *
 * The `jsx` value is not a design choice. Next 15 leaves `preserve`, Next 16
 * rewrites it to `react-jsx`, and a version range that lets `npm ci` pick either
 * makes one environment rewrite a file the other left alone. A test compares the
 * committed file with this, so a mismatch fails on every toolchain rather than
 * only on the one that happened to run.
 */
export function tsconfigMatchesBuild(tsconfig: Record<string, unknown>): Record<string, unknown> {
  const compilerOptions = tsconfig.compilerOptions as Record<string, unknown> | undefined;
  if (!compilerOptions) return tsconfig;
  return { ...tsconfig, compilerOptions: { ...compilerOptions, jsx: TYPEGEN_JSX } };
}

export function formatBuildStamp(info: BuildInfo): string {
  const revision = info.commit ? `${info.commit}${info.dirty ? "-dirty" : ""}` : null;
  return revision
    ? `Site version ${info.version} · ${revision}`
    : `Site version ${info.version}`;
}
