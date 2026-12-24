import type { ComponentProps, ElementType } from "react";
import { cn } from "../lib/cn";

export type TextShimmerProps = ComponentProps<"span"> & { as?: ElementType };

export function TextShimmer({ as: Tag = "span", className, ...props }: TextShimmerProps) {
  return <Tag data-slot="text-shimmer" className={cn("text-shimmer", className)} {...props} />;
}
