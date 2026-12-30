import type { ReactNode } from "react";
import { cn } from "../cn";

export interface StatCardProps {
  label: string;
  value: ReactNode;
  delta?: string;
  trend?: "positive" | "negative" | "neutral";
  detail?: string;
  className?: string;
}

const TREND_CLASSES = {
  positive: "text-success",
  negative: "text-danger",
  neutral: "text-muted-foreground"
};

export function StatCard({
  label,
  value,
  delta,
  trend = "neutral",
  detail,
  className
}: StatCardProps) {
  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-dim-foreground">
        {label}
      </div>
      <div className="mt-1.5 flex items-baseline justify-between gap-2">
        <div className="font-mono text-2xl font-semibold text-foreground tabular-nums">
          {value}
        </div>
        {delta && (
          <span className={cn("font-mono text-xs tabular-nums", TREND_CLASSES[trend])}>
            {delta}
          </span>
        )}
      </div>
      {detail && <div className="mt-1 text-xs text-muted-foreground">{detail}</div>}
    </div>
  );
}
