import { cn } from "../cn";

export interface ActivityRingItem {
  label: string;
  value: number;
  max: number;
  tone?: "foreground" | "signal" | "success";
}

export interface ActivityRingsProps {
  rings: readonly ActivityRingItem[];
  size?: number;
  className?: string;
}

const RING_STROKE = {
  foreground: "stroke-foreground",
  signal: "stroke-signal",
  success: "stroke-success"
};

export function ActivityRings({ rings, size = 148, className }: ActivityRingsProps) {
  const cx = size / 2;
  const cy = size / 2;

  return (
    <div className={cn("inline-flex flex-wrap items-center gap-5 rounded-md border border-border bg-surface p-4", className)}>
      <svg
        role="img"
        aria-label="Activity rings"
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className="-rotate-90 shrink-0"
      >
        {rings.slice(0, 3).map((ring, idx) => {
          const radius = size * 0.41 - idx * 16;
          const circumference = 2 * Math.PI * radius;
          const ratio = ring.max > 0 ? Math.min(1, Math.max(0, ring.value / ring.max)) : 0;
          const dashOffset = circumference * (1 - ratio);

          return (
            <g key={ring.label}>
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                strokeWidth={9}
                className="stroke-surface-elevated"
              />
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                strokeWidth={9}
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                strokeLinecap="butt"
                className={RING_STROKE[ring.tone ?? "foreground"]}
              />
            </g>
          );
        })}
      </svg>

      <div className="space-y-2 font-mono text-xs">
        {rings.slice(0, 3).map((ring) => {
          const pct = ring.max > 0 ? Math.round((ring.value / ring.max) * 100) : 0;
          return (
            <div key={ring.label} className="flex items-center justify-between gap-4">
              <span className="text-muted-foreground">{ring.label}</span>
              <span className="font-semibold text-foreground tabular-nums">{pct}%</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
