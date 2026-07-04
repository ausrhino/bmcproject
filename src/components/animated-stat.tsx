"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type AnimatedStatProps = {
  value: string;
  label: string;
  size?: "md" | "lg";
  className?: string;
  durationMs?: number;
};

type ParsedValue = {
  endValue: number;
  prefix: string;
  suffix: string;
  useGrouping: boolean;
};

function parseValue(value: string): ParsedValue | null {
  const numericPart = value.replace(/[^\d]/g, "");
  if (!numericPart) {
    return null;
  }

  const firstDigitIndex = value.search(/\d/);
  const trailingSuffixMatch = value.match(/[^\d]*$/);

  return {
    endValue: Number.parseInt(numericPart, 10),
    prefix: firstDigitIndex > 0 ? value.slice(0, firstDigitIndex) : "",
    suffix: trailingSuffixMatch ? trailingSuffixMatch[0] : "",
    useGrouping: value.includes(","),
  };
}

function formatValue(value: number, parsed: ParsedValue) {
  const formatted = parsed.useGrouping
    ? new Intl.NumberFormat("en-AU").format(value)
    : value.toString();

  return `${parsed.prefix}${formatted}${parsed.suffix}`;
}

export function AnimatedStat({
  value,
  label,
  size = "md",
  className,
  durationMs = 10200,
}: AnimatedStatProps) {
  const parsed = useMemo(() => parseValue(value), [value]);
  const [displayValue, setDisplayValue] = useState(parsed?.endValue ?? 0);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!parsed || !rootRef.current) {
      return;
    }

    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mediaQuery.matches) {
      setDisplayValue(parsed.endValue);
      return;
    }

    let animationFrame = 0;
    let observer: IntersectionObserver | null = null;
    let hasAnimated = false;

    const animate = (startTime: number) => (timestamp: number) => {
      const progress = Math.min((timestamp - startTime) / durationMs, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(parsed.endValue * easedProgress));

      if (progress < 1) {
        animationFrame = window.requestAnimationFrame(animate(startTime));
        return;
      }

      setDisplayValue(parsed.endValue);
      hasAnimated = true;
    };

    observer = new IntersectionObserver(
      (entries) => {
        const isVisible = entries.some((entry) => entry.isIntersecting);
        if (!isVisible || hasAnimated) {
          return;
        }

        observer?.disconnect();
        setDisplayValue(0);
        animationFrame = window.requestAnimationFrame((timestamp) => {
          animationFrame = window.requestAnimationFrame(animate(timestamp));
        });
      },
      { threshold: 0.35 }
    );

    observer.observe(rootRef.current);

    const handleMotionChange = (event: MediaQueryListEvent) => {
      if (!event.matches) {
        return;
      }

      window.cancelAnimationFrame(animationFrame);
      observer?.disconnect();
      setDisplayValue(parsed.endValue);
      hasAnimated = true;
    };

    mediaQuery.addEventListener("change", handleMotionChange);

    return () => {
      window.cancelAnimationFrame(animationFrame);
      observer?.disconnect();
      mediaQuery.removeEventListener("change", handleMotionChange);
    };
  }, [durationMs, parsed]);

  const renderedValue = parsed ? formatValue(displayValue, parsed) : value;

  return (
    <div ref={rootRef} className={cn("min-w-0", className)}>
      <p
        className={cn(
          "font-display font-semibold tracking-tight text-foreground tabular-nums",
          size === "lg" ? "text-4xl sm:text-5xl" : "text-2xl sm:text-3xl"
        )}
      >
        {renderedValue}
      </p>
      <p className="mt-1.5 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </p>
    </div>
  );
}
