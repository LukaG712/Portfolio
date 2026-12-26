import type { ReactNode } from "react";
import { AlertDialog } from "@base-ui/react/alert-dialog";
import { cn } from "../cn";

export interface BaseAlertDialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onConfirm?: () => void;
  danger?: boolean;
  className?: string;
}

/** Confirmation alert dialog built on @base-ui/react/alert-dialog. */
export function BaseAlertDialog({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  onConfirm,
  danger = true,
  className
}: BaseAlertDialogProps) {
  return (
    <AlertDialog.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      {trigger && (
        <AlertDialog.Trigger
          nativeButton={typeof trigger === "string"}
          render={
            typeof trigger === "string" ? (
              <button
                type="button"
                className={cn(
                  "inline-flex h-9 items-center justify-center rounded-sm border px-3.5 font-mono text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
                  danger
                    ? "border-danger bg-danger/15 text-danger hover:bg-danger hover:text-white"
                    : "border-border-strong bg-surface text-foreground hover:bg-surface-hover"
                )}
              />
            ) : (
              <span className="inline-flex" />
            )
          }
        >
          {trigger}
        </AlertDialog.Trigger>
      )}
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] transition-opacity duration-150 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <AlertDialog.Popup
          className={cn(
            "fixed top-1/2 left-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-md border border-border-strong bg-surface-elevated p-5 text-foreground shadow-lg transition-all duration-150 data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
            className
          )}
        >
          <AlertDialog.Title className="m-0 font-sans text-base font-semibold tracking-tight text-foreground">
            {title}
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-1.5 mb-0 text-[13px] leading-relaxed text-muted-foreground">
            {description}
          </AlertDialog.Description>
          <div className="mt-5 flex items-center justify-end gap-2">
            <AlertDialog.Close className="inline-flex h-9 items-center justify-center rounded-sm border border-border-strong bg-surface px-3.5 font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
              {cancelLabel}
            </AlertDialog.Close>
            <AlertDialog.Close
              onClick={() => onConfirm?.()}
              className={cn(
                "inline-flex h-9 items-center justify-center rounded-sm border px-3.5 font-mono text-[13px] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer",
                danger
                  ? "border-danger bg-danger text-white hover:opacity-90"
                  : "border-accent bg-accent text-accent-foreground hover:opacity-90"
              )}
            >
              {confirmLabel}
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
