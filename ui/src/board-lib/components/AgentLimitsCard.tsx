import { cn } from "../cn";

export interface AgentLimitItem {
  label: string;
  used: number;
  limit: number;
  unit?: string;
}

export interface AgentLimitsCardProps {
  title?: string;
  resetLabel?: string;
  items: readonly AgentLimitItem[];
  className?: string;
}

export function AgentLimitsCard({
  title = "Agent Quotas",
  resetLabel = "Resets in 14h",
  items,
  className
}: AgentLimitsCardProps) {
  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="m-0 text-sm font-semibold text-foreground">{title}</h3>
        <span className="font-mono text-[10px] uppercase tracking-wider text-dim-foreground">
          {resetLabel}
        </span>
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const pct = item.limit > 0 ? Math.min(100, Math.round((item.used / item.limit) * 100)) : 0;
          const barTone =
            pct >= 90 ? "bg-danger" : pct >= 75 ? "bg-warning" : "bg-foreground";

          return (
            <div key={item.label}>
              <div className="mb-1 flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-muted-foreground">{item.label}</span>
                <span className="text-foreground tabular-nums">
                  {item.used.toLocaleString()} / {item.limit.toLocaleString()}
                  {item.unit ? ` ${item.unit}` : ""}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-[1px] bg-surface-elevated">
                <div
                  className={cn("h-full transition-all duration-200", barTone)}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
