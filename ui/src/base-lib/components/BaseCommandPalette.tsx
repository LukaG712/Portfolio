import { useEffect, useMemo } from "react";
import { Command } from "cmdk";
import { Search } from "lucide-react";
import { cn } from "../cn";

export interface BaseCommandItem {
  id: string;
  label: string;
  group?: string;
  shortcut?: string;
  onSelect: () => void;
}

export interface BaseCommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: BaseCommandItem[];
  placeholder?: string;
  emptyText?: string;
  enableShortcut?: boolean;
  className?: string;
}

/** Keyboard-first command palette powered by cmdk. */
export function BaseCommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = "Type a command or search...",
  emptyText = "No matching commands.",
  enableShortcut = true,
  className
}: BaseCommandPaletteProps) {
  useEffect(() => {
    if (!enableShortcut) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        onOpenChange(!open);
      } else if (event.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableShortcut, open, onOpenChange]);

  const groupedItems = useMemo(() => {
    const groups = new Map<string, BaseCommandItem[]>();
    for (const item of items) {
      const key = item.group ?? "Actions";
      const list = groups.get(key) ?? [];
      list.push(item);
      groups.set(key, list);
    }
    return Array.from(groups.entries());
  }, [items]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 pt-[14vh] backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
    >
      <Command
        label="Command palette"
        className={cn(
          "w-[min(560px,calc(100vw-2rem))] overflow-hidden rounded-md border border-border-strong bg-surface-elevated text-foreground shadow-lg",
          className
        )}
      >
        <div className="flex items-center gap-2.5 border-b border-border px-3.5">
          <Search className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Command.Input
            autoFocus
            placeholder={placeholder}
            className="h-11 w-full bg-transparent font-mono text-[13px] text-foreground placeholder:text-dim-foreground outline-none"
          />
        </div>
        <Command.List className="max-h-72 overflow-y-auto p-1.5">
          <Command.Empty className="px-3 py-6 text-center font-mono text-xs text-muted-foreground">
            {emptyText}
          </Command.Empty>
          {groupedItems.map(([groupName, groupItems]) => (
            <Command.Group
              key={groupName}
              heading={groupName}
              className="[&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wider [&_[cmdk-group-heading]]:text-dim-foreground"
            >
              {groupItems.map((item) => (
                <Command.Item
                  key={item.id}
                  value={`${item.label} ${item.group ?? ""}`}
                  onSelect={() => {
                    item.onSelect();
                    onOpenChange(false);
                  }}
                  className="flex items-center justify-between gap-3 rounded-sm px-2.5 py-2 font-mono text-[13px] text-foreground outline-none select-none cursor-pointer data-[selected=true]:bg-surface-hover data-[selected=true]:text-signal"
                >
                  <span>{item.label}</span>
                  {item.shortcut && (
                    <kbd className="font-mono text-[11px] text-dim-foreground">
                      {item.shortcut}
                    </kbd>
                  )}
                </Command.Item>
              ))}
            </Command.Group>
          ))}
        </Command.List>
      </Command>
    </div>
  );
}
