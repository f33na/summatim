import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export interface DotPulseProps extends ComponentProps<"span"> {
  /** Accessible name. Without it the dots are decorative. */
  label?: string;
}

export function DotPulse({ label, className, ...props }: DotPulseProps) {
  return (
    <span
      data-slot="dot-pulse"
      role={label ? "status" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("inline-flex items-center gap-1 text-text-primary", className)}
      {...props}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="size-1.5 animate-dot-pulse rounded-full bg-current"
          style={{ animationDelay: i * 0.2 + "s" }}
        />
      ))}
    </span>
  );
}
