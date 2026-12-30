import { Radio } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "../cn";

export interface RadioOption {
  value: string;
  label: string;
  description?: string;
  disabled?: boolean;
}

export interface RadioGroupProps {
  label?: string;
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

/** Accessible radio group built on @base-ui/react/radio-group & radio. */
export function RadioGroup({
  label,
  options,
  value,
  defaultValue,
  onValueChange,
  disabled = false,
  className
}: RadioGroupProps) {
  return (
    <RadioGroupPrimitive
      aria-label={label}
      value={value}
      defaultValue={defaultValue}
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (typeof nextValue === "string") {
          onValueChange?.(nextValue);
        }
      }}
      className={cn("flex flex-col gap-2.5", className)}
    >
      {label && (
        <span className="font-mono text-xs font-medium text-muted-foreground">
          {label}
        </span>
      )}
      {options.map((opt) => (
        <label
          key={opt.value}
          className={cn(
            "flex items-start gap-2.5 select-none",
            opt.disabled || disabled
              ? "cursor-not-allowed opacity-50"
              : "cursor-pointer"
          )}
        >
          <Radio.Root
            value={opt.value}
            disabled={opt.disabled}
            className="mt-0.5 flex size-4.5 shrink-0 items-center justify-center rounded-full border border-border-strong bg-surface transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[checked]:border-accent cursor-pointer"
          >
            <Radio.Indicator className="size-2 rounded-full bg-signal" />
          </Radio.Root>
          <span className="flex flex-col gap-0.5">
            <span className="font-mono text-[13px] font-medium text-foreground">
              {opt.label}
            </span>
            {opt.description && (
              <span className="text-xs text-muted-foreground">
                {opt.description}
              </span>
            )}
          </span>
        </label>
      ))}
    </RadioGroupPrimitive>
  );
}
