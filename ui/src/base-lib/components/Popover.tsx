import type { ReactNode } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "../cn";

export type PopoverSide = "top" | "bottom" | "left" | "right";
export type PopoverAlign = "start" | "center" | "end";

export interface PopoverProps {
  trigger: ReactNode;
  title?: string;
  description?: string;
  children: ReactNode;
  side?: PopoverSide;
  align?: PopoverAlign;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Collision-aware floating popover built on @base-ui/react/popover. */
export function Popover({
  trigger,
  title,
  description,
  children,
  side = "bottom",
  align = "center",
  open,
  onOpenChange,
  className
}: PopoverProps) {
  return (
    <PopoverPrimitive.Root
      open={open}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
    >
      <PopoverPrimitive.Trigger className="inline-flex h-9 items-center justify-center rounded-sm border border-border-strong bg-surface px-3.5 font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
        {trigger}
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <PopoverPrimitive.Popup
            className={cn(
              "w-72 rounded-md border border-border-strong bg-surface-elevated p-3.5 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            <PopoverPrimitive.Arrow className="data-[side=bottom]:-top-1.5 data-[side=top]:-bottom-1.5 data-[side=left]:-right-1.5 data-[side=right]:-left-1.5 flex">
              <span className="size-2.5 rotate-45 border border-border-strong bg-surface-elevated" />
            </PopoverPrimitive.Arrow>
            {(title || description) && (
              <div className="mb-2 space-y-0.5">
                {title && (
                  <PopoverPrimitive.Title className="m-0 font-mono text-xs font-semibold uppercase tracking-wider text-foreground">
                    {title}
                  </PopoverPrimitive.Title>
                )}
                {description && (
                  <PopoverPrimitive.Description className="m-0 text-xs text-muted-foreground">
                    {description}
                  </PopoverPrimitive.Description>
                )}
              </div>
            )}
            <div className="text-[13px] leading-relaxed text-foreground">
              {children}
            </div>
          </PopoverPrimitive.Popup>
        </PopoverPrimitive.Positioner>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
