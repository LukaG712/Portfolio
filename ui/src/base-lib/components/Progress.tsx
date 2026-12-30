import { Progress as ProgressPrimitive } from "@base-ui/react/progress";
import { cn } from "../cn";

export type ProgressTone = "neutral" | "success" | "warning" | "danger";

export interface ProgressProps {
  label: string;
  value: number | null;
  max?: number;
  tone?: ProgressTone;
  className?: string;
}

const TONE_CLASSES: Record<ProgressTone, string> = {
  neutral: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger"
};

/** Accessible task progress indicator built on @base-ui/react/progress. */
export function Progress({
  label,
  value,
  max = 100,
  tone = "neutral",
  className
}: ProgressProps) {
  return (
    <ProgressPrimitive.Root
      value={value}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <ProgressPrimitive.Label className="font-medium text-foreground">
          {label}
        </ProgressPrimitive.Label>
        <ProgressPrimitive.Value className="tabular-nums text-muted-foreground" />
      </div>
      <ProgressPrimitive.Track className="h-2 w-full overflow-hidden rounded-full border border-border bg-surface">
        <ProgressPrimitive.Indicator
          className={cn(
            "h-full transition-all duration-200",
            value === null && "w-1/3 animate-pulse",
            TONE_CLASSES[tone]
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  );
}
