import type { ComponentProps } from "react";
import { cn } from "../lib/cn";

export type CardVariant = "surface" | "outline" | "elevated";

const variants: Record<CardVariant, string> = {
  surface: "bg-background-tertiary",
  outline: "border border-border-tertiary bg-background-primary",
  elevated: "bg-background-primary shadow-elevation-1",
};

const interactiveClasses =
  "cursor-pointer transition-[transform,box-shadow,background-color,border-color] duration-200 ease-out-quint motion-reduce:transition-none hover:-translate-y-0.5 hover:shadow-elevation-2 active:scale-press active:translate-y-0 focus-visible:shadow-focus-ring focus-visible:outline-none";

export interface CardProps extends ComponentProps<"div"> {
  variant?: CardVariant;
  /** Adds hover, press and focus styles. Pass tabIndex, role or render the Card inside a link for keyboard use. */
  interactive?: boolean;
}

export function Card({ variant = "surface", interactive = false, className, ...props }: CardProps) {
  return (
    <div
      data-slot="card"
      data-variant={variant}
      className={cn("flex flex-col gap-4 rounded-32 p-6 text-text-primary", variants[variant], interactive && interactiveClasses, className)}
      {...props}
    />
  );
}

export function CardHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-header" className={cn("flex flex-col gap-1", className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h3">) {
  return <h3 data-slot="card-title" className={cn("type-card-title text-text-primary", className)} {...props} />;
}

export function CardDescription({ className, ...props }: ComponentProps<"p">) {
  return <p data-slot="card-description" className={cn("type-body-m text-text-secondary", className)} {...props} />;
}

export function CardContent({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-content" className={cn("type-body-m", className)} {...props} />;
}

export function CardFooter({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="card-footer" className={cn("mt-auto flex items-center gap-3", className)} {...props} />;
}
