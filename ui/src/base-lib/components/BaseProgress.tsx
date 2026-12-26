import { Progress } from "@base-ui/react/progress";
import { cn } from "../cn";

export type BaseProgressTone = "neutral" | "success" | "warning" | "danger";

export interface BaseProgressProps {
  label: string;
  value: number | null;
  max?: number;
  tone?: BaseProgressTone;
  className?: string;
}

const TONE_CLASSES: Record<BaseProgressTone, string> = {
  neutral: "bg-accent",
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger"
};

/** Accessible task progress indicator built on @base-ui/react/progress. */
export function BaseProgress({
  label,
  value,
  max = 100,
  tone = "neutral",
  className
}: BaseProgressProps) {
  return (
    <Progress.Root
      value={value}
      max={max}
      className={cn("flex w-full flex-col gap-1.5", className)}
    >
      <div className="flex items-center justify-between gap-2 font-mono text-xs">
        <Progress.Label className="font-medium text-foreground">
          {label}
        </Progress.Label>
        <Progress.Value className="tabular-nums text-muted-foreground" />
      </div>
      <Progress.Track className="h-2 w-full overflow-hidden rounded-full border border-border bg-surface">
        <Progress.Indicator
          className={cn(
            "h-full transition-all duration-200",
            value === null && "w-1/3 animate-pulse",
            TONE_CLASSES[tone]
          )}
        />
      </Progress.Track>
    </Progress.Root>
  );
}
