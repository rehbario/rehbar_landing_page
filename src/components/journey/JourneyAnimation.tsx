"use client";

import { useEffect, useState } from "react";
import { stages } from "./journey.config";
import { StageCard } from "./StageCard";
import { ScoreArc } from "./ScoreArc";
import { IconArrowRight } from "@/components/ui/icons";

const LAST = stages.length - 1;

function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

/** The score on screen at a stage: its own, or the last one before it. */
function scoreAt(index: number): number | undefined {
  for (let i = index; i >= 0; i--) {
    const s = stages[i].score;
    if (s !== null) return s;
  }
  return undefined;
}

/**
 * Interactive layer (§10.3). Auto-advances once when it mounts (the island only
 * mounts after scrolling into view); Prev/Next + the stage rail give manual
 * control. Reduced-motion → starts at the final state with no animation.
 */
export function JourneyAnimation() {
  const [reduced] = useState(prefersReducedMotion);
  const [step, setStep] = useState(() => {
    const start = prefersReducedMotion() ? LAST : 0;
    return { current: start, previous: start };
  });
  const [manual, setManual] = useState(false);
  const { current, previous } = step;

  useEffect(() => {
    if (reduced || manual || current >= LAST) return;
    const delay = current === 0 ? 650 : 1100;
    const id = window.setTimeout(
      () =>
        setStep((s) => ({
          current: Math.min(s.current + 1, LAST),
          previous: s.current,
        })),
      delay,
    );
    return () => window.clearTimeout(id);
  }, [current, manual, reduced]);

  const go = (i: number) => {
    setManual(true);
    setStep((s) => ({
      current: Math.max(0, Math.min(LAST, i)),
      previous: s.current,
    }));
  };

  const stage = stages[current];

  return (
    <div className="content-in grid items-center gap-8 md:grid-cols-2">
      <div className="flex justify-center">
        <StageCard stage={stage} fromScore={scoreAt(previous)} />
      </div>

      <div className="w-full">
        {/* Filled chips, no outlines: white = upcoming, teal = done, navy = now */}
        <ol className="mb-4 flex flex-wrap gap-1.5" aria-label="Journey stages">
          {stages.map((s, i) => {
            const active = i === current;
            const done = i < current;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(i)}
                  title={s.label}
                  aria-label={s.label}
                  aria-current={active ? "step" : undefined}
                  className={
                    "min-w-7 rounded-pill px-2.5 py-1 text-[11px] tabular-nums transition-[color,background-color,transform] duration-200 ease-out active:scale-[0.97] " +
                    (active
                      ? "bg-primary font-semibold text-white"
                      : done
                        ? "bg-accent-soft font-medium text-accent"
                        : "bg-white text-muted hover:text-primary")
                  }
                >
                  {i + 1}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="rounded-card bg-white p-3">
          <ScoreArc revealed={current} animate={!reduced} className="w-full" />
        </div>

        {/* Text swaps with the stage: keyed so each label settles in fresh */}
        <p
          key={stage.id}
          className="stage-in mt-4 min-h-[2.75rem] text-sm font-semibold text-primary"
        >
          {current + 1}. {stage.label}
          <span className="block text-xs font-normal text-muted">
            {stage.note}
          </span>
        </p>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => go(current - 1)}
            disabled={current === 0}
            aria-label="Previous stage"
            className="grid size-10 place-items-center rounded-pill bg-white text-primary transition-[color,transform] duration-150 ease-out hover:text-accent active:scale-[0.97] disabled:opacity-40"
          >
            <IconArrowRight className="size-4 rotate-180" />
          </button>
          <button
            type="button"
            onClick={() => go(current + 1)}
            disabled={current === LAST}
            aria-label="Next stage"
            className="grid size-10 place-items-center rounded-pill bg-white text-primary transition-[color,transform] duration-150 ease-out hover:text-accent active:scale-[0.97] disabled:opacity-40"
          >
            <IconArrowRight className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
