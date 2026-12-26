import type { ReactNode } from "react";
import { PreviewCard } from "@base-ui/react/preview-card";
import { cn } from "../cn";

export interface BasePreviewCardProps {
  trigger: ReactNode;
  children: ReactNode;
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
}

/** Hover/focus preview card built on @base-ui/react/preview-card. */
export function BasePreviewCard({
  trigger,
  children,
  side = "bottom",
  align = "start",
  className
}: BasePreviewCardProps) {
  return (
    <PreviewCard.Root>
      <PreviewCard.Trigger className="inline-flex items-center font-mono text-[13px] text-foreground underline decoration-border-strong underline-offset-4 transition-colors hover:decoration-signal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
        {trigger}
      </PreviewCard.Trigger>
      <PreviewCard.Portal>
        <PreviewCard.Positioner side={side} align={align} sideOffset={8} className="z-50">
          <PreviewCard.Popup
            className={cn(
              "w-72 rounded-md border border-border-strong bg-surface-elevated p-3.5 text-sm text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            {children}
          </PreviewCard.Popup>
        </PreviewCard.Positioner>
      </PreviewCard.Portal>
    </PreviewCard.Root>
  );
}
