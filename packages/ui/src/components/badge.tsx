import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type BadgeVariant = "neutral" | "brand" | "success" | "warning" | "error" | "outline";
export type BadgeSize = "sm" | "md";

const variants: Record<BadgeVariant, string> = {
  neutral: "bg-background-secondary text-text-primary",
  brand: "bg-blue-700 text-text-on-brand",
  success: "bg-success-surface text-success",
  warning: "bg-warning-surface text-warning",
  error: "bg-destructive-surface text-destructive-surface-text",
  outline: "border border-border-secondary bg-transparent text-text-primary",
};

const sizes: Record<BadgeSize, string> = {
  sm: "type-label-s px-2.5 py-1",
  md: "type-label-m px-3 py-1.5",
};

export interface BadgeProps extends ComponentProps<"span"> {
  variant?: BadgeVariant;
  size?: BadgeSize;
}

export function Badge({ variant = "neutral", size = "md", className, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      data-variant={variant}
      className={cn("inline-flex items-center gap-1.5 whitespace-nowrap rounded-pill", variants[variant], sizes[size], className)}
      {...props}
    />
  );
}
