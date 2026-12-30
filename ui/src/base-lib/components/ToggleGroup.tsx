import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { cn } from "../cn";

export interface ToggleOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface ToggleGroupProps {
  options: ToggleOption[];
  multiple?: boolean;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  ariaLabel?: string;
  className?: string;
}

/** Segmented / toolbar toggle group built on @base-ui/react/toggle-group. */
export function ToggleGroup({
  options,
  multiple = false,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  ariaLabel = "Toggle options",
  className
}: ToggleGroupProps) {
  return (
    <ToggleGroupPrimitive
      aria-label={ariaLabel}
      multiple={multiple}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      onValueChange={(nextValue) => onValueChange?.(nextValue as string[])}
      className={cn(
        "inline-flex items-center gap-0.5 rounded-sm border border-border-strong bg-surface p-0.5",
        className
      )}
    >
      {options.map((opt) => (
        <Toggle
          key={opt.value}
          value={opt.value}
          disabled={opt.disabled}
          className="rounded-sm px-3 py-1.5 font-mono text-xs font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring data-[pressed]:bg-accent data-[pressed]:text-accent-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {opt.label}
        </Toggle>
      ))}
    </ToggleGroupPrimitive>
  );
}
