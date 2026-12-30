import type { ReactNode } from "react";
import { Collapsible as CollapsiblePrimitive } from "@base-ui/react/collapsible";
import { ChevronRight } from "lucide-react";
import { cn } from "../cn";

export interface CollapsibleProps {
  triggerLabel: string;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: ReactNode;
  className?: string;
}

/** Single-section disclosure panel built on @base-ui/react/collapsible. */
export function Collapsible({
  triggerLabel,
  defaultOpen = false,
  open,
  onOpenChange,
  children,
  className
}: CollapsibleProps) {
  return (
    <CollapsiblePrimitive.Root
      defaultOpen={defaultOpen}
      open={open}
      onOpenChange={(nextOpen) => onOpenChange?.(nextOpen)}
      className={cn(
        "w-full rounded-md border border-border bg-surface",
        className
      )}
    >
      <CollapsiblePrimitive.Trigger className="group flex w-full items-center gap-2 px-3.5 py-2.5 text-left font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring cursor-pointer">
        <ChevronRight
          className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[panel-open]:rotate-90"
          aria-hidden="true"
        />
        <span>{triggerLabel}</span>
      </CollapsiblePrimitive.Trigger>
      <CollapsiblePrimitive.Panel className="bui-collapsible-panel">
        <div className="border-t border-border px-3.5 py-3 text-[13px] leading-relaxed text-muted-foreground">
          {children}
        </div>
      </CollapsiblePrimitive.Panel>
    </CollapsiblePrimitive.Root>
  );
}
