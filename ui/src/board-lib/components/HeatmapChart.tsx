import { useState } from "react";
import { cn } from "../cn";

export interface HeatmapChartProps {
  rows: readonly string[];
  cols: readonly string[];
  values: readonly (readonly number[])[];
  title?: string;
  className?: string;
}

export function HeatmapChart({
  rows,
  cols,
  values,
  title = "Latency Heatmap",
  className
}: HeatmapChartProps) {
  const [cell, setCell] = useState<{ r: string; c: string; v: number } | null>(null);
  const flatMax = Math.max(...values.flat(), 1);

  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 flex items-center justify-between gap-2 font-mono text-xs">
        <span className="font-semibold text-foreground">{title}</span>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {cell ? `${cell.r} · ${cell.c}: ${cell.v}` : "Hover cell"}
        </span>
      </div>

      <div className="overflow-x-auto">
        <div
          className="inline-grid gap-1"
          style={{ gridTemplateColumns: `auto repeat(${cols.length}, minmax(24px, 1fr))` }}
        >
          <div />
          {cols.map((c) => (
            <div key={c} className="text-center font-mono text-[10px] text-dim-foreground">
              {c}
            </div>
          ))}

          {rows.map((rLabel, rIdx) => (
            <div key={rLabel} className="contents">
              <div className="pr-2 font-mono text-[10px] text-dim-foreground flex items-center">
                {rLabel}
              </div>
              {cols.map((cLabel, cIdx) => {
                const v = values[rIdx]?.[cIdx] ?? 0;
                const intensity = v / flatMax;
                const bg =
                  intensity >= 0.8
                    ? "bg-signal text-accent-foreground"
                    : intensity >= 0.5
                      ? "bg-foreground/65"
                      : intensity >= 0.25
                        ? "bg-foreground/30"
                        : "bg-surface-elevated";

                return (
                  <button
                    key={`${rLabel}-${cLabel}`}
                    type="button"
                    aria-label={`${rLabel} ${cLabel}: ${v}`}
                    onMouseEnter={() => setCell({ r: rLabel, c: cLabel, v })}
                    onFocus={() => setCell({ r: rLabel, c: cLabel, v })}
                    className={cn(
                      "h-6 rounded-[2px] border border-border/40 font-mono text-[9px] cursor-pointer",
                      bg
                    )}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
