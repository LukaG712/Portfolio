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
  const badgeTone =
    deltaTone === "positive"
      ? "success"
      : deltaTone === "negative"
      ? "danger"
      : "neutral";

  let polylinePoints = "";
  if (points && points.length > 1) {
    const min = Math.min(...points);
    const max = Math.max(...points);
    const span = max - min || 1;
    polylinePoints = points
      .map((pt, idx) => {
        const x = (idx / (points.length - 1)) * 200;
        const y = 30 - ((pt - min) / span) * 26;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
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
          <polyline
            fill="none"
            stroke="var(--ui-accent-signal)"
            strokeWidth="2"
            points={polylinePoints}
          />
        </svg>
      )}
    </div>
  );
}
