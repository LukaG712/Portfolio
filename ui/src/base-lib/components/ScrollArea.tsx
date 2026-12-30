import type { ReactNode } from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";
import { cn } from "../cn";

export interface ScrollAreaProps {
  children: ReactNode;
  maxHeight?: number | string;
  className?: string;
}

/** Custom-scrollbar viewport built on @base-ui/react/scroll-area. */
export function ScrollArea({
  children,
  maxHeight = 220,
  className
}: ScrollAreaProps) {
  return (
    <ScrollAreaPrimitive.Root
      className={cn(
        "relative overflow-hidden rounded-md border border-border bg-surface",
        className
      )}
    >
      <ScrollAreaPrimitive.Viewport
        style={{ maxHeight }}
        className="w-full overscroll-contain p-3.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <ScrollAreaPrimitive.Content>{children}</ScrollAreaPrimitive.Content>
      </ScrollAreaPrimitive.Viewport>
      <ScrollAreaPrimitive.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none select-none p-0.5 transition-opacity"
      >
        <ScrollAreaPrimitive.Thumb className="relative flex-1 rounded-full bg-border-strong hover:bg-muted-foreground" />
      </ScrollAreaPrimitive.Scrollbar>
    </ScrollAreaPrimitive.Root>
  );
}
