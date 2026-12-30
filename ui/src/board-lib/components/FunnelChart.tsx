import { cn } from "../cn";

export interface FunnelStage {
  label: string;
  count: number;
}

export interface FunnelChartProps {
  stages: readonly FunnelStage[];
  title?: string;
  className?: string;
}

export function FunnelChart({ stages, title = "Agent Funnel", className }: FunnelChartProps) {
  const top = Math.max(stages[0]?.count ?? 1, 1);

  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 font-mono text-xs font-semibold text-foreground">{title}</div>
      <div className="space-y-2.5">
        {stages.map((stage, idx) => {
          const pctOfTop = Math.max(6, Math.round((stage.count / top) * 100));
          const prev = idx > 0 ? stages[idx - 1].count : stage.count;
          const conv = prev > 0 ? Math.round((stage.count / prev) * 100) : 100;

          return (
            <div key={stage.label}>
              <div className="mb-1 flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-foreground">{stage.label}</span>
                <span className="text-muted-foreground tabular-nums">
                  {stage.count.toLocaleString()} ({conv}%)
                </span>
              </div>
              <div className="h-3 w-full rounded-[2px] bg-surface-elevated overflow-hidden">
                <div
                  className={cn("h-full", idx === stages.length - 1 ? "bg-signal" : "bg-foreground/80")}
                  style={{ width: `${pctOfTop}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
