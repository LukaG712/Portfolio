import { cn } from "../cn";

export interface StatCardRowItem {
  label: string;
  value: string | number;
  delta?: string;
  trend?: "up" | "down" | "flat";
  hint?: string;
}

export interface StatCardsProps {
  items: readonly StatCardRowItem[];
  className?: string;
}

const TREND_BADGE: Record<NonNullable<StatCardRowItem["trend"]>, string> = {
  up: "border-success/40 text-success",
  down: "border-danger/40 text-danger",
  flat: "border-border text-muted-foreground"
};

export function StatCards({ items, className }: StatCardsProps) {
  return (
    <div
      className={cn(
        "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px rounded-md border border-border bg-border overflow-hidden",
        className
      )}
    >
      {items.map((item) => (
        <div key={item.label} className="bg-surface p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-dim-foreground">
              {item.label}
            </span>
            {item.delta && (
              <span
                className={cn(
                  "rounded-sm border px-1.5 py-0.5 font-mono text-[10px] tabular-nums",
                  TREND_BADGE[item.trend ?? "flat"]
                )}
              >
                {item.delta}
              </span>
            )}
          </div>
          <div className="mt-2 font-mono text-2xl font-semibold text-foreground tabular-nums">
            {item.value}
          </div>
          {item.hint && (
            <div className="mt-1 font-mono text-[11px] text-muted-foreground">{item.hint}</div>
          )}
        </div>
      ))}
    </div>
  );
}
