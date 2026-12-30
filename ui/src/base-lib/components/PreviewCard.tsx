import type { ReactNode } from "react";
import { PreviewCard as PreviewCardPrimitive } from "@base-ui/react/preview-card";
import { cn } from "../cn";

export interface PreviewCardProps {
  trigger: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
}

/** Hover/focus preview card built on @base-ui/react/preview-card. */
export function PreviewCard({
  trigger,
  children,
  side = "bottom",
  align = "start",
  className
}: PreviewCardProps) {
  return (
    <PreviewCardPrimitive.Root>
      <PreviewCardPrimitive.Trigger className="inline-flex items-center font-mono text-[13px] text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
        {trigger}
      </PreviewCardPrimitive.Trigger>
      <PreviewCardPrimitive.Portal>
        <PreviewCardPrimitive.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <PreviewCardPrimitive.Popup
            className={cn(
              "w-72 rounded-md border border-border-strong bg-surface-elevated p-3.5 text-sm text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            {children}
          </PreviewCardPrimitive.Popup>
        </PreviewCardPrimitive.Positioner>
      </PreviewCardPrimitive.Portal>
    </PreviewCardPrimitive.Root>
  );
}
