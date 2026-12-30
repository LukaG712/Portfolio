import type { ReactNode } from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import { cn } from "../cn";

export type ContextMenuItem =
  | {
      type?: "item";
      id: string;
      label: string;
      shortcut?: string;
      danger?: boolean;
      disabled?: boolean;
      onSelect?: () => void;
    }
  | {
      type: "separator";
      id: string;
    };

export interface ContextMenuProps {
  children: ReactNode;
  items: ContextMenuItem[];
  className?: string;
}

/** Right-click context menu built on @base-ui/react/context-menu. */
export function ContextMenu({
  children,
  items,
  className
}: ContextMenuProps) {
  return (
    <ContextMenuPrimitive.Root>
      <ContextMenuPrimitive.Trigger className={cn("block", className)}>
        {children}
      </ContextMenuPrimitive.Trigger>
      <ContextMenuPrimitive.Portal>
        <ContextMenuPrimitive.Positioner className="z-50">
          <ContextMenuPrimitive.Popup className="min-w-52 rounded-md border border-border-strong bg-surface-elevated p-1 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
            {items.map((item) =>
              item.type === "separator" ? (
                <ContextMenuPrimitive.Separator
                  key={item.id}
                  className="my-1 h-px bg-border"
                />
              ) : (
                <ContextMenuPrimitive.Item
                  key={item.id}
                  disabled={item.disabled}
                  onClick={() => item.onSelect?.()}
                  className={cn(
                    "flex items-center justify-between gap-4 rounded-sm px-2.5 py-1.5 font-mono text-[13px] outline-none select-none cursor-pointer data-[highlighted]:bg-surface-hover data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed",
                    item.danger
                      ? "text-danger data-[highlighted]:bg-danger/15"
                      : "text-foreground"
                  )}
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <kbd className="font-mono text-[11px] text-dim-foreground">
                      {item.shortcut}
                    </kbd>
                  )}
                </ContextMenuPrimitive.Item>
              )
            )}
          </ContextMenuPrimitive.Popup>
        </ContextMenuPrimitive.Positioner>
      </ContextMenuPrimitive.Portal>
    </ContextMenuPrimitive.Root>
  );
}
