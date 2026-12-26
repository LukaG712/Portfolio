import type { ReactNode } from "react";
import { Toast } from "@base-ui/react/toast";
import { X } from "lucide-react";
import { cn } from "../cn";

export type BaseToastTone = "neutral" | "success" | "warning" | "danger";

export interface BaseToastInput {
  title: string;
  description?: string;
  tone?: BaseToastTone;
  timeout?: number;
}

const TONE_BORDER: Record<BaseToastTone, string> = {
  neutral: "border-border-strong",
  success: "border-success/60",
  warning: "border-warning/60",
  danger: "border-danger/60"
};

function BaseToastViewport() {
  const { toasts } = Toast.useToastManager();

  return (
    <Toast.Portal>
      <Toast.Viewport className="fixed right-4 bottom-4 z-50 flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2 outline-none">
        {toasts.map((toast) => {
          const tone = (toast.type as BaseToastTone | undefined) ?? "neutral";
          return (
            <Toast.Root
              key={toast.id}
              toast={toast}
              className={cn(
                "rounded-md border bg-surface-elevated p-3.5 text-foreground shadow-lg transition-all duration-150 data-[starting-style]:translate-y-2 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0",
                TONE_BORDER[tone]
              )}
            >
              <Toast.Content className="flex items-start justify-between gap-3">
                <div className="space-y-0.5">
                  <Toast.Title className="m-0 font-mono text-[13px] font-medium text-foreground" />
                  <Toast.Description className="m-0 text-xs text-muted-foreground" />
                </div>
                <Toast.Close
                  aria-label="Dismiss notification"
                  className="inline-flex size-6 shrink-0 items-center justify-center rounded-sm text-muted-foreground transition-colors hover:bg-surface hover:text-foreground cursor-pointer"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </Toast.Close>
              </Toast.Content>
            </Toast.Root>
          );
        })}
      </Toast.Viewport>
    </Toast.Portal>
  );
}

/** Toast provider + viewport built on @base-ui/react/toast. */
export function BaseToastProvider({ children }: { children: ReactNode }) {
  return (
    <Toast.Provider timeout={4500} limit={4}>
      {children}
      <BaseToastViewport />
    </Toast.Provider>
  );
}

/** Hook returning a typed `toast()` helper for BaseToastProvider. */
export function useBaseToast() {
  const manager = Toast.useToastManager();

  return {
    toast: ({ title, description, tone = "neutral", timeout }: BaseToastInput) =>
      manager.add({
        title,
        description,
        type: tone,
        timeout
      }),
    close: manager.close
  };
}
