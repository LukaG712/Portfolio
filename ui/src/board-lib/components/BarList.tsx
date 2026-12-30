import { cn } from "../cn";

export interface BarListItem {
  label: string;
  value: number;
  hint?: string;
}

export interface BarListProps {
  items: readonly BarListItem[];
  title?: string;
  unit?: string;
  className?: string;
}

export function BarList({ items, title = "Top Endpoints", unit = "", className }: BarListProps) {
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 flex items-center justify-between font-mono text-xs">
        <span className="font-semibold text-foreground">{title}</span>
        <span className="text-dim-foreground">Volume</span>
      </div>

      <ul className="m-0 list-none space-y-2.5 p-0">
        {items.map((item) => {
          const pct = Math.max(2, Math.round((item.value / max) * 100));
          return (
            <li key={item.label}>
              <div className="mb-1 flex items-baseline justify-between gap-2 font-mono text-xs">
                <span className="text-foreground truncate">{item.label}</span>
                <span className="text-muted-foreground tabular-nums shrink-0">
                  {item.value.toLocaleString()}
                  {unit}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-[2px] bg-surface-elevated">
                <div className="h-full bg-foreground/85" style={{ width: `${pct}%` }} />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
