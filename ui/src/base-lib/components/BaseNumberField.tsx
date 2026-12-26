import { useId } from "react";
import { NumberField } from "@base-ui/react/number-field";
import { Minus, Plus } from "lucide-react";
import { cn } from "../cn";

export interface BaseNumberFieldProps {
  label?: string;
  value?: number | null;
  defaultValue?: number;
  onValueChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  className?: string;
}

/** Scrubbable numeric stepper input built on @base-ui/react/number-field. */
export function BaseNumberField({
  label,
  value,
  defaultValue = 0,
  onValueChange,
  min,
  max,
  step = 1,
  disabled = false,
  className
}: BaseNumberFieldProps) {
  const id = useId();

  return (
    <NumberField.Root
      id={id}
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      onValueChange={(nextValue) => onValueChange?.(nextValue)}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      className={cn("flex flex-col items-start gap-1.5", className)}
    >
      {label && (
        <NumberField.ScrubArea className="cursor-ew-resize select-none">
          <label
            htmlFor={id}
            className="cursor-ew-resize font-mono text-xs font-medium text-muted-foreground"
          >
            {label}
          </label>
        </NumberField.ScrubArea>
      )}
      <NumberField.Group className="inline-flex h-9 items-center overflow-hidden rounded-sm border border-border-strong bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ring">
        <NumberField.Decrement
          aria-label="Decrease value"
          className="inline-flex h-full w-9 items-center justify-center border-r border-border text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Minus className="size-3.5" aria-hidden="true" />
        </NumberField.Decrement>
        <NumberField.Input className="h-full w-20 bg-transparent text-center font-mono text-[13px] tabular-nums text-foreground outline-none disabled:opacity-45" />
        <NumberField.Increment
          aria-label="Increase value"
          className="inline-flex h-full w-9 items-center justify-center border-l border-border text-muted-foreground transition-colors hover:bg-surface-hover hover:text-foreground disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <Plus className="size-3.5" aria-hidden="true" />
        </NumberField.Increment>
      </NumberField.Group>
    </NumberField.Root>
  );
}
