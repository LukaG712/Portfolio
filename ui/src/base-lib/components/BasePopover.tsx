import type { ReactNode } from "react";
import { Popover } from "@base-ui/react/popover";
import { cn } from "../cn";

export type BasePopoverSide = "top" | "bottom" | "left" | "right";
export type BasePopoverAlign = "start" | "center" | "end";

export interface BasePopoverProps {
  trigger: ReactNode;
  title?: string;
  description?: string;
  children: ReactNode;
  side?: BasePopoverSide;
  align?: BasePopoverAlign;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Collision-aware floating popover built on @base-ui/react/popover. */
export function BasePopover({
  trigger,
  title,
  description,
  children,
  side = "bottom",
  align = "center",
  open,
  onOpenChange,
  className
}: BasePopoverProps) {
  return (
    <Popover.Root
      open={open}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      <Popover.Trigger className="inline-flex h-9 items-center justify-center rounded-sm border border-border-strong bg-surface px-3.5 font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
        {trigger}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <Popover.Popup
            className={cn(
              "w-72 rounded-md border border-border-strong bg-surface-elevated p-3.5 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            <Popover.Arrow className="data-[side=bottom]:-top-1.5 data-[side=top]:-bottom-1.5 data-[side=left]:-right-1.5 data-[side=right]:-left-1.5 flex">
              <span className="size-2.5 rotate-45 border border-border-strong bg-surface-elevated" />
            </Popover.Arrow>
            {(title || description) && (
              <div className="mb-2 space-y-0.5">
                {title && (
                  <Popover.Title className="m-0 font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                    {title}
                  </Popover.Title>
                )}
                {description && (
                  <Popover.Description className="m-0 text-xs text-muted-foreground">
                    {description}
                  </Popover.Description>
                )}
              </div>
            )}
            <div className="text-[13px] leading-relaxed text-foreground">
              {children}
            </div>
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
}
