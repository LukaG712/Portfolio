import { Meter as MeterPrimitive } from "@base-ui/react/meter";
import { cn } from "../cn";

export type MeterTone = "neutral" | "success" | "warning" | "danger";

export interface MeterProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  tone?: MeterTone;
  valueLabel?: string;
  className?: string;
}

const TONE_CLASSES: Record<MeterTone, string> = {
  neutral: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger"
};

/** Semantic capacity/usage meter built on @base-ui/react/meter. */
export function Meter({
  label,
  value,
  min = 0,
  max = 100,
  tone = "neutral",
  valueLabel,
  className
}: MeterProps) {
  return (
    <MeterPrimitive.Root
      value={value}
      min={min}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <MeterPrimitive.Label className="font-medium text-foreground">{label}</MeterPrimitive.Label>
        <MeterPrimitive.Value className="tabular-nums text-muted-foreground">
          {valueLabel !== undefined ? () => valueLabel : undefined}
        </MeterPrimitive.Value>
      </div>
      <MeterPrimitive.Track className="h-2 w-full overflow-hidden rounded-full border border-border bg-surface">
        <MeterPrimitive.Indicator
          className={cn(
            "h-full transition-all duration-200",
            TONE_CLASSES[tone]
          )}
        />
      </MeterPrimitive.Track>
    </MeterPrimitive.Root>
  );
}
