import type { ReactNode } from "react";
import { Tabs } from "@base-ui/react/tabs";
import { cn } from "../cn";

export interface BaseTabItem {
  value: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface BaseTabsProps {
  items: BaseTabItem[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  className?: string;
}

/** Accessible tabs with animated indicator built on @base-ui/react/tabs. */
export function BaseTabs({
  items,
  value,
  defaultValue,
  onValueChange,
  className
}: BaseTabsProps) {
  const initial = defaultValue ?? items[0]?.value;

  return (
    <Tabs.Root
      value={value}
      defaultValue={value === undefined ? initial : undefined}
      onValueChange={(nextValue) => {
        if (typeof nextValue === "string") {
          onValueChange?.(nextValue);
        }
      }}
      className={cn("w-full", className)}
    >
      <Tabs.List className="relative flex items-center gap-1 border-b border-border">
        {items.map((item) => (
          <Tabs.Tab
            key={item.value}
            value={item.value}
            disabled={item.disabled}
            className="relative px-3.5 py-2 font-mono text-[13px] font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[active]:text-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            {item.label}
          </Tabs.Tab>
        ))}
        <Tabs.Indicator className="bui-tabs-indicator" />
      </Tabs.List>
      {items.map((item) => (
        <Tabs.Panel
          key={item.value}
          value={item.value}
          className="pt-4 text-sm text-foreground outline-none"
        >
          {item.content}
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
