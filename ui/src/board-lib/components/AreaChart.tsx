import { useState } from "react";
import { cn } from "../cn";

export interface AreaChartPoint {
  label: string;
  value: number;
}

export interface AreaChartProps {
  data: readonly AreaChartPoint[];
  title?: string;
  height?: number;
  unit?: string;
  className?: string;
}

export function AreaChart({
  data,
  title = "Token Throughput",
  height = 160,
  unit = "",
  className
}: AreaChartProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const width = 460;
  const padX = 16;
  const padY = 16;

  if (data.length === 0) {
    return (
      <div className={cn("rounded-md border border-border bg-surface p-4 font-mono text-xs text-dim-foreground", className)}>
        No chart data
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 1);
  const min = Math.min(...data.map((d) => d.value), 0);
  const span = max - min || 1;

  const points = data.map((d, idx) => {
    const x =
      data.length === 1
        ? width / 2
        : padX + (idx / (data.length - 1)) * (width - padX * 2);
    const y = padY + (1 - (d.value - min) / span) * (height - padY * 2);
    return { x, y, ...d };
  });

  const line = points.map((p) => `${p.x},${p.y}`).join(" ");
  const area = `${points[0].x},${height - padY} ${line} ${points[points.length - 1].x},${height - padY}`;
  const active = hoverIdx !== null ? points[hoverIdx] : points[points.length - 1];

  return (
    <div className={cn("rounded-md border border-border bg-surface p-4", className)}>
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <span className="font-mono text-xs font-semibold text-foreground">{title}</span>
        {active && (
          <span className="font-mono text-xs text-signal tabular-nums">
            {active.label}: {active.value.toLocaleString()}
            {unit}
          </span>
        )}
      </div>

      <svg
        role="img"
        aria-label={title}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-auto overflow-visible cursor-crosshair"
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          if (!rect.width || data.length <= 1) return;
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          setHoverIdx(Math.round(ratio * (data.length - 1)));
        }}
        onPointerLeave={() => setHoverIdx(null)}
      >
        {[0.25, 0.5, 0.75].map((g) => {
          const gy = padY + g * (height - padY * 2);
          return (
            <line
              key={g}
              x1={padX}
              x2={width - padX}
              y1={gy}
              y2={gy}
              className="stroke-border"
              strokeDasharray="3 3"
              strokeWidth={1}
            />
          );
        })}

        {points.length > 1 && <polygon points={area} className="fill-foreground/10" />}
        <polyline
          fill="none"
          points={line}
          className="stroke-foreground"
          strokeWidth={2}
          strokeLinejoin="round"
        />

        {active && (
          <>
            <line
              x1={active.x}
              x2={active.x}
              y1={padY}
              y2={height - padY}
              className="stroke-border-strong"
              strokeWidth={1}
            />
            <circle
              cx={active.x}
              cy={active.y}
              r={4}
              className="fill-signal stroke-surface"
              strokeWidth={2}
            />
          </>
        )}
      </svg>
    </div>
  );
}
