import { Children, cloneElement, isValidElement } from "react";
import type { ComponentProps, CSSProperties, ElementType } from "react";
import { cn } from "../lib/cn";

type CSSVars = CSSProperties & Record<`--${string}`, string | number>;

export type StaggerProps = ComponentProps<"div"> & {
  as?: ElementType;
  /** Seconds between children. */
  delay?: number;
  /** Seconds each child takes to enter. */
  duration?: number;
  /** Index offset: delays the first child by start * delay. */
  start?: number;
};

export function Stagger({ as: Tag = "div", delay, duration, start, className, style, children, ...props }: StaggerProps) {
  const vars: CSSVars = { ...style };
  if (delay !== undefined) vars["--stagger-delay"] = delay + "s";
  if (duration !== undefined) vars["--stagger-duration"] = duration + "s";
  if (start !== undefined) vars["--stagger-start"] = start;
  // Only elements can carry the index; text nodes are left as they are.
  const items = Children.toArray(children).map((child, index) => {
    if (!isValidElement<{ style?: CSSProperties }>(child)) return child;
    const childStyle: CSSVars = { ...child.props.style, "--stagger-index": index };
    return cloneElement(child, { style: childStyle });
  });
  return (
    <Tag data-slot="stagger" className={cn("stagger-entrance", className)} style={vars} {...props}>
      {items}
    </Tag>
  );
}
