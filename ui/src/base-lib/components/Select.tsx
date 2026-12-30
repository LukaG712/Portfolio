import { Select as SelectPrimitive } from "@base-ui/react/select";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../cn";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
  disabled?: boolean;
  className?: string;
}

/** Accessible select dropdown with typeahead and checkmark indicator. */
export function Select({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Select an option...",
  label,
  disabled = false,
  className
}: SelectProps) {
  const items = options.map((opt) => ({ value: opt.value, label: opt.label }));

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <SelectPrimitive.Root
        items={items}
        value={value}
        defaultValue={defaultValue}
        disabled={disabled}
        onValueChange={(nextValue) => {
          if (typeof nextValue === "string") {
            onValueChange?.(nextValue);
          }
        }}
      >
        {label && (
          <SelectPrimitive.Label className="font-mono text-xs font-medium text-muted-foreground">
            {label}
          </SelectPrimitive.Label>
        )}
        <SelectPrimitive.Trigger className="inline-flex h-9 min-w-48 items-center justify-between gap-2 rounded-sm border border-border-strong bg-surface px-3 font-mono text-[13px] text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer">
          <SelectPrimitive.Value placeholder={placeholder} className="truncate" />
          <SelectPrimitive.Icon className="text-muted-foreground">
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>
        <SelectPrimitive.Portal>
          <SelectPrimitive.Positioner sideOffset={6} alignItemWithTrigger={false} className="z-50">
            <SelectPrimitive.Popup className="min-w-[var(--anchor-width)] rounded-md border border-border-strong bg-surface-elevated p-1 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
              <SelectPrimitive.List className="max-h-60 overflow-y-auto outline-none">
                {options.map((opt) => (
                  <SelectPrimitive.Item
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="flex items-center justify-between gap-3 rounded-sm px-2.5 py-1.5 font-mono text-[13px] text-foreground outline-none select-none cursor-pointer data-[highlighted]:bg-surface-hover data-[selected]:text-signal data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed"
                  >
                    <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                    <SelectPrimitive.ItemIndicator>
                      <Check className="size-3.5 text-signal" aria-hidden="true" />
                    </SelectPrimitive.ItemIndicator>
                  </SelectPrimitive.Item>
                ))}
              </SelectPrimitive.List>
            </SelectPrimitive.Popup>
          </SelectPrimitive.Positioner>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}
