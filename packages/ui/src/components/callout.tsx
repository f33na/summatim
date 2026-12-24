import type { ComponentProps, ReactNode } from "react";
import { cn } from "../lib/cn";
import { AlertIcon, InfoIcon, SuccessIcon, WarningIcon } from "./icons";

export type CalloutVariant = "info" | "error" | "warning" | "success";

const variants: Record<CalloutVariant, string> = {
  info: "bg-notice-info-surface text-notice-info-text",
  error: "bg-notice-error-surface text-notice-error-text",
  warning: "bg-warning-surface text-warning",
  success: "bg-success-surface text-success",
};

const icons: Record<CalloutVariant, ReactNode> = {
  info: <InfoIcon />,
  error: <AlertIcon />,
  warning: <WarningIcon />,
  success: <SuccessIcon />,
};

export interface CalloutProps extends Omit<ComponentProps<"div">, "title"> {
  variant?: CalloutVariant;
  title?: ReactNode;
  /** Replaces the default icon. Pass null to hide it. */
  icon?: ReactNode;
}

export function Callout({ variant = "info", title, icon, className, children, ...props }: CalloutProps) {
  return (
    <div
      data-slot="callout"
      data-variant={variant}
      role={variant === "error" ? "alert" : "status"}
      className={cn("flex items-center gap-3 rounded-32 py-4 ps-5 pe-6 type-body-m", variants[variant], className)}
      {...props}
    >
      <span className="flex shrink-0">{icon === undefined ? icons[variant] : icon}</span>
      <div className="min-w-0 flex-1 break-words">
        {title ? <span className="type-body-m-emphasis block">{title}</span> : null}
        {children}
      </div>
    </div>
  );
}
