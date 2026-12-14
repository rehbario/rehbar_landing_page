import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Eyebrow({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        // -mr cancels the tracking after the last letter (optical centring)
        "-mr-[0.12em] text-xs font-semibold uppercase tracking-[0.12em] text-accent",
        className,
      )}
    >
      {children}
    </p>
  );
}
