import { useId } from "react";
import { Combobox } from "@base-ui/react/combobox";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "../cn";

export interface BaseComboboxOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface BaseComboboxProps {
  options: BaseComboboxOption[];
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
  label?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

/** Searchable autocomplete combobox built on @base-ui/react/combobox. */
export function BaseCombobox({
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Search options...",
  label,
  emptyText = "No matching items.",
  disabled = false,
  className
}: BaseComboboxProps) {
  const id = useId();
  const selectedItem =
    value !== undefined
      ? options.find((opt) => opt.value === value) ?? null
      : undefined;
  const defaultSelectedItem =
    defaultValue !== undefined
      ? options.find((opt) => opt.value === defaultValue) ?? null
      : undefined;

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Combobox.Root
        items={options}
        value={selectedItem}
        defaultValue={defaultSelectedItem}
        disabled={disabled}
        itemToStringLabel={(item) => item?.label ?? ""}
        onValueChange={(nextItem) => {
          onValueChange?.(nextItem ? nextItem.value : null);
        }}
      >
        {label && (
          <label
            htmlFor={id}
            className="font-mono text-xs font-medium text-muted-foreground"
          >
            {label}
          </label>
        )}
        <div className="relative inline-flex w-64 items-center">
          <Combobox.Input
            id={id}
            placeholder={placeholder}
            className="h-9 w-full rounded-sm border border-border-strong bg-surface pr-8 pl-3 font-mono text-[13px] text-foreground placeholder:text-dim-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45"
          />
          <Combobox.Trigger
            aria-label="Toggle options"
            className="absolute right-1 inline-flex size-7 items-center justify-center rounded-sm text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <ChevronDown className="size-3.5" aria-hidden="true" />
          </Combobox.Trigger>
        </div>
        <Combobox.Portal>
          <Combobox.Positioner sideOffset={6} className="z-50">
            <Combobox.Popup className="w-[var(--anchor-width)] rounded-md border border-border-strong bg-surface-elevated p-1 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
              <Combobox.Empty className="px-2.5 py-2 font-mono text-xs text-muted-foreground">
                {emptyText}
              </Combobox.Empty>
              <Combobox.List className="max-h-56 overflow-y-auto outline-none">
                {(item: BaseComboboxOption) => (
                  <Combobox.Item
                    key={item.value}
                    value={item}
                    disabled={item.disabled}
                    className="flex items-center justify-between gap-2 rounded-sm px-2.5 py-1.5 font-mono text-[13px] text-foreground outline-none select-none cursor-pointer data-[highlighted]:bg-surface-hover data-[selected]:text-signal data-[disabled]:opacity-40 data-[disabled]:cursor-not-allowed"
                  >
                    <span>{item.label}</span>
                    <Combobox.ItemIndicator>
                      <Check className="size-3.5 text-signal" aria-hidden="true" />
                    </Combobox.ItemIndicator>
                  </Combobox.Item>
                )}
              </Combobox.List>
            </Combobox.Popup>
          </Combobox.Positioner>
        </Combobox.Portal>
      </Combobox.Root>
    </div>
  );
}
