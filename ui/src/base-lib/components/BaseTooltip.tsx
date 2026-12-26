import type { ReactElement, ReactNode } from "react";
import { Tooltip } from "@base-ui/react/tooltip";
import { cn } from "../cn";

export type BaseTooltipSide = "top" | "bottom" | "left" | "right";

export interface BaseTooltipProviderProps {
  delay?: number;
  closeDelay?: number;
  children: ReactNode;
}

/** Shared delay group provider for BaseTooltip instances. */
export function BaseTooltipProvider({
  delay = 250,
  closeDelay = 80,
  children
}: BaseTooltipProviderProps) {
  return (
    <Tooltip.Provider delay={delay} closeDelay={closeDelay}>
      {children}
    </Tooltip.Provider>
  );
}

export interface BaseTooltipProps {
  content: ReactNode;
  side?: BaseTooltipSide;
  children: ReactElement;
  className?: string;
}

/** Accessible hover/focus tooltip built on @base-ui/react/tooltip. */
export function BaseTooltip({
  content,
  side = "top",
  children,
  className
}: BaseTooltipProps) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={children} />
      <Tooltip.Portal>
        <Tooltip.Positioner side={side} sideOffset={8} className="z-50">
          <Tooltip.Popup
            className={cn(
              "rounded-sm border border-border-strong bg-surface-elevated px-2.5 py-1.5 font-mono text-xs text-foreground shadow-sm transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            {content}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}
