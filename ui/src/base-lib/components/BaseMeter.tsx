import { Meter } from "@base-ui/react/meter";
import { cn } from "../cn";

export type BaseMeterTone = "neutral" | "success" | "warning" | "danger";

export interface BaseMeterProps {
  label: string;
  value: number;
  min?: number;
  max?: number;
  tone?: BaseMeterTone;
  valueLabel?: string;
  className?: string;
}

const TONE_CLASSES: Record<BaseMeterTone, string> = {
  neutral: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger"
};

/** Semantic capacity/usage meter built on @base-ui/react/meter. */
export function BaseMeter({
  label,
  value,
  min = 0,
  max = 100,
  tone = "neutral",
  valueLabel,
  className
}: BaseMeterProps) {
  return (
    <Meter.Root
      value={value}
      min={min}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <Meter.Label className="font-medium text-foreground">{label}</Meter.Label>
        <Meter.Value className="tabular-nums text-muted-foreground">
          {valueLabel !== undefined ? () => valueLabel : undefined}
        </Meter.Value>
      </div>
      <Meter.Track className="h-2 w-full overflow-hidden rounded-full border border-border bg-surface">
        <Meter.Indicator
          className={cn(
            "h-full transition-all duration-200",
            TONE_CLASSES[tone]
          )}
        />
      </Meter.Track>
    </Meter.Root>
  );
}
