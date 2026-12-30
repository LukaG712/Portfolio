import type { ReactNode } from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { ChevronDown } from "lucide-react";
import { cn } from "../cn";

export type MenuItem =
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

export interface MenuProps {
  trigger: ReactNode;
  items: MenuItem[];
  side?: "top" | "bottom" | "left" | "right";
  align?: "start" | "center" | "end";
  className?: string;
}

/** Keyboard-navigable action menu built on @base-ui/react/menu. */
export function Menu({
  trigger,
  items,
  side = "bottom",
  align = "start",
  className
}: MenuProps) {
  return (
    <MenuPrimitive.Root>
      <MenuPrimitive.Trigger className="inline-flex h-9 items-center justify-center gap-2 rounded-sm border border-border-strong bg-surface px-3.5 font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring cursor-pointer">
        {trigger}
        <ChevronDown className="size-3.5 text-muted-foreground" aria-hidden="true" />
      </MenuPrimitive.Trigger>
      <MenuPrimitive.Portal>
        <MenuPrimitive.Positioner side={side} align={align} sideOffset={6} className="z-50">
          <MenuPrimitive.Popup
            className={cn(
              "min-w-52 rounded-md border border-border-strong bg-surface-elevated p-1 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0",
              className
            )}
          >
            {items.map((item) =>
              item.type === "separator" ? (
                <MenuPrimitive.Separator
                  key={item.id}
                  className="my-1 h-px bg-border"
                />
              ) : (
                <MenuPrimitive.Item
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
                </MenuPrimitive.Item>
              )
            )}
          </MenuPrimitive.Popup>
        </MenuPrimitive.Positioner>
      </MenuPrimitive.Portal>
    </MenuPrimitive.Root>
  );
}
