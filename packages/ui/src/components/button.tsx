import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type ButtonVariant = "primary" | "ghost" | "frosted" | "link";
export type ButtonSize = "sm" | "md" | "lg";

const base =
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 font-medium transition-[color,background-color,border-color,box-shadow,scale,opacity] duration-200 ease-out-quint motion-reduce:transition-none active:scale-press focus-visible:shadow-focus-ring focus-visible:outline-none disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0";

const sizes: Record<ButtonSize, string> = {
  sm: "h-9 min-h-9 rounded-40 px-3 type-body-m leading-9",
  md: "h-11 min-h-11 rounded-40 px-5 type-body-m leading-11",
  lg: "h-14 min-h-14 rounded-40 px-6 type-body-m leading-14",
};

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-blue-700 text-white shadow-elevation-1 hover:bg-blue-800 focus-visible:bg-blue-700 active:bg-blue-700 active:shadow-none disabled:bg-blue-700-10 disabled:text-text-disabled disabled:shadow-none",
  ghost:
    "bg-transparent hover:bg-background-tertiary focus-visible:bg-background-tertiary active:text-text-disabled disabled:bg-transparent disabled:text-text-disabled",
  frosted:
    "border border-border-quaternary bg-background-primary-invert/50 text-text-primary-invert backdrop-blur-frost hover:bg-background-primary-invert/60 active:bg-background-primary-invert/60",
  link: "max-w-full rounded-8 bg-transparent hover:underline focus-visible:underline decoration-[max(1.5px,0.03em)] underline-offset-[max(4px,0.12em)] px-2 h-auto min-h-0 font-normal active:scale-100",
};

export interface ButtonVariantOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonVariants({
  variant = "primary",
  size = "md",
  className,
}: ButtonVariantOptions = {}): string {
  // The link variant has its own box, so the size classes would fight it.
  return cn(base, variant === "link" ? "type-body-m" : sizes[size], variants[variant], className);
}

export type ButtonProps = ComponentProps<"button"> & Pick<ButtonVariantOptions, "variant" | "size">;

export function Button({ variant, size, className, type = "button", ...props }: ButtonProps) {
  return (
    <button
      data-slot="button"
      data-variant={variant ?? "primary"}
      type={type}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  );
}
