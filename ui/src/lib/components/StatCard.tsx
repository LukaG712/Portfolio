import { useId } from "react";
import { Badge } from "./Badge";

export type StatDeltaTone = "positive" | "negative" | "neutral";

export interface StatCardProps {
  label: string;
  value: string;
  delta?: string;
  deltaTone?: StatDeltaTone;
  points?: number[];
  className?: string;
}

export function StatCard({
  label,
  value,
  delta,
  deltaTone = "neutral",
  points,
  className = ""
}: StatCardProps) {
  const gradId = useId();
  const badgeTone =
    deltaTone === "positive"
      ? "success"
      : deltaTone === "negative"
      ? "danger"
      : "neutral";

  let polylinePoints = "";
  let areaPoints = "";
  let lastPoint: { x: number; y: number } | null = null;

  if (points && points.length > 1) {
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = max - min || 1;
    const coords = points.map((pt, idx) => {
      const x = (idx / (points.length - 1)) * 200;
      const y = 30 - ((pt - min) / span) * 24;
      return { x, y };
    });
    polylinePoints = coords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`).join(" ");
    areaPoints = `0,34 ${polylinePoints} 200,34`;
    lastPoint = coords[coords.length - 1];
  }

  return (
    <div className={`gui-stat-card ${className}`.trim()}>
      <div className="gui-stat-head">
        <span>{label}</span>
        {delta && (
          <Badge tone={badgeTone} size="sm">
            {delta}
          </Badge>
        )}
      </div>
      <div className="gui-stat-value">{value}</div>
      {polylinePoints && (
        <svg
          className="gui-stat-spark"
          viewBox="0 0 200 34"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--ui-accent-signal)" stopOpacity="0.28" />
              <stop offset="100%" stopColor="var(--ui-accent-signal)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <polygon fill={`url(#${gradId})`} points={areaPoints} />
          <polyline
            fill="none"
            stroke="var(--ui-accent-signal)"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            points={polylinePoints}
          />
          {lastPoint && (
            <circle
              cx={lastPoint.x}
              cy={lastPoint.y}
              r="3"
              fill="var(--ui-accent-signal)"
            />
          )}
        </svg>
      )}
    </div>
  );
}
