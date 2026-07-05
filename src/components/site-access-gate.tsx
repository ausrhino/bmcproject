"use client";

import { useEffect, useMemo, useState } from "react";
import { AlertTriangle, LockKeyhole } from "lucide-react";
import { Container } from "@/components/container";
import { Button } from "@/components/ui/button";

const storageKey = "bmc-site-access-unlocked";

type SiteAccessGateProps = {
  enabled: boolean;
  password: string;
  children: React.ReactNode;
};

export function SiteAccessGate({
  enabled,
  password,
  children,
}: SiteAccessGateProps) {
  const [attempt, setAttempt] = useState("");
  const [error, setError] = useState("");
  const [isUnlocked, setIsUnlocked] = useState(false);

  const isConfigured = useMemo(() => password.length > 0, [password]);

  useEffect(() => {
    if (!enabled || !isConfigured) {
      return;
    }

    try {
      setIsUnlocked(window.sessionStorage.getItem(storageKey) === "true");
    } catch {
      setIsUnlocked(false);
    }
  }, [enabled, isConfigured]);

  if (!enabled) {
    return <>{children}</>;
  }

  if (isUnlocked) {
    return <>{children}</>;
  }

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!isConfigured) {
      setError("This development gate is enabled but no password has been configured.");
      return;
    }

    if (attempt !== password) {
      setError("Incorrect password. Access to this development site is restricted.");
      return;
    }

    try {
      window.sessionStorage.setItem(storageKey, "true");
    } catch {
      // Ignore storage access issues and continue for the current session.
    }

    setError("");
    setAttempt("");
    setIsUnlocked(true);
  };

  return (
    <main className="dark relative min-h-screen overflow-hidden bg-background text-foreground">
      <div aria-hidden className="absolute inset-0 bg-blueprint opacity-30" />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(circle_at_top,_color-mix(in_srgb,var(--highlight)_20%,transparent),_transparent_38%),linear-gradient(135deg,color-mix(in_srgb,var(--background)_80%,transparent),transparent_65%)]"
      />
      <Container className="relative flex min-h-screen items-center py-12">
        <div className="grid w-full gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <section className="flex flex-col justify-center">
            <div className="flex h-16 items-center">
              <img
                src="/assets/brand/logos/bmc-group-logo-white.png"
                alt="BMC Group"
                width={2582}
                height={1378}
                className="block h-[3.375rem] w-auto object-contain sm:h-[3.75rem]"
              />
            </div>
            <p className="font-mono text-xs uppercase tracking-[0.32em] text-highlight">
              BMC Group Development Site
            </p>
            <h1 className="mt-5 max-w-2xl font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
              Restricted access. This site is currently in development.
            </h1>
            <div className="mt-6 max-w-2xl border border-border bg-card/70 p-5 backdrop-blur-sm">
              <div className="flex items-start gap-3">
                <AlertTriangle className="mt-0.5 size-5 shrink-0 text-highlight" />
                <div>
                  <p className="font-mono text-[0.7rem] uppercase tracking-[0.24em] text-highlight">
                    Warning
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
                    This is a development site for BMC Group, developed by Sentinel Data
                    Solutions. Unauthorised access, copying, or distribution is not
                    permitted.
                  </p>
                </div>
              </div>
            </div>
            <p className="mt-6 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Enter the password provided by the project team to continue to the preview.
            </p>
          </section>

          <section className="border border-border bg-card/90 p-6 shadow-xl shadow-black/10 backdrop-blur-sm sm:p-8">
            <div className="flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <LockKeyhole className="size-5" />
              </div>
              <div>
                <p className="font-mono text-[0.7rem] uppercase tracking-[0.24em] text-primary">
                  Access Gate
                </p>
                <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight text-card-foreground">
                  Password required
                </h2>
              </div>
            </div>

            <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <label
                  htmlFor="site-gate-password"
                  className="font-mono text-[0.7rem] uppercase tracking-[0.22em] text-muted-foreground"
                >
                  Development password
                </label>
                <input
                  id="site-gate-password"
                  type="password"
                  value={attempt}
                  onChange={(event) => {
                    setAttempt(event.target.value);
                    if (error) {
                      setError("");
                    }
                  }}
                  className="h-12 w-full border border-input bg-background px-4 text-base text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-ring/30"
                  autoComplete="current-password"
                  spellCheck={false}
                />
              </div>
              {error ? (
                <p className="border border-destructive/25 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                  {error}
                </p>
              ) : null}
              {!isConfigured ? (
                <p className="border border-highlight/25 bg-highlight/10 px-4 py-3 text-sm text-foreground">
                  The gate is enabled but no password is configured in the environment.
                </p>
              ) : null}
              <Button type="submit" size="lg" className="w-full sm:w-auto">
                Enter development site
              </Button>
            </form>
          </section>
        </div>
      </Container>
    </main>
  );
}
