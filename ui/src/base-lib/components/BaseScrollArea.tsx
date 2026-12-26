import type { ReactNode } from "react";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { cn } from "../cn";

export interface BaseScrollAreaProps {
  children: ReactNode;
  maxHeight?: number | string;
  className?: string;
}

/** Custom-scrollbar viewport built on @base-ui/react/scroll-area. */
export function BaseScrollArea({
  children,
  maxHeight = 220,
  className
}: BaseScrollAreaProps) {
  return (
    <ScrollArea.Root
      className={cn(
        "relative overflow-hidden rounded-md border border-border bg-surface",
        className
      )}
    >
      <ScrollArea.Viewport
        style={{ maxHeight }}
        className="w-full overscroll-contain p-3.5 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
      >
        <ScrollArea.Content>{children}</ScrollArea.Content>
      </ScrollArea.Viewport>
      <ScrollArea.Scrollbar
        orientation="vertical"
        className="flex w-2 touch-none select-none p-0.5 transition-opacity"
      >
        <ScrollArea.Thumb className="relative flex-1 rounded-full bg-border-strong hover:bg-muted-foreground" />
      </ScrollArea.Scrollbar>
    </ScrollArea.Root>
  );
}
