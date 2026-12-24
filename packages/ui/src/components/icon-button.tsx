import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type IconButtonVariant = "primary" | "ghost" | "tonal" | "frosted" | "outline";
export type IconButtonSize = "sm" | "md" | "lg" | "xl";

const base =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium transition-[color,background-color,border-color,box-shadow,scale,opacity] duration-200 ease-out-quint motion-reduce:transition-none active:scale-press focus-visible:shadow-focus-ring focus-visible:outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0";

const variants: Record<IconButtonVariant, string> = {
  primary:
    "rounded-full p-0 bg-blue-700 text-white shadow-elevation-1 hover:bg-blue-800 focus-visible:bg-blue-700 active:bg-blue-700 disabled:bg-background-tertiary disabled:text-text-disabled disabled:shadow-none",
  ghost:
    "rounded-full p-0 bg-transparent text-text-primary hover:bg-background-tertiary focus-visible:bg-background-tertiary active:text-text-disabled disabled:bg-transparent disabled:text-text-disabled",
  tonal:
    "rounded-40 p-2.5 bg-background-tertiary text-text-primary hover:bg-background-secondary active:bg-background-tertiary disabled:bg-background-tertiary disabled:text-text-disabled",
  frosted:
    "rounded-full p-0 active:scale-95 border border-border-quaternary bg-background-primary-invert/50 text-text-primary-invert backdrop-blur-frost hover:bg-background-primary-invert/60 [&_svg]:size-5",
  outline:
    "rounded-full p-0 border border-border-tertiary bg-background-primary text-text-primary shadow-elevation-1 hover:border-border-primary active:border-border-tertiary disabled:border-transparent disabled:bg-background-primary/85 disabled:text-text-disabled disabled:shadow-none",
};

const sizes: Record<IconButtonSize, string> = {
  sm: "size-8 min-w-8",
  md: "size-9 min-w-9",
  lg: "size-11 min-w-11",
  xl: "size-14 min-w-14",
};

export interface IconButtonVariantOptions {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  className?: string;
}

export function iconButtonVariants({
  variant = "ghost",
  size = "md",
  className,
}: IconButtonVariantOptions = {}): string {
  // The frosted button grows to size-11 on desktop.
  const frostedSize = variant === "frosted" && size === "md" ? "site-desktop:size-11" : "";
  return cn(base, variants[variant], sizes[size], frostedSize, className);
}

export type IconButtonProps = Omit<ComponentProps<"button">, "aria-label"> &
  IconButtonVariantOptions & { "aria-label": string };

export function IconButton({ variant, size, className, type = "button", ...props }: IconButtonProps) {
  return (
    <button
      data-slot="icon-button"
      data-variant={variant ?? "ghost"}
      type={type}
      className={iconButtonVariants({ variant, size, className })}
      {...props}
    />
  );
}
