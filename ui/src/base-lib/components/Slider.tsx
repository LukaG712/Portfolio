import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { cn } from "../cn";

export interface SliderProps {
  label?: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  valueSuffix?: string;
  className?: string;
}

/** Accessible range slider built on @base-ui/react/slider. */
export function Slider({
  label,
  value,
  defaultValue = 50,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  valueSuffix = "",
  className
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      value={value}
      defaultValue={value === undefined ? defaultValue : undefined}
      min={min}
      max={max}
      step={step}
      disabled={disabled}
      onValueChange={(nextValue) => {
        if (typeof nextValue === "number") {
          onValueChange?.(nextValue);
        }
      }}
      className={cn("flex w-full max-w-sm flex-col gap-2", className)}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        {label ? (
          <SliderPrimitive.Label className="font-medium text-foreground">
            {label}
          </SliderPrimitive.Label>
        ) : (
          <span />
        )}
        <SliderPrimitive.Value className="tabular-nums text-muted-foreground">
          {(formatted) => `${formatted}${valueSuffix}`}
        </SliderPrimitive.Value>
      </div>
      <SliderPrimitive.Control className="flex h-5 w-full touch-none items-center select-none data-[disabled]:opacity-45">
        <SliderPrimitive.Track className="relative h-1.5 w-full rounded-full border border-border bg-surface">
          <SliderPrimitive.Indicator className="h-full rounded-full bg-accent" />
          <SliderPrimitive.Thumb className="block size-4 rounded-full border border-border-strong bg-accent shadow-sm transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring data-[dragging]:scale-110 cursor-pointer" />
        </SliderPrimitive.Track>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}
