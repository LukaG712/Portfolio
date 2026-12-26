import type { ReactNode } from "react";
import { Drawer } from "@base-ui/react/drawer";
import { X } from "lucide-react";
import { cn } from "../cn";

export type BaseDrawerSide = "right" | "bottom";

export interface BaseDrawerProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: ReactNode;
  title: string;
  description?: string;
  side?: BaseDrawerSide;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/** Swipeable sheet/drawer built on @base-ui/react/drawer. */
export function BaseDrawer({
  open,
  defaultOpen,
  onOpenChange,
  trigger,
  title,
  description,
  side = "right",
  children,
  footer,
  className
}: BaseDrawerProps) {
  const swipeDirection = side === "bottom" ? "down" : "right";

  return (
    <Drawer.Root
      open={open}
      defaultOpen={defaultOpen}
      swipeDirection={swipeDirection}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      {trigger && (
        <Drawer.Trigger
          nativeButton={typeof trigger === "string"}
          render={
            typeof trigger === "string" ? (
              <button
                type="button"
                className="inline-flex h-9 items-center justify-center rounded-sm border border-border-strong bg-surface px-3.5 font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
              />
            ) : (
              <span className="inline-flex" />
            )
          }
        >
          {trigger}
        </Drawer.Trigger>
      )}
      <Drawer.Portal>
        <Drawer.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] transition-opacity duration-200 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0" />
        <Drawer.Viewport className="fixed inset-0 z-50 flex">
          <Drawer.Popup
            className={cn(
              "flex flex-col bg-surface-elevated text-foreground shadow-lg transition-transform duration-200",
              side === "right"
                ? "ml-auto h-full w-[min(420px,92vw)] border-l border-border-strong data-[starting-style]:translate-x-full data-[ending-style]:translate-x-full"
                : "mt-auto w-full max-h-[85vh] rounded-t-md border-t border-border-strong data-[starting-style]:translate-y-full data-[ending-style]:translate-y-full",
              className
            )}
          >
            <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-4">
              <div className="space-y-1">
                <Drawer.Title className="m-0 font-sans text-base font-semibold tracking-tight text-foreground">
                  {title}
                </Drawer.Title>
                {description && (
                  <Drawer.Description className="m-0 text-xs text-muted-foreground">
                    {description}
                  </Drawer.Description>
                )}
              </div>
              <Drawer.Close
                aria-label="Close drawer"
                className="inline-flex size-7 shrink-0 items-center justify-center rounded-sm border border-transparent text-muted-foreground transition-colors hover:border-border hover:bg-surface hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer"
              >
                <X className="size-4" aria-hidden="true" />
              </Drawer.Close>
            </div>
            <Drawer.Content className="flex-1 overflow-y-auto p-5 text-sm">
              {children}
            </Drawer.Content>
            {footer && (
              <div className="flex items-center justify-end gap-2 border-t border-border px-5 py-3.5">
                {footer}
              </div>
            )}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}
