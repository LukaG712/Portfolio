import { useState } from "react";
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { Calendar } from "lucide-react";
import { DayPicker } from "react-day-picker";
import { cn } from "../cn";

export interface DatePickerProps {
  label?: string;
  value?: Date;
  defaultValue?: Date;
  onValueChange?: (date: Date | undefined) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const DATE_FORMATTER = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric"
});

/** Accessible calendar date picker built on @base-ui/react/popover + react-day-picker. */
export function DatePicker({
  label,
  value,
  defaultValue,
  onValueChange,
  placeholder = "Pick a date...",
  disabled = false,
  className
}: DatePickerProps) {
  const [open, setOpen] = useState(false);
  const [internalDate, setInternalDate] = useState<Date | undefined>(defaultValue);

  const selected = value !== undefined ? value : internalDate;

  const handleSelect = (nextDate: Date | undefined) => {
    if (value === undefined) {
      setInternalDate(nextDate);
    }
    onValueChange?.(nextDate);
    if (nextDate) {
      setOpen(false);
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      {label && (
        <span className="font-mono text-xs font-medium text-muted-foreground">
          {label}
        </span>
      )}
      <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
        <PopoverPrimitive.Trigger
          disabled={disabled}
          className="inline-flex h-9 min-w-52 items-center justify-between gap-2.5 rounded-sm border border-border-strong bg-surface px-3 font-mono text-[13px] text-foreground transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span className={cn(!selected && "text-dim-foreground")}>
            {selected ? DATE_FORMATTER.format(selected) : placeholder}
          </span>
          <Calendar className="size-3.5 text-muted-foreground" aria-hidden="true" />
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Positioner side="bottom" align="start" sideOffset={6} className="z-50">
            <PopoverPrimitive.Popup className="rounded-md border border-border-strong bg-surface-elevated p-3 text-foreground shadow-lg transition-all duration-150 origin-[var(--transform-origin)] data-[starting-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:scale-95 data-[ending-style]:opacity-0">
              <DayPicker
                mode="single"
                selected={selected}
                onSelect={handleSelect}
                classNames={{
                  root: "relative font-mono text-xs",
                  months: "flex flex-col",
                  month: "space-y-2.5",
                  month_caption: "flex h-7 items-center px-1 pr-16",
                  caption_label: "text-[13px] font-semibold text-foreground",
                  nav: "absolute right-0 top-0 flex items-center gap-1",
                  chevron: "size-3.5 fill-current",
                  button_previous:
                    "inline-flex size-7 items-center justify-center rounded-sm border border-border bg-surface text-foreground hover:bg-surface-hover cursor-pointer",
                  button_next:
                    "inline-flex size-7 items-center justify-center rounded-sm border border-border bg-surface text-foreground hover:bg-surface-hover cursor-pointer",
                  month_grid: "w-full border-collapse",
                  weekdays: "grid grid-cols-7 gap-1 mb-1",
                  weekday:
                    "flex size-8 items-center justify-center text-[11px] font-medium text-dim-foreground",
                  weeks: "space-y-1",
                  week: "grid grid-cols-7 gap-1",
                  day: "flex size-8 items-center justify-center rounded-sm text-foreground",
                  day_button:
                    "flex size-8 items-center justify-center rounded-sm transition-colors hover:bg-surface-hover focus-visible:outline-2 focus-visible:outline-ring cursor-pointer",
                  selected:
                    "[&>button]:bg-accent [&>button]:text-accent-foreground [&>button]:hover:bg-accent [&>button]:font-semibold",
                  today: "border border-signal text-signal",
                  outside: "text-dim-foreground opacity-45",
                  disabled: "text-dim-foreground opacity-30 cursor-not-allowed"
                }}
              />
            </PopoverPrimitive.Popup>
          </PopoverPrimitive.Positioner>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    </div>
  );
}
