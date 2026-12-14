"use client";

import { useEffect } from "react";

/**
 * Plays the one-shot `.reveal` entrance (see globals.css) as blocks scroll in.
 *
 * Progressive: the server HTML is fully visible. Only blocks that start below
 * the fold are hidden (`reveal-pending`), and only when JS runs and the user
 * allows motion. Anything already on screen is left alone, so nothing flashes.
 *
 * Render it inside each page, after the content, never in the root layout: a
 * page hydrates in its own Suspense boundary, and the layout's effects can run
 * before it does. Touching classes on not-yet-hydrated markup is a hydration
 * mismatch. Inside the page, this effect runs once that markup is hydrated.
 */
export function RevealObserver() {
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.replace("reveal-pending", "reveal-in");
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    const fold = window.innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>(
      ".reveal:not(.reveal-in)",
    )) {
      if (el.getBoundingClientRect().top < fold) continue;
      el.classList.add("reveal-pending");
      io.observe(el);
    }

    return () => io.disconnect();
  }, []);

  return null;
}
