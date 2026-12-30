import type { ReactElement, ReactNode } from "react";
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { cn } from "../cn";

export type TooltipSide = "top" | "bottom" | "left" | "right";

export interface TooltipProviderProps {
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

/** Shared delay group provider for Tooltip instances. */
export function TooltipProvider({
  delay = 250,
  closeDelay = 80,
  children
}: TooltipProviderProps) {
  return (
    <TooltipPrimitive.Provider delay={delay} closeDelay={closeDelay}>
      {children}
    </TooltipPrimitive.Provider>
  );
}

export interface TooltipProps {
  content: ReactNode;
  side?: TooltipSide;
  children: ReactElement;
  className?: string;
}

/** Accessible hover/focus tooltip built on @base-ui/react/tooltip. */
export function Tooltip({
  content,
  side = "top",
  children,
  className
}: TooltipProps) {
  return (
    <TooltipPrimitive.Root>
      <TooltipPrimitive.Trigger render={children} />
      <TooltipPrimitive.Portal>
        <TooltipPrimitive.Positioner side={side} sideOffset={8} className="z-50">
          <TooltipPrimitive.Popup
            className={cn(
              "rounded-sm border border-border-strong bg-surface-elevated px-2.5 py-1.5 font-mono text-xs text-foreground shadow-sm transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            {content}
          </TooltipPrimitive.Popup>
        </TooltipPrimitive.Positioner>
      </TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}
