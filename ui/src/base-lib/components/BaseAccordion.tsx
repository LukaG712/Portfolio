import type { ReactNode } from "react";
import { Accordion } from "@base-ui/react/accordion";
import { ChevronDown } from "lucide-react";
import { cn } from "../cn";

export interface BaseAccordionItem {
  value: string;
  title: string;
  content: ReactNode;
  disabled?: boolean;
}

export interface BaseAccordionProps {
  items: BaseAccordionItem[];
  multiple?: boolean;
  defaultValue?: string[];
  value?: string[];
  onValueChange?: (value: string[]) => void;
  className?: string;
}

/** Smooth disclosure accordion built on @base-ui/react/accordion. */
export function BaseAccordion({
  items,
  multiple = false,
  defaultValue,
  value,
  onValueChange,
  className
}: BaseAccordionProps) {
  return (
    <Accordion.Root
      multiple={multiple}
      defaultValue={defaultValue}
      value={value}
      onValueChange={(nextValue) => onValueChange?.(nextValue as string[])}
      className={cn(
        "w-full divide-y divide-border rounded-md border border-border bg-surface",
        className
      )}
    >
      {items.map((item) => (
        <Accordion.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className="group"
        >
          <Accordion.Header className="m-0">
            <Accordion.Trigger className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left font-mono text-[13px] font-medium text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer">
              <span>{item.title}</span>
              <ChevronDown
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[open]:rotate-180"
                aria-hidden="true"
              />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="bui-accordion-panel">
            <div className="px-4 pb-3.5 pt-0.5 text-[13px] leading-relaxed text-muted-foreground">
              {item.content}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}
