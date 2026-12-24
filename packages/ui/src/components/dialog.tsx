"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { cn } from "../lib/cn";
import { IconButton } from "./icon-button";
import { CloseIcon } from "./icons";

type Styled<T extends React.ElementType> = Omit<ComponentProps<T>, "className"> & {
  className?: string;
};

export type DialogSize = "xs" | "sm" | "md" | "lg";

const sizeClasses: Record<DialogSize, string> = {
  xs: "max-w-(--container-dialog-xs)",
  sm: "max-w-(--container-dialog-sm)",
  md: "max-w-(--container-dialog-md)",
  lg: "max-w-(--container-dialog-lg)",
};

export const DialogRoot = BaseDialog.Root;
export const Dialog = BaseDialog.Root;

export function DialogTrigger(props: ComponentProps<typeof BaseDialog.Trigger>) {
  return <BaseDialog.Trigger data-slot="dialog-trigger" {...props} />;
}

export function DialogClose(props: ComponentProps<typeof BaseDialog.Close>) {
  return <BaseDialog.Close data-slot="dialog-close" {...props} />;
}

export function DialogTitle({ className, ...props }: Styled<typeof BaseDialog.Title>) {
  return (
    <BaseDialog.Title
      data-slot="dialog-title"
      className={cn("type-heading-s pr-10 text-text-primary", className)}
      {...props}
    />
  );
}

export function DialogDescription({
  className,
  ...props
}: Styled<typeof BaseDialog.Description>) {
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={cn("type-body-m mt-2 text-text-secondary", className)}
      {...props}
    />
  );
}

export type DialogContentProps = Styled<typeof BaseDialog.Popup> & {
  size?: DialogSize;
  /** Accessible name of the corner close button. */
  closeLabel?: string;
  showClose?: boolean;
};

export function DialogContent({
  className,
  children,
  size = "md",
  closeLabel = "Close",
  showClose = true,
  ...props
}: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 z-scrim bg-scrim backdrop-blur-scrim transition-opacity duration-250 ease-out-quint data-ending-style:opacity-0 data-starting-style:opacity-0 motion-reduce:transition-none"
      />
      <BaseDialog.Popup
        data-slot="dialog-content"
        className={cn(
          "fixed top-1/2 left-1/2 z-modal max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-24 bg-background-primary p-6 text-text-primary shadow-modal outline-none mobile:rounded-surface",
          "origin-top transition-[opacity,scale,translate,filter] duration-460 ease-out-quint motion-reduce:transition-none",
          "data-starting-style:translate-y-[calc(-50%+10px)] data-starting-style:scale-99 data-starting-style:opacity-0 data-starting-style:blur-[calc(6px*var(--motion-blur-scale,1))]",
          "data-ending-style:translate-y-[calc(-50%+10px)] data-ending-style:scale-99 data-ending-style:opacity-0 data-ending-style:duration-200",
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {children}
        {showClose ? (
          <BaseDialog.Close
            data-slot="dialog-close"
            render={<IconButton variant="ghost" size="sm" aria-label={closeLabel} />}
            className="absolute top-3 right-3"
          >
            <CloseIcon />
          </BaseDialog.Close>
        ) : null}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}
