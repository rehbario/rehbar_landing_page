"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/**
 * A number that counts from `from` (or its last shown value) to `value` with
 * an ease-out curve. Tabular digits keep the width steady while it ticks.
 * Reduced motion shows the final value straight away.
 */
export function CountUp({
  value,
  from = value,
  durationMs = 650,
  className,
}: {
  value: number;
  from?: number;
  durationMs?: number;
  className?: string;
}) {
  const [reduced] = useState(prefersReducedMotion);
  const [display, setDisplay] = useState(from);
  const last = useRef(from);

  useEffect(() => {
    if (reduced) return;
    const start = last.current;
    if (start === value) return;

    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / durationMs);
      const eased = 1 - (1 - p) ** 3;
      const v = Math.round(start + (value - start) * eased);
      last.current = v;
      setDisplay(v);
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs, reduced]);

  return (
    <span className={cn("tabular-nums", className)}>
      {reduced ? value : display}
    </span>
  );
}
