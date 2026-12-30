import { cn } from "../cn";

export interface AgentProgressProps {
  task: string;
  currentStep: string;
  progress: number;
  eta?: string;
  className?: string;
}

export function AgentProgress({
  task,
  currentStep,
  progress,
  eta,
  className
}: AgentProgressProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div
      role="region"
      aria-label={task}
      className={cn("rounded-md border border-border bg-surface p-4", className)}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
            ACTIVE RUN
          </div>
          <h3 className="m-0 mt-0.5 text-sm font-semibold text-foreground truncate">{task}</h3>
        </div>
        <span className="font-mono text-xs font-semibold text-foreground tabular-nums">
          {clamped}%
        </span>
      </div>

      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-3 h-1.5 w-full overflow-hidden rounded-[1px] bg-surface-elevated"
      >
        <div
          className="h-full bg-signal transition-all duration-200 motion-reduce:transition-none"
          style={{ width: `${clamped}%` }}
        />
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 font-mono text-[11px] text-muted-foreground">
        <span className="truncate">{currentStep}</span>
        {eta && <span className="shrink-0 text-dim-foreground tabular-nums">ETA {eta}</span>}
      </div>
    </div>
  );
}
